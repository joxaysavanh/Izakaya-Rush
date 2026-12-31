import type { CounterId } from './counters'
import type { Archetype, StageConfig, VenueId } from './types'
import { expectedQty, generateShift } from './orderGen'
import { STAGE_TARGETS } from './targets'
import { VENUE_ITEM_POOLS } from './vocab'

export interface Venue {
  id: VenueId
  ja: string
  kana: string
  en: string
  icon: string
  blurb: string
  /** total stars needed anywhere in the game to unlock this venue */
  unlockStars: number
  /**
   * Where this venue sits on the difficulty curve. Defaults to its position in
   * the list. Set it explicitly for a venue that is listed out of order — the
   * kitchen is appended last so the measured targets of the shops above it do
   * not move, but it plays as the second thing you ever touch.
   */
  curveRank?: number
  /** a chef barking at you, rather than a customer ordering */
  register?: 'polite' | 'kitchen'
  /** exact introduction order of item ids — authoring order IS teaching order */
  teachOrder: string[]
  counters: CounterId[]
  /** CSS custom properties applied to the shift screen */
  theme: { bg1: string; bg2: string; accent: string; glow: string }
}

export const STAGES_PER_VENUE = 8

/** tiles on the board at stage 1..8 */
const TILE_CURVE = [5, 6, 8, 10, 12, 14, 16, 18]

