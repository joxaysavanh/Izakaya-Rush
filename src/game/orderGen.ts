import { boardOrder } from './board'
import { countJa, countKana } from './counters'
import { Rng, hashString } from './rng'
import type { OrderLine, PlannedCustomer, Segment, Shift, StageConfig } from './types'
import { archetypesForStage } from './venues'
import { getItem } from './vocab'

/** mastery(itemId) -> 0..5; weak words get pulled into orders more often */
export type MasteryLookup = (itemId: string) => number

export const OPENERS: Array<[string, string]> = [
  ['', ''],
  ['', ''],
  ['すみません、', 'すみません、'],
  ['あのー、', 'あのー、'],
  ['えーと、', 'えーと、'],
]

/**
 * Endings never carry を. A counter is adverbial, so 「ビール一杯をください」is
 * wrong — it has to be 「ビール一杯ください」or 「ビールを一杯ください」, with the
 * particle in front of the number. The を that does belong is added by
 * buildSegments between the item and its count, which is the placement worth
 * drilling.
 */
export const ENDINGS: Array<{ ja: string; kana: string }> = [
  { ja: 'ください', kana: 'ください' },
  { ja: 'お願いします', kana: 'おねがいします' },
  { ja: 'もらえますか', kana: 'もらえますか' },
  { ja: 'ください', kana: 'ください' },
  { ja: 'お願いします', kana: 'おねがいします' },
]

/* ------------------------------------------------------------------ *
 * 厨房 — the kitchen speaks in verbs
 *
 * A customer asks a shop for a thing. A chef tells you to do something with
 * one, and the thing he wants is the object of that verb — so the particle is
 * the same を, but the sentence ends on a 〜て form instead of 「ください」.
 * 「長ねぎを二本持ってきて」= bring me two spring onions. Learning to hear the
 * verb at the end is half of understanding spoken Japanese, and a service
 * counter never teaches it.
 * ------------------------------------------------------------------ */
export const KITCHEN_OPENERS: Array<[string, string]> = [
  ['', ''],
  ['', ''],
  ['おい、', 'おい、'],
  ['次、', 'つぎ、'],
  ['ちょっと、', 'ちょっと、'],
]

export const KITCHEN_ENDINGS: Array<{ ja: string; kana: string }> = [
  { ja: '持ってきて', kana: 'もってきて' },
  { ja: '出して', kana: 'だして' },
  { ja: '取って', kana: 'とって' },
  { ja: 'ちょうだい', kana: 'ちょうだい' },
  { ja: '用意して', kana: 'よういして' },
  { ja: '持ってきて', kana: 'もってきて' },
]

/** options that describe how, not what: 「大盛りで」「わさび抜きで」 */
const MANNER_OPTIONS = new Set(['oomori', 'wasabi_nuki'])

/**
 * Quantity distribution. Low numbers are far more common in real orders, but
 * the irregular readings live at 1, 3, 6, 8 and 10 — so those get a deliberate
 * nudge upward. That is the teaching bias of the whole generator.
 */
function qtyWeights(maxQty: number): { choices: number[]; weights: number[] } {
  const choices: number[] = []
  const weights: number[] = []
  for (let q = 1; q <= maxQty; q++) {
    choices.push(q)
    const base = q <= 2 ? 10 : q <= 4 ? 6 : 3
    // irregular readings are worth drilling
    const spicy = q === 1 || q === 3 || q === 6 || q === 8 || q === 10 ? 1.7 : 1
    weights.push(base * spicy)
  }
  return { choices, weights }
}

function pickQty(rng: Rng, maxQty: number): number {
  if (maxQty <= 1) return 1
  const { choices, weights } = qtyWeights(maxQty)
  return rng.weighted(choices, weights)
}

/**
 * The mean quantity this distribution actually produces. The stage targets are
 * derived from this rather than from (1+max)/2, which badly overshoots because
 * the distribution leans hard on small numbers.
 */
export function expectedQty(maxQty: number): number {
  if (maxQty <= 1) return 1
  const { choices, weights } = qtyWeights(maxQty)
  const total = weights.reduce((a, b) => a + b, 0)
  return choices.reduce((sum, q, i) => sum + q * weights[i], 0) / total
}

