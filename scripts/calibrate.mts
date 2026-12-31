/**
 * Measures what a reference player earns on every stage and writes the result
 * to src/game/targets.ts. The 目標 (2★ line) is exactly that number, so a player
 * who knows the vocabulary and keeps moving finishes on two stars; 1★ is 60% of
 * it and 3★ is 130% (see starThresholds).
 *
 *   npm run calibrate
 */
import { writeFileSync } from 'node:fs'
import path from 'node:path'
import { VENUES } from '../src/game/venues.ts'
import { SKILLS, measure } from './sim.mts'

const table: Record<string, number[]> = {}
for (const v of VENUES) {
  const row: number[] = []
  for (let s = 1; s <= 8; s++) {
    const ref = measure(v.id, s, SKILLS.reference)
    // round down, so a reference run lands on the target rather than just under it
    row.push(Math.max(500, Math.floor(ref / 100) * 100))
  }
  table[v.id] = row
  console.log(v.id.padEnd(9), row.map((n) => String(n).padStart(6)).join(' '))
}

const body = Object.entries(table)
  .map(([id, row]) => `  ${id}: [${row.join(', ')}],`)
  .join('\n')

writeFileSync(
  path.resolve(process.cwd(), 'src/game/targets.ts'),
  `import type { VenueId } from './types'

/**
 * 目標 (the 2★ line) for every venue and stage, in yen.
 *
 * GENERATED — do not hand-edit. \`npm run calibrate\` replays each stage eight
 * times with a simulated reference player (knows the words, ~2 taps a second,
 * slips on one order in ten) and records what they earn. Measuring the target
 * from real play is the only way to keep it honest: a formula cannot see
 * patience, walkouts, tips or the combo multiplier.
 */
export const STAGE_TARGETS: Record<VenueId, number[]> = {
${body}
}
`,
)
console.log('\nwrote src/game/targets.ts')
