import { generateShift } from '../src/game/orderGen.ts'
import { stageConfig, VENUES } from '../src/game/venues.ts'

for (const v of VENUES) {
  for (const stage of [1, 5, 8]) {
    const shift = generateShift(stageConfig(v.id, stage), 0x5eed51 + stage)
    console.log(`\n${v.ja} s${stage}`)
    for (const c of shift.customers.slice(0, 5)) {
      console.log('  ', c.segments.map((s) => s.ja).join(''), '   /   ', c.speech)
    }
  }
}
