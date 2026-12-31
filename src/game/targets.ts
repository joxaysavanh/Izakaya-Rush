import type { VenueId } from './types'

/**
 * 目標 (the 2★ line) for every venue and stage, in yen.
 *
 * GENERATED — do not hand-edit. `npm run calibrate` replays each stage eight
 * times with a simulated reference player (knows the words, ~2 taps a second,
 * slips on one order in ten) and records what they earn. Measuring the target
 * from real play is the only way to keep it honest: a formula cannot see
 * patience, walkouts, tips or the combo multiplier.
 */
export const STAGE_TARGETS: Record<VenueId, number[]> = {
  ramen: [20700, 37900, 50100, 54200, 69400, 62500, 69600, 58400],
  izakaya: [20400, 37700, 48300, 49500, 65600, 64700, 81100, 60200],
  kissaten: [23400, 36300, 53400, 57300, 72200, 80800, 80700, 75900],
  sushi: [7300, 11600, 17200, 22700, 27200, 29000, 30100, 30400],
  bakery: [13000, 18300, 25300, 29400, 39600, 40500, 26700, 46200],
  konbini: [14400, 24600, 28100, 27300, 32700, 30500, 34200, 26300],
}
