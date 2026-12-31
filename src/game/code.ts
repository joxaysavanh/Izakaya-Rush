import type { VenueId } from './types'
import { VENUES } from './venues'

/**
 * Challenge codes — the entire multiplayer system, with no server.
 *
 *   IZ2-14K9FQ3X-ZT
 *    │  ││      │ └── score, base36
 *    │  ││      └──── checksum
 *    │  │└─────────── seed, 7 chars base36
 *    │  └──────────── stage 1-8
 *    └─────────────── venue index + format tag
 *
 * Same venue + stage + seed on two phones = a byte-identical shift, so the two
 * scores are directly comparable. The code is also a URL (`?c=...`), so pasting
 * it into a chat makes a tappable challenge.
 */

const PREFIX = 'IZ2'

function b36(n: number, width: number): string {
  return Math.floor(n).toString(36).toUpperCase().padStart(width, '0')
}

function checksum(body: string): string {
  let h = 7
  for (let i = 0; i < body.length; i++) h = (h * 31 + body.charCodeAt(i)) % 36
  return h.toString(36).toUpperCase()
}

export interface Challenge {
  venueId: VenueId
  stage: number
  seed: number
  score: number
}

export function encodeChallenge(c: Challenge): string {
  const vIdx = VENUES.findIndex((v) => v.id === c.venueId)
  if (vIdx < 0) throw new Error(`unknown venue ${c.venueId}`)
  const body = `${b36(vIdx, 1)}${b36(c.stage, 1)}${b36(c.seed >>> 0, 7)}`
  return `${PREFIX}-${body}${checksum(body)}-${b36(Math.max(0, c.score), 1)}`
}

export function decodeChallenge(raw: string): Challenge | null {
  const text = raw.trim().toUpperCase().replace(/\s+/g, '')
  const m = text.match(/IZ2-([0-9A-Z]{10})-([0-9A-Z]{1,8})/)
  if (!m) return null
  const [, body, scoreStr] = m
  const payload = body.slice(0, 9)
  const chk = body.slice(9)
  if (checksum(payload) !== chk) return null

  const vIdx = parseInt(payload[0], 36)
  const stage = parseInt(payload[1], 36)
  const seed = parseInt(payload.slice(2, 9), 36)
  const score = parseInt(scoreStr, 36)
  const venue = VENUES[vIdx]
  if (!venue || !Number.isFinite(stage) || stage < 1 || stage > 8) return null
  if (!Number.isFinite(seed) || !Number.isFinite(score)) return null

  return { venueId: venue.id, stage, seed: seed >>> 0, score }
}

/** Pull a challenge out of ?c= on the current URL. */
export function challengeFromUrl(search = window.location.search): Challenge | null {
  const params = new URLSearchParams(search)
  const c = params.get('c')
  return c ? decodeChallenge(c) : null
}

export function clearChallengeFromUrl() {
  const url = new URL(window.location.href)
  if (url.searchParams.has('c')) {
    url.searchParams.delete('c')
    window.history.replaceState({}, '', url.toString())
  }
}

export function challengeLink(code: string): string {
  const url = new URL(window.location.href)
  url.search = ''
  url.hash = ''
  url.searchParams.set('c', code)
  return url.toString()
}