function buildSegments(
  lines: OrderLine[],
  rng: Rng,
  register: StageConfig['register'],
): { segments: Segment[]; speech: string } {
  const kitchen = register === 'kitchen'
  const segments: Segment[] = []
  const [openJa, openKana] = rng.pick(kitchen ? KITCHEN_OPENERS : OPENERS)
  if (openJa) segments.push({ ja: openJa, kana: openKana, kind: 'phrase' })

  // one order, one habit: either every count is introduced with を or none is,
  // the way a real speaker is consistent inside a single sentence. A barked
  // kitchen order leans on を more often, because the thing is the object of a
  // verb rather than the topic of a request.
  const useWo = rng.bool(kitchen ? 0.65 : 0.4)

  lines.forEach((line, idx) => {
    const item = getItem(line.itemId)
    if (idx > 0) segments.push({ ja: 'と', kana: 'と', kind: 'particle' })
    segments.push({ ja: item.ja, kana: item.kana, kind: 'item', itemId: item.id })
    if (line.asOption && MANNER_OPTIONS.has(line.itemId)) {
      segments.push({ ja: 'で', kana: 'で', kind: 'particle' })
    } else {
      if (useWo) segments.push({ ja: 'を', kana: 'を', kind: 'particle' })
      segments.push({
        ja: countJa(line.qty, line.counter),
        kana: countKana(line.qty, line.counter),
        kind: 'count',
        itemId: item.id,
      })
    }
  })

  const ending = rng.pick(kitchen ? KITCHEN_ENDINGS : ENDINGS)
  segments.push({ ja: ending.ja, kana: ending.kana, kind: 'phrase' })

  const speech = segments.map((s) => s.kana).join('')
  return { segments, speech }
}

function pickItems(
  rng: Rng,
  pool: string[],
  count: number,
  mastery: MasteryLookup,
): string[] {
  const picked: string[] = []
  const remaining = pool.slice()
  for (let i = 0; i < count && remaining.length > 0; i++) {
    const weights = remaining.map((id) => {
      const m = Math.max(0, Math.min(5, mastery(id)))
      return 1 + 2 * (1 - m / 5) // weak words up to 3x as likely
    })
    const chosen = rng.weighted(remaining, weights)
    picked.push(chosen)
    remaining.splice(remaining.indexOf(chosen), 1)
  }
  return picked
}

export function generateShift(
  config: StageConfig,
  seed: number,
  mastery: MasteryLookup = () => 2.5,
): Shift {
  // Mix the stage into the seed so the same seed on a different stage is a
  // different shift, while the same seed + stage is always identical.
  const rng = new Rng(seed ^ hashString(`${config.venueId}:${config.stage}`))
  const archetypes = archetypesForStage(config.stage, config.venueId)

  const orderables = config.tileIds.filter((id) => getItem(id).kind !== 'option')
  const options = config.tileIds.filter((id) => getItem(id).kind === 'option')

  const customers: PlannedCustomer[] = []
  let t = 700
  let id = 0

  while (t < config.durationMs - 2500) {
    const archetype = rng.pick(archetypes)

    const baseLines = rng.int(config.minLines, config.maxLines)
    const lineCount = Math.max(
      1,
      Math.min(config.maxLines + 1, baseLines + archetype.itemBias, orderables.length),
    )

    const itemIds = pickItems(rng, orderables, lineCount, mastery)
    const lines: OrderLine[] = itemIds.map((itemId) => {
      const item = getItem(itemId)
      return {
        itemId,
        qty: pickQty(rng, config.maxQty),
        counter: item.counter,
        asOption: false,
      }
    })

    if (config.allowOptions && options.length > 0 && rng.bool(0.28)) {
      const optId = rng.pick(options)
      lines.push({ itemId: optId, qty: 1, counter: getItem(optId).counter, asOption: true })
    }

    const { segments, speech } = buildSegments(lines, rng, config.register)
    const bill = lines.reduce((sum, l) => sum + getItem(l.itemId).price * l.qty, 0)
    // Patience scales with how much work the order is, so a six-item order is
    // not simply impossible. The pressure comes from parallel customers.
    const units = lines.reduce((sum, l) => sum + (l.asOption ? 1 : l.qty), 0)

    customers.push({
      id: id++,
      arriveAt: Math.round(t),
      archetype,
      order: lines,
      segments,
      speech,
      patienceMs: Math.round(
        config.patienceMs * archetype.patienceMul * (1 + 0.13 * (units - 1)),
      ),
      bill,
    })

    t += rng.int(config.spawnMinMs, config.spawnMaxMs)
  }

  return { seed, config, customers, board: boardOrder(config, seed) }
}

/** Flatten an order into the tray shape the player builds: itemId -> count. */
export function orderToTray(lines: OrderLine[]): Record<string, number> {
  const tray: Record<string, number> = {}
  for (const l of lines) tray[l.itemId] = (tray[l.itemId] ?? 0) + (l.asOption ? 1 : l.qty)
  return tray
}

export function traysMatch(a: Record<string, number>, b: Record<string, number>): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  for (const k of keys) {
    if ((a[k] ?? 0) !== (b[k] ?? 0)) return false
  }
  return true
}

/** Which item ids differ between what was wanted and what was served. */
export function trayDiff(
  wanted: Record<string, number>,
  served: Record<string, number>,
): string[] {
  const keys = new Set([...Object.keys(wanted), ...Object.keys(served)])
  const out: string[] = []
  for (const k of keys) {
    if ((wanted[k] ?? 0) !== (served[k] ?? 0)) out.push(k)
  }
  return out
}