export const VENUES: Venue[] = [
  {
    id: 'ramen',
    ja: '屋台ラーメン',
    kana: 'やたいラーメン',
    en: 'Ramen Stall',
    icon: '🍜',
    blurb: 'Six seats under a plastic curtain. Five words. Learn to hear 〜つ.',
    unlockStars: 0,
    counters: ['tsu', 'hai', 'ko', 'sara', 'mai'],
    teachOrder: [
      'shoyu_ramen', 'gyoza', 'ramen_beer', 'ocha', 'ajitama',
      'miso_ramen', 'karaage',
      'gohan', 'shio_ramen',
      'chashu', 'mizu',
      'tonkotsu_ramen', 'menma',
      'corn', 'negi',
      'kaedama', 'oomori',
      'tsukemen', 'chahan', 'nori', 'butter',
    ],
    theme: { bg1: '#2a1410', bg2: '#140a0c', accent: '#ff7a45', glow: '#ffb067' },
  },
  {
    id: 'izakaya',
    ja: '居酒屋',
    kana: 'いざかや',
    en: 'Izakaya',
    icon: '🏮',
    blurb: 'The main event. Drinks in 杯, bottles in 本, plates in 皿 — all at once.',
    unlockStars: 6,
    counters: ['hai', 'hon', 'sara', 'tsu', 'ko', 'ninmae'],
    teachOrder: [
      'nama_beer', 'edamame', 'iz_karaage', 'oolong', 'yakitori',
      'nihonshu', 'hiyayakko', 'potato',
      'highball', 'iz_gyoza', 'salad',
      'lemon_sour', 'dashimaki', 'yaki_onigiri',
      'bin_beer', 'sashimi', 'oshinko',
      'shochu', 'kushikatsu', 'motsuni',
      'umeshu', 'mentaiko', 'takowasa', 'cola',
      'atsukan', 'reishu', 'nankotsu', 'shishamo', 'chazuke', 'ginger_ale', 'wine', 'eihire',
    ],
    theme: { bg1: '#2b1020', bg2: '#120a16', accent: '#ff4d6d', glow: '#ffb03b' },
  },
  {
    id: 'kissaten',
    ja: '喫茶店',
    kana: 'きっさてん',
    en: 'Kissaten',
    icon: '☕',
    blurb: 'Showa-era café. ホット or アイス — mishear it and the order is wrong.',
    unlockStars: 16,
    counters: ['hai', 'tsu', 'ko', 'mai', 'sara'],
    teachOrder: [
      'hot_coffee', 'kocha', 'toast', 'short_cake', 'orange_juice',
      'ice_coffee', 'purin',
      'cafe_latte', 'ks_sandwich',
      'milk_tea', 'cheese_cake',
      'cocoa', 'napolitan',
      'cappuccino', 'pizza_toast', 'ks_ice',
      'lemon_tea', 'parfait', 'morning_set',
      'matcha_latte', 'cream_soda', 'anmitsu',
    ],
    theme: { bg1: '#2a2113', bg2: '#15100a', accent: '#e8a33d', glow: '#ffd68a' },
  },
  {
    id: 'sushi',
    ja: '寿司屋',
    kana: 'すしや',
    en: 'Sushi Bar',
    icon: '🍣',
    blurb: 'Counter seats, no menu. Fish names and 貫 — the ones only sushi uses.',
    unlockStars: 28,
    counters: ['kan', 'hon', 'sara', 'tsu', 'hai'],
    teachOrder: [
      'maguro', 'salmon', 'ebi', 'su_tamago', 'agari',
      'ika', 'tako',
      'hamachi', 'kappa',
      'ikura', 'misoshiru',
      'saba', 'aji', 'tekka',
      'hotate', 'anago', 'chawanmushi',
      'chutoro', 'negitoro', 'kanpachi', 'gari',
      'otoro', 'uni', 'unagi', 'wasabi_nuki',
    ],
    theme: { bg1: '#0f2029', bg2: '#081016', accent: '#44c3e0', glow: '#9fe8ff' },
  },
  {
    id: 'bakery',
    ja: 'パン屋',
    kana: 'パンや',
    en: 'Bakery',
    icon: '🥐',
    blurb: 'Morning rush. 個 for buns, 斤 for loaves, 枚 for the bag.',
    unlockStars: 42,
    counters: ['ko', 'kin', 'hon', 'mai', 'tsu'],
    teachOrder: [
      'shokupan', 'anpan', 'melon_pan', 'croissant', 'bk_coffee',
      'cream_pan', 'curry_pan',
      'donut', 'katsu_sando',
      'korokke_pan', 'tamago_sando',
      'yakisoba_pan', 'baguette',
      'denish', 'bagel', 'choco_cornet',
      'cinnamon_roll', 'scone', 'fruit_sando', 'bk_fukuro',
    ],
    theme: { bg1: '#2b2015', bg2: '#16100b', accent: '#f0a868', glow: '#ffd9ae' },
  },
  {
    id: 'konbini',
    ja: 'コンビニ',
    kana: 'コンビニ',
    en: 'Konbini',
    icon: '🏪',
    blurb: 'Everything, all day. 点 at the register, plus the words you need to survive.',
    unlockStars: 58,
    counters: ['ko', 'hon', 'mai', 'tsu', 'fukuro'],
    teachOrder: [
      'onigiri', 'bento', 'pet_ocha', 'kb_coffee', 'reji_bukuro',
      'kb_sandwich', 'nikuman',
      'cup_men', 'kb_ice',
      'oden', 'karaage_bou', 'hashi',
      'gyunyu', 'kan_beer', 'chocolate',
      'kb_purin', 'potechi', 'tissue',
      'kitte', 'zasshi', 'shinbun', 'kasa', 'denchi', 'spoon',
    ],
    theme: { bg1: '#11251c', bg2: '#081310', accent: '#3ed48b', glow: '#a7f3cf' },
  },
  {
    id: 'kitchen',
    ja: '厨房',
    kana: 'ちゅうぼう',
    en: "The Chef's Station",
    icon: '🔪',
    blurb: 'Not a shop. The boss shouts, you fetch — 〜持ってきて, 〜出して, 〜取って.',
    unlockStars: 3,
    curveRank: 1,
    register: 'kitchen',
    counters: ['hon', 'ko', 'mai', 'tsu', 'fukuro'],
    teachOrder: [
      'kt_negi', 'kt_tamago', 'kt_sara', 'kt_shoyu', 'kt_houchou',
      'kt_tamanegi', 'kt_ninjin',
      'kt_butaniku', 'kt_fukin',
      'kt_jagaimo', 'kt_nabe',
      'kt_shio', 'kt_daikon',
      'kt_toriniku', 'kt_abura',
      'kt_ninniku', 'kt_kome', 'kt_donburi',
      'kt_shouga', 'kt_gyuniku', 'kt_kyabetsu', 'kt_satou', 'kt_koshou', 'kt_zaru',
    ],
    theme: { bg1: '#1d1d22', bg2: '#0c0c0f', accent: '#c9d1d9', glow: '#ffd166' },
  },
]

