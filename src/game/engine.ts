import { orderToTray, trayDiff, traysMatch } from './orderGen'
import type {
  CustomerOutcome,
  PlannedCustomer,
  Seat,
  ServeRecord,
  Shift,
  ShiftPhase,
  ShiftResult,
} from './types'
import { starsFor } from './venues'
import { getItem } from './vocab'

export interface EngineEvents {
  speak?: (text: string, rate: number, archetypeId: string) => void
  stopSpeech?: () => void
  sfx?: (
    name: 'tap' | 'undo' | 'good' | 'bad' | 'arrive' | 'walkout' | 'end' | 'combo' | 'overtake',
  ) => void
  haptic?: (kind: 'light' | 'heavy') => void
}

const GRACE_MS = 15000
/** how many people will stand behind the noren before the rest walk on */
const MAX_QUEUE = 4
/** share of the bill a delighted customer adds on top, before combo */
const TIP_RATE = 0.25

export class ShiftEngine {
  readonly shift: Shift
  seats: Seat[]
  tray: Record<string, number> = {}
  revenue = 0
  combo = 0
  bestCombo = 0
  phase: ShiftPhase = 'countdown'
  /** ms since the shift clock started */
  elapsed = 0
  /** 3,2,1 countdown before the doors open */
  countdownMs = 3000
  records: ServeRecord[] = []
  walkouts = 0
  /** people who saw the queue and walked on — lost custom, but not a mistake */
  passedBy = 0
  perfect = 0
  counterAttempts = 0
  counterHits = 0
  /** the score to beat, when playing a challenge code */
  challengeScore: number | null = null
  overtaken = false
  lastFeedback: { seat: number; kind: 'good' | 'bad'; ids: string[]; at: number } | null = null

  private nextCustomerIdx = 0
  private listeners = new Set<() => void>()
  private version = 0
  private rafId: number | null = null
  private lastT = 0
  private paused = false
  private events: EngineEvents

  constructor(shift: Shift, events: EngineEvents = {}, challengeScore?: number) {
    this.shift = shift
    this.events = events
    this.challengeScore = challengeScore ?? null
    this.seats = Array.from({ length: shift.config.maxSeats }, (_, index) => ({
      index,
      customer: null,
      state: 'empty' as const,
      patience: 1,
      elapsed: 0,
      mistakes: 0,
      missedIds: [],
      flash: 'none' as const,
      flashUntil: 0,
      bubbleShownAt: 0,
    }))
  }

  /* ------------------------- react glue ------------------------- */

  subscribe = (fn: () => void) => {
    this.listeners.add(fn)
    return () => {
      this.listeners.delete(fn)
    }
  }

  getSnapshot = () => this.version

  private emit() {
    this.version++
    for (const fn of this.listeners) fn()
  }

  /* --------------------------- loop ----------------------------- */

  start() {
    if (this.rafId !== null) return
    this.lastT = performance.now()
    const loop = (t: number) => {
      const dt = Math.min(100, t - this.lastT)
      this.lastT = t
      if (!this.paused) this.tick(dt)
      if (this.phase !== 'finished') {
        this.rafId = requestAnimationFrame(loop)
      } else {
        this.rafId = null
      }
    }
    this.rafId = requestAnimationFrame(loop)
  }

