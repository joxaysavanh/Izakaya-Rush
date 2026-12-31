import { hashString } from './rng'
import type { ShiftResult, VenueId } from './types'
import { VENUES, VENUES_BY_ID } from './venues'

/**
 * 今日のシフト — one shift a day, identical for every player on Earth, seeded
 * from the UTC date. One attempt, then a spoiler-free share grid.
 */

const EPOCH = Date.UTC(2026, 0, 1)

export function dateKey(d = new Date()): string {
  return [
    d.getUTCFullYear(),
    String(d.getUTCMonth() + 1).padStart(2, '0'),
    String(d.getUTCDate()).padStart(2, '0'),
  ].join('-')
}

export function dailyNumber(d = new Date()): number {
  const today = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
  return Math.floor((today - EPOCH) / 86400000) + 1
}

export interface DailySpec {
  key: string
  number: number
  venueId: VenueId
  stage: number
  seed: number
}

export function dailySpec(d = new Date()): DailySpec {
  const key = dateKey(d)
  const n = dailyNumber(d)
  const seed = hashString(`izakaya-daily-${key}`)
  const venueId = VENUES[n % VENUES.length].id
  const stage = 2 + (Math.floor(n / VENUES.length) % 7) // 2..8
  return { key, number: n, venueId, stage, seed }
}

/** ms until the next daily unlocks */
export function msUntilNextDaily(now = new Date()): number {
  const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  return next - now.getTime()
}

/** 🟩 perfect · 🟨 served late or after a mistake · 🟥 walked out */
export function resultGrid(result: ShiftResult): string {
  return result.records
    .map((r) => (r.outcome === 'perfect' ? '🟩' : r.outcome === 'walkout' ? '🟥' : '🟨'))
    .join('')
}

function wrapGrid(grid: string, perRow = 10): string {
  const cells = [...grid]
  const rows: string[] = []
  for (let i = 0; i < cells.length; i += perRow) rows.push(cells.slice(i, i + perRow).join(''))
  return rows.join('\n')
}

export function shareText(result: ShiftResult, link: string): string {
  const venue = VENUES_BY_ID[result.venueId]
  const stars = '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars)
  const head = result.isDaily
    ? `居酒屋ラッシュ #${result.dailyNumber}`
    : `居酒屋ラッシュ ${venue.ja} ${result.stage}`
  const counterPct =
    result.counterAttempts > 0
      ? Math.round((result.counterHits / result.counterAttempts) * 100)
      : 100
  const lines = [
    `${head}  ${stars}`,
    `¥${result.revenue.toLocaleString()} · ${result.served}/${result.total} served · 🔥x${result.bestCombo}`,
    '',
    wrapGrid(resultGrid(result)),
    '',
    `counters ${result.counterHits}/${result.counterAttempts} (${counterPct}%)`,
    link,
  ]
  return lines.join('\n')
}
