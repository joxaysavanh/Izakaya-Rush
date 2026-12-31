/**
 * Prints the star a rookie / reference / ace player lands on for every stage.
 * The ladder is healthy when rookie mostly sits on 1★, reference on 2★ and ace
 * on 3★, with no stage where even the ace misses the target.
 *
 *   npm run balance
 */
import { stageConfig, starsFor, STAGES_PER_VENUE, VENUES } from '../src/game/venues.ts'
import { SKILLS, measure } from './sim.mts'

const order = ['rookie', 'reference', 'ace'] as const
let bad = 0

for (const v of VENUES) {
  console.log(`\n${v.ja}  (${v.id})`)
  for (let s = 1; s <= STAGES_PER_VENUE; s++) {
    const target = stageConfig(v.id, s).targetRevenue
    const cells = order.map((k) => {
      const rev = measure(v.id, s, SKILLS[k])
      const stars = starsFor(rev, target)
      return { k, rev, stars }
    })
    const ace = cells[2]
    const ref = cells[1]
    const rookie = cells[0]
    // a beginner is expected to struggle from stage 5 on; before that they
    // should still come away with a star
    const warn =
      ace.stars < 3
        ? '  ← ace cannot 3★'
        : ref.stars !== 2
          ? `  ← reference ${ref.stars}★`
          : rookie.stars < 1 && s <= 4
            ? '  ← rookie shut out'
            : ''
    if (warn) bad++
    console.log(
      `  s${s} 目標 ¥${String(target).padStart(6)} | ` +
        cells
          .map((c) => `${c.k} ¥${String(Math.round(c.rev)).padStart(6)} ${'★'.repeat(c.stars) || '–'}`)
          .join(' | ') +
        warn,
    )
  }
}
console.log(`\n${bad === 0 ? 'ladder reads clean' : `${bad} stage(s) to look at`}`)
