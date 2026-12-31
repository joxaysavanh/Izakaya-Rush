/**
 * Proves the two things the shuffled board has to be: identical for the same
 * code, and genuinely different between shifts.
 *
 *   node scripts/run-ts.mjs scripts/board-check.mts
 */
import { generateShift } from '../src/game/orderGen'
import { labelTier } from '../src/game/board'
import { stageConfig } from '../src/game/venues'
import { getItem } from '../src/game/vocab'

const cfg = stageConfig('ramen', 3)

const a = generateShift(cfg, 123456)
const b = generateShift(cfg, 123456)
const c = generateShift(cfg, 999999)

console.log('same seed, same board: ', a.board.join(',') === b.board.join(','))
console.log('other seed, other board:', a.board.join(',') !== c.board.join(','))
console.log('board holds every tile: ', [...a.board].sort().join(',') === [...cfg.tileIds].sort().join(','))

// the orders themselves must not have moved — the stage targets are measured
// against that stream
console.log(
  'customers untouched by seed:',
  a.customers.map((x) => `${x.arriveAt}:${x.speech}`).join('|') ===
    b.customers.map((x) => `${x.arriveAt}:${x.speech}`).join('|'),
)

console.log('\nboards over five shifts (ramen 3):')
for (const seed of [1, 2, 3, 4, 5]) {
  const s = generateShift(cfg, seed)
  console.log(' ', s.board.map((id) => getItem(id).icon).join(' '))
}

console.log('\nlabel ramp:')
for (const id of cfg.tileIds.slice(0, 6)) {
  const item = getItem(id)
  const row = [0, 1.5, 3, 4, 4.5, 5]
    .map((m) => `${m}=${labelTier(id, m)}`)
    .join('  ')
  console.log(`  ${item.ja.padEnd(8, '　')} ${row}`)
}
