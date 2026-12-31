/**
 * Prints the Lao reading of every word and every counter phrase in the game,
 * so the whole transliteration can be proofread in one pass, and flags the
 * cases a human should look at twice.
 *
 *   node scripts/run-ts.mjs scripts/lao-check.mts
 */
import { ALL_ITEMS } from '../src/game/vocab'
import { ALL_COUNTER_IDS, COUNTERS, countJa, countKana } from '../src/game/counters'
import { laoReading } from '../src/game/laoKana'
import { LO_ITEMS } from '../src/game/lao'

const KANA = /^[ぁ-ゖァ-ヶー]+$/

let unread = 0
let missingGloss = 0

console.log('--- words -------------------------------------------------')
for (const item of ALL_ITEMS) {
  const lao = laoReading(item.kana)
  if (!KANA.test(item.kana)) {
    console.log(`  !! ${item.id}: reading is not pure kana -> ${item.kana}`)
    unread += 1
  }
  if (!LO_ITEMS[item.id]) missingGloss += 1
  console.log(`${item.ja.padEnd(10)} ${item.kana.padEnd(12)} ${item.romaji.padEnd(16)} ${lao}`)
}

console.log('\n--- counters ----------------------------------------------')
for (const id of ALL_COUNTER_IDS) {
  const line = [1, 2, 3, 6, 8]
    .map((n) => `${countJa(n, id)} ${laoReading(countKana(n, id))}`)
    .join('   ')
  console.log(`${COUNTERS[id].label.padEnd(4)} ${line}`)
}

console.log('\n--- sanity ------------------------------------------------')
const cases: [string, string][] = [
  ['ラーメン', 'ລາເມັງ'],
  ['ごはん', 'ໂກະຮັງ'],
  ['てんぷら', 'ເທັມພຸລະ'],
  ['とんこつ', 'ທົງໂຄະສຸ'],
  ['ぎょうざ', 'ກຽວຊະ'],
  ['しょうゆ', 'ໂສຢຸ'],
  ['ぎゅうにゅう', 'ກິວຍູ'],
  ['いっぽん', 'ອິບພົງ'],
  ['さんばい', 'ສັມບາຍ'],
  ['さんさら', 'ສັນສະລະ'],
  ['ビール', 'ບີລຸ'],
  ['いっぱい', 'ອິບພາຍ'],
]
let bad = 0
for (const [kana, want] of cases) {
  const got = laoReading(kana)
  const ok = got === want
  if (!ok) bad += 1
  console.log(`${ok ? 'ok  ' : 'BAD '} ${kana.padEnd(12)} ${got}${ok ? '' : `   want ${want}`}`)
}

console.log(`\nwords: ${ALL_ITEMS.length}, non-kana readings: ${unread}, missing Lao gloss: ${missingGloss}`)
console.log(bad === 0 ? 'sanity cases pass' : `${bad} sanity case(s) failed`)
process.exit(bad === 0 && unread === 0 && missingGloss === 0 ? 0 : 1)
