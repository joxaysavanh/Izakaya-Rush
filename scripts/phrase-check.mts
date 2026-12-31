/**
 * Keeps the phrase section honest.
 *
 * Every opener and every ending the generator can actually say must be taught,
 * and nothing may be taught that the game never says. The same for the strings
 * the shift screen prints at you — those are read straight out of the source,
 * so deleting one from the screen without deleting the lesson fails here.
 *
 *   npm run phrase-check
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ENDINGS, KITCHEN_ENDINGS, KITCHEN_OPENERS, OPENERS } from '../src/game/orderGen'
import {
  ALL_PHRASES,
  KITCHEN_PATTERN,
  ORDER_PATTERN,
  PHRASE_SECTIONS,
  SHIFT_VOICES,
  patternJa,
  patternSpeech,
} from '../src/game/phrases'
import { laoReading } from '../src/game/laoKana'
import { drillPool, endingQuestions } from '../src/game/endingDrill'

let failures = 0
const fail = (msg: string) => {
  console.log(`  FAIL  ${msg}`)
  failures += 1
}

const taught = new Set(ALL_PHRASES.map((p) => p.ja))

/* ---- 1. every generated opener and ending is taught ----------------- */
console.log('--- the generator says, the phrase section teaches ---------')
const generated = [
  ...OPENERS.map(([ja]) => ja),
  ...KITCHEN_OPENERS.map(([ja]) => ja),
  ...ENDINGS.map((e) => e.ja),
  ...KITCHEN_ENDINGS.map((e) => e.ja),
].filter(Boolean)

for (const ja of [...new Set(generated)]) {
  if (taught.has(ja)) console.log(`  ok    ${ja}`)
  else fail(`the generator can say ${ja}, and nothing teaches it`)
}

/* ---- 2. nothing is taught that the game never says ------------------ */
console.log('\n--- the phrase section teaches, the game says --------------')
// run-ts bundles into node_modules/.cache, so import.meta.url is no use here;
// these scripts are always run from the repository root
const read = (p: string) => readFileSync(resolve(process.cwd(), p), 'utf8')
const SHIFT_SRC = read('src/screens/ShiftScreen.tsx')
const GEN_SRC = read('src/game/orderGen.ts')
const PARTICLE_SRC = GEN_SRC // を, と and で are written inline in buildSegments

for (const phrase of ALL_PHRASES) {
  const inGame =
    generated.includes(phrase.ja) ||
    SHIFT_SRC.includes(phrase.ja) ||
    PARTICLE_SRC.includes(`ja: '${phrase.ja}'`)
  if (inGame) console.log(`  ok    ${phrase.ja.padEnd(12)} ${phrase.lo}`)
  else fail(`${phrase.ja} is taught, but nothing in the game says it`)
}

/* ---- 3. the shift screen still prints every voice ------------------- */
console.log('\n--- シフトの声 are still on the shift screen ----------------')
for (const voice of SHIFT_VOICES) {
  if (SHIFT_SRC.includes(voice.ja)) console.log(`  ok    ${voice.ja}`)
  else fail(`${voice.ja} is taught, but the shift screen no longer prints it`)
}

/* ---- 4. content sanity --------------------------------------------- */
console.log('\n--- every phrase is complete -------------------------------')
for (const phrase of ALL_PHRASES) {
  if (!phrase.lo) fail(`${phrase.id} has no Lao meaning`)
  if (!phrase.kana) fail(`${phrase.id} has no reading`)
  if (!laoReading(phrase.kana)) fail(`${phrase.id} produced an empty Lao reading`)
}
const ids = ALL_PHRASES.map((p) => p.id)
for (const id of ids) {
  if (ids.filter((x) => x === id).length > 1) fail(`duplicate phrase id ${id}`)
}
console.log(`  ${ALL_PHRASES.length} phrases across ${PHRASE_SECTIONS.length} sections`)

/* ---- 5. the two patterns ------------------------------------------- */
console.log('\n--- the sentence shapes ------------------------------------')
for (const pattern of [ORDER_PATTERN, KITCHEN_PATTERN]) {
  console.log(`  ${patternJa(pattern)}`)
  console.log(`    ${laoReading(patternSpeech(pattern))}`)
  console.log(`    ${pattern.lo}`)
  console.log(`    ${pattern.en}`)
  const ending = pattern.slots.at(-1)
  if (!ending || !taught.has(ending.ja)) fail(`${pattern.id}: the ending slot is not a taught phrase`)
}

/* ---- 6. the listening drill ---------------------------------------- */
console.log('\n--- ຟັງແລ້ວທາຍ · the listening drill ------------------------')
for (const register of ['polite', 'kitchen'] as const) {
  // a profile that has never played: the drill must still work, and must still
  // refuse to use a word the game has not taught yet
  const pool = drillPool(register, {})
  const allowed = new Set(pool)
  const questions = endingQuestions(register, pool, 10, 12345)

  if (questions.length < 10) fail(`${register}: asked for 10 questions, got ${questions.length}`)

  for (const q of questions) {
    if (!q.choices.some((c) => c.id === q.answer.id)) {
      fail(`${register}: the answer ${q.answer.ja} is not among the choices`)
    }
    if (!taught.has(q.answer.ja)) {
      fail(`${register}: the drill can answer ${q.answer.ja}, which nothing teaches`)
    }
    for (const seg of q.segments) {
      if (seg.itemId && !allowed.has(seg.itemId)) {
        fail(`${register}: ${seg.ja} is in a question but not in the drill pool`)
      }
    }
    const ending = q.segments.at(-1)
    if (ending?.ja !== q.answer.ja) {
      fail(`${register}: the question ends on ${ending?.ja} but the answer is ${q.answer.ja}`)
    }
  }

  // a drill you can pass by always guessing ください teaches nothing, so ten
  // questions must between them use every ending the register has
  const spread = new Set(questions.map((q) => q.answer.ja))
  const every = new Set(questions[0]?.choices.map((c) => c.ja) ?? [])
  for (const ja of every) {
    if (!spread.has(ja)) fail(`${register}: ten questions never once ended on ${ja}`)
  }
  console.log(`  ${register}: ${questions.length} questions, ${pool.length} words, ${spread.size} different endings`)
  console.log(`    e.g. ${questions[0]?.segments.map((s) => s.ja).join('')}`)
  console.log(`         -> ${questions[0]?.answer.ja}  (${questions[0]?.choices.length} choices)`)
}

console.log(failures === 0 ? '\nphrases line up with the game' : `\n${failures} problem(s)`)
process.exit(failures === 0 ? 0 : 1)
