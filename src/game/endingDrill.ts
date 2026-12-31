import { generateShift } from './orderGen'
import { Rng } from './rng'
import type { Segment, StageConfig, VenueId } from './types'
import { KITCHEN_VERBS, POLITE_ENDINGS, type Phrase } from './phrases'
import { SHOP_VENUES, stageConfig } from './venues'
import { VENUE_ITEM_POOLS, getItem } from './vocab'

/**
 * ຟັງແລ້ວທາຍ — hear a whole order, say how it ended.
 *
 * The phrase section can be read. Reading it does not give you the one thing
 * the game actually demands: Japanese puts the operative word last, so you
 * cannot act on an order until it is over. A customer who wants two beers and
 * a chef who wants two spring onions sound identical for most of the sentence.
 *
 * So the questions are not written here. They come out of `generateShift` —
 * the same function the shift screen uses — which means a drill question is
 * indistinguishable from a real customer, and stays that way on its own when
 * the generator's grammar changes.
 *
 * Two rules the drill keeps:
 *
 *  - **No new vocabulary.** Orders are built only from items this player has
 *    already met, hardest-known first, so the nouns are never the obstacle.
 *    The question is the ending, and only the ending.
 *  - **No invented distractors.** The choices are every ending that register
 *    really uses — three for a shop, five for the kitchen. A wrong answer is
 *    always something a customer could have said instead.
 */

export interface EndingQuestion {
  /** what you hear — kana, exactly as the shift would say it */
  speech: string
  /** the sentence in pieces, for the reveal */
  segments: Segment[]
  /** the ending that was actually used */
  answer: Phrase
  /** every ending of this register, shuffled */
  choices: Phrase[]
  register: StageConfig['register']
}

const ENDINGS_BY_REGISTER = {
  polite: POLITE_ENDINGS,
  kitchen: KITCHEN_VERBS,
} as const

/**
 * The shop venues feed the polite drill; the kitchen feeds its own. Taken from
 * the venue table rather than listed here, so a new shop joins the drill by
 * existing.
 */
function poolVenues(register: StageConfig['register']): VenueId[] {
  return register === 'kitchen' ? ['kitchen'] : SHOP_VENUES.map((v) => v.id)
}

/** Where a player with nothing learned yet starts: the first stage's tiles. */
const FALLBACK_STAGE = {
  polite: ['ramen', 1],
  kitchen: ['kitchen', 1],
} as const

/**
 * The items this drill is allowed to use: ones the player has already met,
 * best-known first. Falls back to the register's opening stage for a profile
 * that has not played yet — those are the only words we can be sure are not
 * new, because they are the first ones the game teaches.
 */
export function drillPool(
  register: StageConfig['register'],
  mastery: Record<string, number>,
  limit = 12,
): string[] {
  const pool = poolVenues(register)
    .flatMap((v) => VENUE_ITEM_POOLS[v])
    .filter((item) => item.kind !== 'option')

  const known = pool
    .filter((item) => mastery[item.id] !== undefined)
    .sort((a, b) => (mastery[b.id] ?? 0) - (mastery[a.id] ?? 0))
    .map((item) => item.id)

  if (known.length >= 4) return known.slice(0, limit)

  const [venueId, stage] = FALLBACK_STAGE[register]
  const opening = stageConfig(venueId, stage).tileIds.filter(
    (id) => getItem(id).kind !== 'option',
  )
  // keep whatever is known, top it up from the opening stage
  return [...new Set([...known, ...opening])].slice(0, limit)
}

/**
 * Build `count` questions by running the real generator over `itemIds`.
 *
 * The config is a real StageConfig with the pool swapped in and the dials set
 * for listening rather than for pressure: one or two items, small numbers, no
 * options (「大盛りで」ends on で and would make the question ambiguous).
 *
 * One deliberate departure from the shift: the generator weights ください and
 * お願いします twice each, so a straight run of ten questions can easily never
 * say もらえますか — and a drill you can pass by always guessing ください
 * teaches nothing. So it generates a surplus of real orders and then takes
 * them round-robin by ending. Every sentence asked is still exactly one the
 * generator produced; only which of them get asked is balanced.
 */
export function endingQuestions(
  register: StageConfig['register'],
  itemIds: string[],
  count: number,
  seed: number,
): EndingQuestion[] {
  const [venueId, stage] = FALLBACK_STAGE[register]
  const base = stageConfig(venueId, stage)

  const config: StageConfig = {
    ...base,
    tileIds: itemIds,
    newTileIds: [],
    minLines: 1,
    maxLines: 2,
    maxQty: 4,
    allowOptions: false,
    // generate several times what we need, so there is something to balance
    durationMs: 6000 + count * 5 * (base.spawnMaxMs + 500),
  }

  const shift = generateShift(config, seed)
  const rng = new Rng(seed ^ 0x9e3779b9)
  const endings = ENDINGS_BY_REGISTER[register]

  // one bucket per ending, in the order the generator produced them
  const buckets = new Map<string, EndingQuestion[]>()
  for (const customer of shift.customers) {
    const last = customer.segments.at(-1)
    const answer = endings.find((e) => e.ja === last?.ja)
    // an ending the phrase section does not teach would make an unanswerable
    // question — phrase-check exists so this never happens, but skipping is
    // the right behaviour if it ever does
    if (!answer) continue

    const bucket = buckets.get(answer.id) ?? []
    bucket.push({
      speech: customer.speech,
      segments: customer.segments,
      answer,
      choices: rng.shuffle(endings),
      register,
    })
    buckets.set(answer.id, bucket)
  }

  const questions: EndingQuestion[] = []
  while (questions.length < count) {
    const live = rng.shuffle([...buckets.values()].filter((b) => b.length > 0))
    if (live.length === 0) break
    for (const bucket of live) {
      if (questions.length >= count) break
      questions.push(bucket.shift()!)
    }
  }

  return questions
}
