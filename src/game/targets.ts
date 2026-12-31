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
  ramen: [14500, 28700, 38000, 43000, 53100, 37700, 32400, 19700],
  izakaya: [14400, 26700, 36800, 37200, 47600, 37200, 33900, 27900],
  kissaten: [16700, 27200, 38400, 42400, 53300, 51300, 28000, 21900],
  sushi: [5300, 8300, 13600, 17000, 18200, 13200, 11800, 17600],
  bakery: [9200, 13600, 19300, 21900, 28400, 16300, 12100, 11600],
  konbini: [11100, 16800, 21700, 21100, 25600, 9100, 11000, 6700],
  kitchen: [3800, 5500, 8000, 8000, 8100, 10300, 8300, 5900],
}