/** The venues you serve customers in — the main ladder, kitchen excluded. */
export const SHOP_VENUES = VENUES.filter((v) => v.register !== 'kitchen')

export const VENUES_BY_ID: Record<VenueId, Venue> = Object.fromEntries(
  VENUES.map((v) => [v.id, v]),
) as Record<VenueId, Venue>

export const ARCHETYPES: Archetype[] = [
  {
    id: 'salaryman', icon: '🧑‍💼', ja: 'サラリーマン', kana: 'サラリーマン',
    en: 'salaryman — fast, thirsty, impatient',
    patienceMul: 0.85, rate: 1.1, tipMul: 1.2, itemBias: 0,
  },
  {
    id: 'gakusei', icon: '🧑‍🎓', ja: '学生', kana: 'がくせい',
    en: 'student — big orders, small tips',
    patienceMul: 1.15, rate: 1.0, tipMul: 0.8, itemBias: 1,
  },
  {
    id: 'obaachan', icon: '👵', ja: 'おばあちゃん', kana: 'おばあちゃん',
    en: 'grandma — speaks slowly, waits forever',
    patienceMul: 1.55, rate: 0.72, tipMul: 1.0, itemBias: -1,
  },
  {
    id: 'kankoukyaku', icon: '🧳', ja: '観光客', kana: 'かんこうきゃく',
    en: 'tourist — simple orders, generous',
    patienceMul: 1.3, rate: 0.88, tipMul: 1.4, itemBias: -1,
  },
  {
    id: 'joshikai', icon: '👯', ja: '女子会', kana: 'じょしかい',
    en: 'girls night — long orders, good mood',
    patienceMul: 1.0, rate: 1.05, tipMul: 1.15, itemBias: 1,
  },
  {
    id: 'jouren', icon: '🎩', ja: '常連', kana: 'じょうれん',
    en: 'regular — knows what they want, tips well',
    patienceMul: 1.25, rate: 1.0, tipMul: 1.6, itemBias: 0,
  },
  {
    id: 'kodomo', icon: '🧒', ja: '子供', kana: 'こども',
    en: 'kid — one thing, said quickly',
    patienceMul: 0.95, rate: 0.95, tipMul: 0.7, itemBias: -1,
  },
  {
    id: 'kaishain', icon: '👔', ja: '会社員', kana: 'かいしゃいん',
    en: 'office worker — on a lunch break, in a hurry',
    patienceMul: 0.8, rate: 1.15, tipMul: 1.1, itemBias: 0,
  },
]

/**
 * 厨房 — nobody in the kitchen is a customer. The 大将 is the ceiling of
 * impatience in this game: he speaks fast, waits for nothing, and does not tip,
 * because you work for him.
 */
export const KITCHEN_ARCHETYPES: Archetype[] = [
  {
    id: 'taishou', icon: '👨‍🍳', ja: '大将', kana: 'たいしょう',
    en: 'the boss — barks it once, expects it now',
    patienceMul: 0.8, rate: 1.15, tipMul: 1.0, itemBias: 0,
  },
  {
    id: 'itamae', icon: '🍣', ja: '板前', kana: 'いたまえ',
    en: 'the sushi chef — precise, never repeats himself',
    patienceMul: 0.95, rate: 1.05, tipMul: 1.2, itemBias: 0,
  },
  {
    id: 'senpai', icon: '🧑‍🍳', ja: '先輩', kana: 'せんぱい',
    en: 'the senior — patient with you, mostly',
    patienceMul: 1.35, rate: 0.9, tipMul: 1.1, itemBias: -1,
  },
  {
    id: 'okami', icon: '👘', ja: '女将さん', kana: 'おかみさん',
    en: 'the landlady — runs the floor, asks for several things at once',
    patienceMul: 1.15, rate: 0.95, tipMul: 1.3, itemBias: 1,
  },
  {
    id: 'arubaito', icon: '🧢', ja: 'バイト', kana: 'バイト',
    en: 'the part-timer — as lost as you are',
    patienceMul: 1.5, rate: 0.8, tipMul: 0.9, itemBias: -1,
  },
]

