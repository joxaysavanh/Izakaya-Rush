import type { StageConfig, VenueId } from './types'
import { VENUES, VENUES_BY_ID } from './venues'
import { getItem } from './vocab'
import type { Profile } from '../store/save'

/**
 * 弱点ドリル — a shift built only from the words this player keeps getting
 * wrong. Patience is generous and the clock is long: this mode is for fixing
 * gaps, not for panic.
 */
export function drillConfig(profile: Profile): StageConfig | null {
  const seen = Object.keys(profile.mastery)
  if (seen.length < 5) return null

  // which venue holds the most of this player's weak words
  const byVenue = new Map<VenueId, string[]>()
  for (const v of VENUES) {
    const ids = v.teachOrder.filter((id) => id in profile.mastery)
    if (ids.length >= 5) byVenue.set(v.id, ids)
  }
  if (byVenue.size === 0) return null

  let bestVenue: VenueId = [...byVenue.keys()][0]
  let bestScore = Infinity
  for (const [venueId, ids] of byVenue) {
    const weakest = ids
      .map((id) => profile.mastery[id] ?? 5)
      .sort((a, b) => a - b)
      .slice(0, 8)
    const avg = weakest.reduce((a, b) => a + b, 0) / weakest.length
    if (avg < bestScore) {
      bestScore = avg
      bestVenue = venueId
    }
  }

  const pool = byVenue.get(bestVenue)!
  const tileIds = pool
    .slice()
    .sort((a, b) => (profile.mastery[a] ?? 5) - (profile.mastery[b] ?? 5))
    .slice(0, 10)

  const hasOptions = tileIds.some((id) => getItem(id).kind === 'option')

  return {
    venueId: bestVenue,
    stage: 1,
    tileIds,
    newTileIds: [],
    // the drill borrows a venue's words, so it has to borrow its voice too —
    // kitchen words drilled with 「ください」would teach the wrong sentence
    register: VENUES_BY_ID[bestVenue].register ?? 'polite',
    durationMs: 100000,
    targetRevenue: 0,
    patienceMs: 26000,
    maxSeats: 2,
    minLines: 1,
    maxLines: 2,
    maxQty: 4,
    bubbleMode: 'delayed',
    bubbleDelayMs: 1100,
    furigana: 'optional',
    allowOptions: hasOptions,
    spawnMinMs: 3400,
    spawnMaxMs: 5200,
  }
}

export function drillVenueName(cfg: StageConfig): string {
  return VENUES_BY_ID[cfg.venueId].ja
}
