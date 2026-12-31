/**
 * Headless shift simulator — the balance tool.
 *
 * It drives the real ShiftEngine with a synthetic player so stage targets are
 * measured from actual play instead of guessed from a formula. Three skill
 * levels stand in for the three star lines:
 *
 *   rookie     slow, hesitant, slips a lot      → should scrape 1★
 *   reference  knows the words, keeps moving    → should land on 2★ (the 目標)
 *   ace        no hesitation, no slips          → should earn 3★
 */
import { ShiftEngine } from '../src/game/engine.ts'
import { generateShift, orderToTray } from '../src/game/orderGen.ts'
import { stageConfig, STAGES_PER_VENUE, VENUES } from '../src/game/venues.ts'
import { Rng } from '../src/game/rng.ts'
import type { StageConfig, VenueId } from '../src/game/types.ts'

export interface Skill {
  name: string
  /** ms to read/hear an order before the first tap */
  think: number
  /** ms per tap (one per unit, plus one to hand the tray over) */
  tap: number
  /** chance an order goes out wrong the first time */
  slip: number
}

/**
 * These are anchored to a real first play, not invented. A first-time human
 * scored ¥6,997 on ramen stage 1; the rookie numbers below reproduce that to
 * within 4%, which caught an earlier ladder where every simulated player was
 * faster than a real beginner and a genuine first shift earned zero stars.
 * Re-anchor them if you ever get better data than one person's first go.
 */
export const SKILLS: Record<string, Skill> = {
  rookie: { name: 'rookie', think: 2800, tap: 900, slip: 0.3 },
  reference: { name: 'reference', think: 1400, tap: 650, slip: 0.15 },
  ace: { name: 'ace', think: 700, tap: 480, slip: 0.04 },
}

const STEP = 50

export function playShift(cfg: StageConfig, seed: number, skill: Skill): number {
  let T = 0
  // the engine reads performance.now() for flash timers; give it sim time
  const realPerf = globalThis.performance
  // @ts-ignore
  globalThis.performance = { now: () => T }
  try {
    const shift = generateShift(cfg, seed)
    const eng = new ShiftEngine(shift)
    const rng = new Rng((seed ^ 0x9e3779b9) >>> 0)
    let busyUntil = 0
    let pending: { seat: number; tray: Record<string, number> } | null = null
    let guard = 0

    while (eng.phase !== 'finished' && guard++ < 40000) {
      T += STEP
      ;(eng as any).tick(STEP)
      if (eng.phase !== 'running') continue

      if (pending && T >= busyUntil) {
        const seat = eng.seats[pending.seat]
        if (seat?.customer && seat.state === 'waiting') {
          for (const [id, n] of Object.entries(pending.tray))
            for (let i = 0; i < n; i++) eng.addToTray(id)
          eng.serve(pending.seat)
        } else {
          eng.clearTray()
        }
        pending = null
      }

      if (!pending && T >= busyUntil) {
        const ready = eng.seats.filter(
          (s) => s.customer && s.state === 'waiting' && eng.elapsed >= s.bubbleShownAt,
        )
        if (ready.length) {
          ready.sort((a, b) => a.patience - b.patience)
          const seat = ready[0]
          const tray = orderToTray(seat.customer!.order)
          const units = Object.values(tray).reduce((a, b) => a + b, 0)
          let use = tray
          if (rng.float() < skill.slip) {
            const ids = Object.keys(tray)
            const id = ids[rng.int(ids.length)]
            use = { ...tray, [id]: tray[id] - 1 }
            if (use[id] <= 0) delete use[id]
          }
          // first look at this customer costs thinking time
          const think = seat.mistakes > 0 ? skill.think * 0.6 : skill.think
          busyUntil = T + think + (units + 1) * skill.tap
          pending = { seat: seat.index, tray: use }
        }
      }
    }
    return eng.result().revenue
  } finally {
    // @ts-ignore
    globalThis.performance = realPerf
  }
}

const CAL_SEEDS = [0x5eed51, 0x13579b, 0x2468ac, 0x0f0f0f, 0xa5a5a5, 0xc0ffee, 0x7a7a7a, 0x314159]

/** average revenue a given skill earns on a stage, over several shifts */
export function measure(venueId: VenueId, stage: number, skill: Skill, seeds = CAL_SEEDS): number {
  const cfg = stageConfig(venueId, stage)
  let total = 0
  for (const s of seeds) total += playShift(cfg, s, skill)
  return total / seeds.length
}

export function eachStage(fn: (venueId: VenueId, stage: number) => void) {
  for (const v of VENUES) for (let s = 1; s <= STAGES_PER_VENUE; s++) fn(v.id, s)
}