/** Which archetypes show up at a given stage — harder customers arrive later. */
export function archetypesForStage(stage: number, venueId?: VenueId): Archetype[] {
  if (venueId && VENUES_BY_ID[venueId]?.register === 'kitchen') {
    const gentle = ['senpai', 'arubaito', 'okami']
    const allowed = new Set(gentle)
    if (stage >= 2) allowed.add('itamae')
    if (stage >= 3) allowed.add('taishou')
    return KITCHEN_ARCHETYPES.filter((a) => allowed.has(a.id))
  }
  const gentle = ['obaachan', 'kankoukyaku', 'kodomo', 'jouren']
  const mid = ['gakusei', 'joshikai']
  const hard = ['salaryman', 'kaishain']
  const allowed = new Set(gentle)
  if (stage >= 2) mid.forEach((i) => allowed.add(i))
  if (stage >= 4) hard.forEach((i) => allowed.add(i))
  return ARCHETYPES.filter((a) => allowed.has(a.id))
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

/**
 * The difficulty curve. Four dials move independently so the game ramps along
 * several axes rather than just "faster".
 */
const stageCache = new Map<string, StageConfig>()

export function stageConfig(venueId: VenueId, stage: number): StageConfig {
  const cacheKey = `${venueId}:${stage}`
  const cached = stageCache.get(cacheKey)
  if (cached) return cached
  const venue = VENUES_BY_ID[venueId]
  const pool = VENUE_ITEM_POOLS[venueId]
  const s = Math.max(1, Math.min(STAGES_PER_VENUE, stage))
  const t = (s - 1) / (STAGES_PER_VENUE - 1) // 0..1

  const tileCount = Math.min(TILE_CURVE[s - 1], venue.teachOrder.length, pool.length)
  const tileIds = venue.teachOrder.slice(0, tileCount)
  const prevCount = s === 1 ? 0 : Math.min(TILE_CURVE[s - 2], venue.teachOrder.length)
  const newTileIds = venue.teachOrder.slice(prevCount, tileCount)

  // Venue index nudges the whole curve up a little, so izakaya stage 1 is not
  // as gentle as ramen stage 1.
  const vIdx = venue.curveRank ?? VENUES.findIndex((v) => v.id === venueId)
  const vBump = vIdx * 0.04

  const durationSec = Math.round(lerp(70, 115, t))
  // Pressure now comes from the queue, not from a stopwatch: patience stays
  // humane so a slow player loses customers they never got to rather than
  // customers they were halfway through.
  const patienceSec = lerp(26, 14, Math.min(1, t + vBump))
  const maxQty = s <= 1 ? 1 : s <= 2 ? 2 : s <= 4 ? 3 : s <= 6 ? 4 : 6
  const minLines = s <= 3 ? 1 : s <= 6 ? 1 : 2
  const maxLines = s <= 2 ? 1 : s <= 4 ? 2 : 3
  const maxSeats = s <= 2 ? 2 : s <= 5 ? 3 : 4

  const bubbleMode: StageConfig['bubbleMode'] =
    s === STAGES_PER_VENUE ? 'none' : s >= 5 ? 'delayed' : 'always'

  const allowOptions = s >= 6

  // Demand is derived from service speed, never hand-drawn. A time-management
  // game dies the moment the floor empties: if even a fast player can clear
  // every customer with time to spare, the score stops measuring skill and
  // everyone lands on the same number. So we work out how long one customer
  // takes a quick pair of thumbs, then put a little more work on the floor
  // than that pair can finish.
  const avgLines = (minLines + maxLines) / 2
  const avgUnits = avgLines * (allowOptions ? expectedQty(maxQty) * 0.85 + 0.15 : expectedQty(maxQty))
  const quickServiceMs = QUICK_READ_MS + (avgUnits + 1) * QUICK_TAP_MS
  // There is always more work on the floor than even quick hands can clear.
  // That is what makes the score mean something: everyone serves what they can
  // read, and the rest waits at the door. Thinking time costs you customers
  // you never met, never customers you were halfway through — which is why
  // patience above is generous.
  const demandFactor = lerp(1.1, 1.6, Math.min(1, t + vBump))
  const spawnMeanMs = quickServiceMs / demandFactor
  const spawnMinMs = Math.round(spawnMeanMs * 0.72)
  const spawnMaxMs = Math.round(spawnMeanMs * 1.28)

  const base: StageConfig = {
    venueId,
    stage: s,
    tileIds,
    newTileIds,
    register: venue.register ?? 'polite',
    durationMs: durationSec * 1000,
    targetRevenue: 0,
    patienceMs: Math.round(patienceSec * 1000),
    maxSeats,
    minLines,
    maxLines,
    maxQty,
    bubbleMode,
    bubbleDelayMs: bubbleMode === 'delayed' ? Math.round(lerp(600, 1400, t)) : 0,
    furigana: s <= 2 ? 'forced' : 'optional',
    allowOptions,
    spawnMinMs,
    spawnMaxMs,
  }

  const config: StageConfig = { ...base, targetRevenue: deriveTarget(base) }
  stageCache.set(cacheKey, config)
  return config
}

/**
 * How much money is this stage actually worth?
 *
 * Estimating it from average prices and quantities was consistently 20-30%
 * out, which produced stages whose target could not be reached by perfect
 * play. So we simply run the stage: generate a few canonical shifts, add up
 * what they would pay, and discount by how much of that two thumbs can
 * physically collect in the time available.
 */
/** how a quick player reads an order and taps it out, in ms */
const QUICK_READ_MS = 420
const QUICK_TAP_MS = 430

const SUSTAINED_TAPS_PER_SEC = 2.0
/** rough stand-in for a measured target, used only off the main ladder */
const TARGET_SHARE = 1.1

/**
 * The 目標 for a stage is measured, not guessed: `npm run calibrate` plays every
 * stage eight times with a simulated reference player and bakes what they earn
 * into targets.ts. Anything built outside that ladder (the weak-word drill, a
 * future custom shift) falls back to the estimate below.
 */
function deriveTarget(base: StageConfig): number {
  const measured = STAGE_TARGETS[base.venueId]?.[base.stage - 1]
  if (measured) return measured
  return estimateTarget(base)
}

function estimateTarget(base: StageConfig): number {
  const durationSec = base.durationMs / 1000
  const probeSeeds = [0x5eed51, 0x13579b, 0x2468ac, 0x0f0f0f, 0xa5a5a5, 0xc0ffee]
  let totalAchievable = 0

  for (const seed of probeSeeds) {
    const probe = generateShift(base, seed)
    const n = probe.customers.length
    if (n === 0) continue
    let units = 0
    let maxRev = 0
    for (const c of probe.customers) {
      units += c.order.reduce((a, l) => a + (l.asOption ? 1 : l.qty), 0)
      maxRev += c.bill
    }
    // one tap per unit, plus one to hand the tray over
    const tapsNeeded = (units + n) / durationSec
    const reachable = Math.min(1, SUSTAINED_TAPS_PER_SEC / tapsNeeded)
    totalAchievable += maxRev * reachable
  }

  const achievable = totalAchievable / probeSeeds.length
  return Math.max(500, Math.round((achievable * TARGET_SHARE) / 100) * 100)
}

/** Revenue needed for 1 / 2 / 3 stars. */
/**
 * 1★ is deliberately low: it means "you kept the place open", and a first-time
 * player has to clear it or the next stage never unlocks. A real first shift
 * came in at ¥6,997 against a ¥14,500 target — 0.48 — so the bar sits at 0.40
 * to leave room for a worse night. 2★ is the 目標 itself (a player who knows
 * the words), 3★ wants a third again on top of that.
 */
export function starThresholds(target: number): [number, number, number] {
  return [Math.round(target * 0.4), target, Math.round(target * 1.35)]
}

export function starsFor(revenue: number, target: number): 0 | 1 | 2 | 3 {
  const [one, two, three] = starThresholds(target)
  if (revenue >= three) return 3
  if (revenue >= two) return 2
  if (revenue >= one) return 1
  return 0
}
