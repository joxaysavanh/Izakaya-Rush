/**
 * Japanese counters.
 *
 * This file is the single most valuable piece of teaching content in the game.
 * Counters are where learners break: 一杯 is `ippai`, 三杯 is `sanbai`, 六杯 is
 * `roppai`. No amount of reading teaches this — you have to hear it under
 * pressure and act on it, which is exactly what a shift does.
 *
 * `ja` is what the speech bubble shows. `kana` is what the speech synthesiser
 * is fed, so the reading is always correct regardless of the TTS voice's
 * kanji handling.
 */

export type CounterId =
  | 'tsu'
  | 'hai'
  | 'hon'
  | 'sara'
  | 'ko'
  | 'mai'
  | 'kan'
  | 'ten'
  | 'ninmae'
  | 'fukuro'
  | 'kin'

export interface Counter {
  id: CounterId
  /** kanji/label shown in the glossary, e.g. 杯 */
  label: string
  /** reading of the bare counter */
  labelKana: string
  /** what it counts, in English, for the glossary and review screen */
  use: string
  /** index 1..10 -> written form, index 0 unused */
  ja: string[]
  kana: string[]
  /** readings that trip people up, highlighted in the review screen */
  gotchas: number[]
}

const BLANK = ''

export const COUNTERS: Record<CounterId, Counter> = {
  tsu: {
    id: 'tsu',
    label: 'つ',
    labelKana: 'つ',
    use: 'generic things (1-10 only)',
    ja: [BLANK, '一つ', '二つ', '三つ', '四つ', '五つ', '六つ', '七つ', '八つ', '九つ', '十'],
    kana: [
      BLANK,
      'ひとつ',
      'ふたつ',
      'みっつ',
      'よっつ',
      'いつつ',
      'むっつ',
      'ななつ',
      'やっつ',
      'ここのつ',
      'とお',
    ],
    gotchas: [3, 4, 9, 10],
  },
  hai: {
    id: 'hai',
    label: '杯',
    labelKana: 'はい',
    use: 'glasses, cups, bowls of liquid',
    ja: [BLANK, '一杯', '二杯', '三杯', '四杯', '五杯', '六杯', '七杯', '八杯', '九杯', '十杯'],
    kana: [
      BLANK,
      'いっぱい',
      'にはい',
      'さんばい',
      'よんはい',
      'ごはい',
      'ろっぱい',
      'ななはい',
      'はっぱい',
      'きゅうはい',
      'じゅっぱい',
    ],
    gotchas: [1, 3, 6, 8, 10],
  },
  hon: {
    id: 'hon',
    label: '本',
    labelKana: 'ほん',
    use: 'long thin things: bottles, skewers, umbrellas',
    ja: [BLANK, '一本', '二本', '三本', '四本', '五本', '六本', '七本', '八本', '九本', '十本'],
    kana: [
      BLANK,
      'いっぽん',
      'にほん',
      'さんぼん',
      'よんほん',
      'ごほん',
      'ろっぽん',
      'ななほん',
      'はっぽん',
      'きゅうほん',
      'じゅっぽん',
    ],
    gotchas: [1, 3, 6, 8, 10],
  },
  sara: {
    id: 'sara',
    label: '皿',
    labelKana: 'さら',
    use: 'plates / servings of a dish',
    ja: [BLANK, '一皿', '二皿', '三皿', '四皿', '五皿', '六皿', '七皿', '八皿', '九皿', '十皿'],
    kana: [
      BLANK,
      'ひとさら',
      'ふたさら',
      'さんさら',
      'よんさら',
      'ごさら',
      'ろくさら',
      'ななさら',
      'はちさら',
      'きゅうさら',
      'じゅっさら',
    ],
    gotchas: [1, 2],
  },
  ko: {
    id: 'ko',
    label: '個',
    labelKana: 'こ',
    use: 'small compact objects',
    ja: [BLANK, '一個', '二個', '三個', '四個', '五個', '六個', '七個', '八個', '九個', '十個'],
    kana: [
      BLANK,
      'いっこ',
      'にこ',
      'さんこ',
      'よんこ',
      'ごこ',
      'ろっこ',
      'ななこ',
      'はっこ',
      'きゅうこ',
      'じゅっこ',
    ],
    gotchas: [1, 6, 8, 10],
  },
  mai: {
    id: 'mai',
    label: '枚',
    labelKana: 'まい',
    use: 'flat things: paper, stamps, slices',
    ja: [BLANK, '一枚', '二枚', '三枚', '四枚', '五枚', '六枚', '七枚', '八枚', '九枚', '十枚'],
    kana: [
      BLANK,
      'いちまい',
      'にまい',
      'さんまい',
      'よんまい',
      'ごまい',
      'ろくまい',
      'ななまい',
      'はちまい',
      'きゅうまい',
      'じゅうまい',
    ],
    gotchas: [4],
  },
  kan: {
    id: 'kan',
    label: '貫',
    labelKana: 'かん',
    use: 'pieces of nigiri sushi',
    ja: [BLANK, '一貫', '二貫', '三貫', '四貫', '五貫', '六貫', '七貫', '八貫', '九貫', '十貫'],
    kana: [
      BLANK,
      'いっかん',
      'にかん',
      'さんかん',
      'よんかん',
      'ごかん',
      'ろっかん',
      'ななかん',
      'はっかん',
      'きゅうかん',
      'じゅっかん',
    ],
    gotchas: [1, 6, 8, 10],
  },
  ten: {
    id: 'ten',
    label: '点',
    labelKana: 'てん',
    use: 'items of merchandise (shop register)',
    ja: [BLANK, '一点', '二点', '三点', '四点', '五点', '六点', '七点', '八点', '九点', '十点'],
    kana: [
      BLANK,
      'いってん',
      'にてん',
      'さんてん',
      'よんてん',
      'ごてん',
      'ろくてん',
      'ななてん',
      'はってん',
      'きゅうてん',
      'じゅってん',
    ],
    gotchas: [1, 8, 10],
  },
  ninmae: {
    id: 'ninmae',
    label: '人前',
    labelKana: 'にんまえ',
    use: 'portions for N people',
    ja: [
      BLANK,
      '一人前',
      '二人前',
      '三人前',
      '四人前',
      '五人前',
      '六人前',
      '七人前',
      '八人前',
      '九人前',
      '十人前',
    ],
    kana: [
      BLANK,
      'いちにんまえ',
      'ににんまえ',
      'さんにんまえ',
      'よにんまえ',
      'ごにんまえ',
      'ろくにんまえ',
      'ななにんまえ',
      'はちにんまえ',
      'きゅうにんまえ',
      'じゅうにんまえ',
    ],
    gotchas: [1, 4],
  },
  fukuro: {
    id: 'fukuro',
    label: '袋',
    labelKana: 'ふくろ',
    use: 'bags / packets',
    ja: [BLANK, '一袋', '二袋', '三袋', '四袋', '五袋', '六袋', '七袋', '八袋', '九袋', '十袋'],
    kana: [
      BLANK,
      'ひとふくろ',
      'ふたふくろ',
      'さんぶくろ',
      'よんふくろ',
      'ごふくろ',
      'ろくふくろ',
      'ななふくろ',
      'はちふくろ',
      'きゅうふくろ',
      'じゅっぷくろ',
    ],
    gotchas: [1, 2, 3, 10],
  },
  kin: {
    id: 'kin',
    label: '斤',
    labelKana: 'きん',
    use: 'loaves of bread',
    ja: [BLANK, '一斤', '二斤', '三斤', '四斤', '五斤', '六斤', '七斤', '八斤', '九斤', '十斤'],
    kana: [
      BLANK,
      'いっきん',
      'にきん',
      'さんぎん',
      'よんきん',
      'ごきん',
      'ろっきん',
      'ななきん',
      'はちきん',
      'きゅうきん',
      'じゅっきん',
    ],
    gotchas: [1, 3, 6, 10],
  },
}

export const ALL_COUNTER_IDS = Object.keys(COUNTERS) as CounterId[]

/** Written form of a quantity with its counter, e.g. (3, 'hai') -> 三杯 */
export function countJa(qty: number, counter: CounterId): string {
  const c = COUNTERS[counter]
  return c.ja[qty] ?? `${qty}${c.label}`
}

/** Spoken form, e.g. (3, 'hai') -> さんばい */
export function countKana(qty: number, counter: CounterId): string {
  const c = COUNTERS[counter]
  return c.kana[qty] ?? `${qty}${c.labelKana}`
}

/** True when this reading is one of the irregular ones worth flagging. */
export function isGotcha(qty: number, counter: CounterId): boolean {
  return COUNTERS[counter].gotchas.includes(qty)
}