  stop() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId)
    this.rafId = null
    this.events.stopSpeech?.()
  }

  setPaused(p: boolean) {
    this.paused = p
    if (p) this.events.stopSpeech?.()
    this.emit()
  }

  get isPaused() {
    return this.paused
  }

  private tick(dt: number) {
    if (this.phase === 'countdown') {
      this.countdownMs -= dt
      if (this.countdownMs <= 0) {
        this.phase = 'running'
        this.countdownMs = 0
      }
      this.emit()
      return
    }
    if (this.phase === 'finished') return

    this.elapsed += dt
    const cfg = this.shift.config
    const doorsOpen = this.elapsed < cfg.durationMs

    // seat arrivals
    if (doorsOpen) {
      while (this.nextCustomerIdx < this.shift.customers.length) {
        const next = this.shift.customers[this.nextCustomerIdx]
        if (next.arriveAt > this.elapsed) break
        const seat = this.seats.find((s) => s.customer === null)
        if (!seat) break // hold at the door until a seat frees
        this.seatCustomer(seat, next)
        this.nextCustomerIdx++
      }

      // Anyone past the fourth person in the queue takes one look at the line
      // and walks on. The floor is deliberately oversubscribed, so without
      // this the queue grows all shift and the gauge just reads "9+" from the
      // second minute — a number that tells the player nothing and cannot be
      // acted on. They were never served, so there is no penalty: the cost of
      // being slow is still the customers you never met.
      while (this.waitingAtDoor > MAX_QUEUE) {
        this.nextCustomerIdx++
        this.passedBy++
      }
    }

    // patience
    for (const seat of this.seats) {
      if (!seat.customer || seat.state !== 'waiting') continue
      seat.elapsed += dt
      seat.patience = Math.max(0, seat.patience - dt / seat.customer.patienceMs)
      if (seat.patience <= 0) this.walkout(seat)
    }

    // clear expired flashes
    const now = performance.now()
    for (const seat of this.seats) {
      if (seat.flash !== 'none' && now > seat.flashUntil) {
        seat.flash = 'none'
        if (seat.state !== 'waiting') {
          seat.customer = null
          seat.state = 'empty'
        }
      }
    }

    // challenge overtake
    if (
      this.challengeScore !== null &&
      !this.overtaken &&
      this.revenue > this.challengeScore
    ) {
      this.overtaken = true
      this.events.sfx?.('overtake')
    }

    const allEmpty = this.seats.every((s) => s.customer === null)
    const overtime = this.elapsed > cfg.durationMs + GRACE_MS
    if (!doorsOpen && (allEmpty || overtime)) this.finish()

    this.emit()
  }

  private seatCustomer(seat: Seat, c: PlannedCustomer) {
    seat.customer = c
    seat.state = 'waiting'
    seat.patience = 1
    seat.elapsed = 0
    seat.mistakes = 0
    seat.missedIds = []
    seat.flash = 'none'
    seat.bubbleShownAt = this.elapsed + this.shift.config.bubbleDelayMs
    this.events.sfx?.('arrive')
    this.events.speak?.(c.speech, c.archetype.rate, c.archetype.id)
  }

  /* -------------------------- actions --------------------------- */

  addToTray(itemId: string) {
    if (this.phase !== 'running' || this.paused) return
    this.tray[itemId] = (this.tray[itemId] ?? 0) + 1
    this.events.sfx?.('tap')
    this.events.haptic?.('light')
    this.emit()
  }

  removeFromTray(itemId: string) {
    if (this.phase !== 'running' || this.paused) return
    const n = this.tray[itemId] ?? 0
    if (n <= 1) delete this.tray[itemId]
    else this.tray[itemId] = n - 1
    this.events.sfx?.('undo')
    this.emit()
  }

  clearTray() {
    if (this.phase !== 'running' || this.paused) return
    this.tray = {}
    this.events.sfx?.('undo')
    this.emit()
  }

  get trayCount() {
    return Object.values(this.tray).reduce((a, b) => a + b, 0)
  }

  replay(seatIndex: number) {
    const seat = this.seats[seatIndex]
    if (!seat?.customer || seat.state !== 'waiting') return
    const c = seat.customer
    this.events.speak?.(c.speech, c.archetype.rate, c.archetype.id)
  }

  serve(seatIndex: number) {
    if (this.phase !== 'running' || this.paused) return
    const seat = this.seats[seatIndex]
    if (!seat?.customer || seat.state !== 'waiting') return

    const customer = seat.customer
    const wanted = orderToTray(customer.order)
    const served = { ...this.tray }

    const qtyLines = customer.order.filter((l) => !l.asOption)

    if (traysMatch(wanted, served)) {
      // The tip is the quality lever. It has to be big enough that serving
      // calmly and in a chain beats serving sloppily, even on an early stage
      // where there is time to serve everyone either way.
      const comboMul = 1 + Math.min(this.combo, 12) * 0.08
      const tip = Math.round(
        customer.bill * TIP_RATE * customer.archetype.tipMul * seat.patience * comboMul,
      )
      const yen = customer.bill + tip
      this.revenue += yen
      this.combo++
      this.bestCombo = Math.max(this.bestCombo, this.combo)
      // counter accuracy only counts a first-try success
      this.counterAttempts += qtyLines.length
      if (seat.mistakes === 0) this.counterHits += qtyLines.length

      const outcome: CustomerOutcome =
        seat.mistakes === 0 && seat.patience > 0.35 ? 'perfect' : 'slow'
      if (outcome === 'perfect') this.perfect++

      this.records.push({
        customerId: customer.id,
        outcome,
        order: customer.order,
        servedTray: served,
        yen,
        missedItemIds: [...new Set(seat.missedIds)],
        counterMiss: seat.mistakes > 0,
      })

      seat.state = 'served'
      seat.flash = 'good'
      seat.flashUntil = performance.now() + 620
      this.tray = {}
      this.events.sfx?.(this.combo >= 3 ? 'combo' : 'good')
      this.events.haptic?.('light')
      this.events.stopSpeech?.()
    } else {
      seat.mistakes++
      seat.patience = Math.max(0.001, seat.patience - 0.35)
      this.combo = 0
      seat.flash = 'bad'
      seat.flashUntil = performance.now() + 700
      const diff = trayDiff(wanted, served)
      seat.missedIds.push(...diff)
      this.lastFeedback = { seat: seatIndex, kind: 'bad', ids: diff, at: performance.now() }
      this.events.sfx?.('bad')
      this.events.haptic?.('heavy')
    }
    this.emit()
  }

  private walkout(seat: Seat) {
    const customer = seat.customer!
    const wanted = orderToTray(customer.order)
    this.walkouts++
    this.combo = 0
    this.counterAttempts += customer.order.filter((l) => !l.asOption).length
    this.revenue = Math.max(0, this.revenue - 150) // lost お通し
    this.records.push({
      customerId: customer.id,
      outcome: 'walkout',
      order: customer.order,
      servedTray: {},
      yen: -150,
      missedItemIds: Object.keys(wanted),
      counterMiss: true,
    })
    seat.state = 'left'
    seat.flash = 'bad'
    seat.flashUntil = performance.now() + 520
    this.events.sfx?.('walkout')
    this.emit()
  }

  private finish() {
    this.phase = 'finished'
    this.events.stopSpeech?.()
    this.events.sfx?.('end')
  }

  /** End the shift early (player quit). */
  abort() {
    this.phase = 'finished'
    this.stop()
    this.emit()
  }

  /**
   * How many customers are stood behind the noren with nowhere to sit. The
   * floor is deliberately oversubscribed, so this is the pressure gauge: it is
   * also why slow play costs you customers you never met instead of walkouts.
   */
  get waitingAtDoor() {
    let n = 0
    for (let i = this.nextCustomerIdx; i < this.shift.customers.length; i++) {
      if (this.shift.customers[i].arriveAt > this.elapsed) break
      n++
    }
    return n
  }

  get timeLeftMs() {
    return Math.max(0, this.shift.config.durationMs - this.elapsed)
  }

  get isOvertime() {
    return this.elapsed > this.shift.config.durationMs
  }

  result(opts: { isDaily?: boolean; dailyNumber?: number } = {}): ShiftResult {
    const cfg = this.shift.config
    return {
      seed: this.shift.seed,
      venueId: cfg.venueId,
      stage: cfg.stage,
      revenue: this.revenue,
      target: cfg.targetRevenue,
      stars: starsFor(this.revenue, cfg.targetRevenue),
      served: this.records.filter((r) => r.outcome !== 'walkout').length,
      total: this.records.length,
      perfect: this.perfect,
      walkouts: this.walkouts,
      passedBy: this.passedBy,
      bestCombo: this.bestCombo,
      records: this.records,
      counterAttempts: this.counterAttempts,
      counterHits: this.counterHits,
      isDaily: opts.isDaily ?? false,
      dailyNumber: opts.dailyNumber,
      challengeScore: this.challengeScore ?? undefined,
    }
  }

  /** item ids the player should review, worst first */
  weakIds(): string[] {
    const tally = new Map<string, number>()
    for (const r of this.records) {
      for (const id of r.missedItemIds) tally.set(id, (tally.get(id) ?? 0) + 1)
      if (r.outcome === 'wrong' || r.outcome === 'walkout') {
        for (const l of r.order) tally.set(l.itemId, (tally.get(l.itemId) ?? 0) + 0.5)
      }
    }
    return [...tally.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([id]) => id)
      .filter((id) => !!getItem(id))
  }
}
