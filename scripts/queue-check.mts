import { ShiftEngine } from '../src/game/engine.ts'
import { generateShift, orderToTray } from '../src/game/orderGen.ts'
import { stageConfig } from '../src/game/venues.ts'
import { SKILLS } from './sim.mts'

// watch the door gauge through a shift at reference pace
let T = 0
// @ts-ignore
globalThis.performance = { now: () => T }
const cfg = stageConfig('ramen', 1)
const eng = new ShiftEngine(generateShift(cfg, 0x5eed51))
const sk = SKILLS.reference
let busy = 0
let pending: { seat: number; tray: Record<string, number> } | null = null
const samples: number[] = []
let guard = 0
while (eng.phase !== 'finished' && guard++ < 20000) {
  T += 50
  ;(eng as any).tick(50)
  if (eng.phase !== 'running') continue
  if (pending && T >= busy) {
    const seat = eng.seats[pending.seat]
    if (seat?.customer && seat.state === 'waiting') {
      for (const [id, n] of Object.entries(pending.tray)) for (let i = 0; i < n; i++) eng.addToTray(id)
      eng.serve(pending.seat)
    } else eng.clearTray()
    pending = null
  }
  if (!pending && T >= busy) {
    const ready = eng.seats.filter((s) => s.customer && s.state === 'waiting' && eng.elapsed >= s.bubbleShownAt)
    if (ready.length) {
      ready.sort((a, b) => a.patience - b.patience)
      const seat = ready[0]
      const tray = orderToTray(seat.customer!.order)
      const units = Object.values(tray).reduce((a, b) => a + b, 0)
      busy = T + sk.think + (units + 1) * sk.tap
      pending = { seat: seat.index, tray }
    }
  }
  if (Math.round(eng.elapsed) % 5000 < 50) samples.push(eng.waitingAtDoor)
}
const r = eng.result()
console.log('queue over the shift:', samples.join(' '))
console.log('max queue:', Math.max(...samples), '| walked past:', eng.passedBy, '| served:', r.served, '| walkouts:', r.walkouts)
