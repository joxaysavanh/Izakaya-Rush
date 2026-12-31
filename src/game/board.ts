import { Rng, hashString } from './rng'
import type { StageConfig } from './types'
import { getItem } from './vocab'

/* ------------------------------------------------------------------ *
 * Where the items sit on the counter
 * ------------------------------------------------------------------ */

/**
 * The tile order for one shift.
 *
 * The ladder hands every stage the same order every single time, so after four
 * shifts your thumb knows beer is top-left and you stop reading the order
 * altogether. Shuffling per shift takes that crutch away, while staying seeded
 * so that two phones playing the same code get the same board down to the
 * layout — a challenge has to be the same shift for both players.
 *
 * Seeded off its own hash rather than drawn from the shift's own rng on
 * purpose: taking numbers out of that stream would move every arrival time and
 * every order in the game, and the stage targets in targets.ts are measured
 * against that stream exactly as it is.
 */
export function boardOrder(config: StageConfig, seed: number): string[] {
  const rng = new Rng(seed ^ hashString(`board:${config.venueId}:${config.stage}`))
  const orderables = config.tileIds.filter((id) => getItem(id).kind !== 'option')
  const options = config.tileIds.filter((id) => getItem(id).kind === 'option')
  // Options are a different kind of move — 大盛りで, わさび抜きで — so they stay
  // pinned to the end of the board, where the eye already expects them. Only
  // the words you are being tested on move around.
  return [...rng.shuffle(orderables), ...options]
}

/* ------------------------------------------------------------------ *
 * How much help a tile still gives you
 * ------------------------------------------------------------------ */

/**
 * - `name`   漢字 under the picture. Training wheels: the bubble says 枝豆 and
 *            so does the tile, so a shape match is enough.
 * - `icon`   picture only. You have to know that 枝豆 is the green pods.
 * - `reading` kana only, no picture. You have to know 枝豆 reads えだまめ.
 */
export type LabelTier = 'name' | 'icon' | 'reading'

/** Mastery at which each crutch falls away. Roughly 5 and 9 clean serves. */
const ICON_ONLY_AT = 3
const READING_AT = 4.5

export function labelTier(itemId: string, mastery: number): LabelTier {
  if (mastery >= READING_AT) {
    const item = getItem(itemId)
    // A katakana word is written the way it is read, so "reading only" would
    // just hand back the very glyph the bubble is showing. For those the
    // picture-only tile stays the harder, more honest test.
    return item.kana === item.ja ? 'icon' : 'reading'
  }
  if (mastery >= ICON_ONLY_AT) return 'icon'
  return 'name'
}
