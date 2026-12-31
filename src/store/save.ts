import { useSyncExternalStore } from 'react'
import type { ShiftResult, VenueId } from '../game/types'
import { STAGES_PER_VENUE, VENUES, stageConfig, starsFor } from '../game/venues'

const KEY = 'izakaya-rush/v1'

export interface ProfileSettings {
  /** show the kana reading under the bubble */
  furigana: boolean
  /** show romaji too (training wheels — off by default) */
  romaji: boolean
  /** multiplier on TTS rate */
  speechRate: number
  sfx: boolean
  haptics: boolean
}

export interface ChallengeRecord {
  code: string
  venueId: VenueId
  stage: number
  seed: number
  /** score set by whoever minted the code */
  theirScore: number
  /** score this profile got on the same shift, once played */
  myScore?: number
  from: 'me' | 'them'
  at: number
}

export interface DailyRecord {
  key: string
  number: number
  revenue: number
  stars: number
  grid: string
}

export interface Profile {
  id: string
  name: string
  emoji: string
  createdAt: number
  /** "venue:stage" -> best stars */
  stars: Record<string, number>
  /** "venue:stage" -> best revenue */
  best: Record<string, number>
  /** itemId -> mastery 0..5 */
  mastery: Record<string, number>
  daily: Record<string, DailyRecord>
  challenges: ChallengeRecord[]
  settings: ProfileSettings
  totalRevenue: number
  totalServed: number
  shiftsPlayed: number
}

export interface SaveData {
  version: 1
  profiles: Profile[]
  activeId: string | null
}

export const DEFAULT_SETTINGS: ProfileSettings = {
  furigana: true,
  romaji: false,
  speechRate: 1,
  sfx: true,
  haptics: true,
}

export const PROFILE_EMOJI = ['🦊', '🐱', '🐼', '🐧', '🐙', '🦉', '🐸', '🦀', '🍣', '🍜']

function emptySave(): SaveData {
  return { version: 1, profiles: [], activeId: null }
}

let data: SaveData = load()
const listeners = new Set<() => void>()
let snapshotVersion = 0

function load(): SaveData {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptySave()
    const parsed = JSON.parse(raw) as SaveData
    if (parsed.version !== 1 || !Array.isArray(parsed.profiles)) return emptySave()
    for (const p of parsed.profiles) {
      p.settings = { ...DEFAULT_SETTINGS, ...(p.settings ?? {}) }
      p.stars ??= {}
      p.best ??= {}
      p.mastery ??= {}
      p.daily ??= {}
      p.challenges ??= []
      p.totalRevenue ??= 0
      p.totalServed ??= 0
      p.shiftsPlayed ??= 0
      regradeStars(p)
    }
    return parsed
  } catch {
    return emptySave()
  }
}

/**
 * Stars are re-derived from the player's best takings every time the save is
 * loaded, because the targets move whenever the game is rebalanced. Storing
 * the star count alone would freeze a player out of a stage they have in fact
 * cleared under the current numbers — which is exactly what happened when the
 * ladder was first anchored too high.
 */
function regradeStars(p: Profile) {
  for (const key of Object.keys(p.best)) {
    const [venueId, stageStr] = key.split(':')
    const stage = Number(stageStr)
    if (!venueId || !Number.isFinite(stage)) continue
    const venue = VENUES.find((v) => v.id === venueId)
    if (!venue) continue
    const target = stageConfig(venue.id, stage).targetRevenue
    p.stars[key] = starsFor(p.best[key] ?? 0, target)
  }
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* private mode / quota — the game still plays, it just won't remember */
  }
  snapshotVersion++
  for (const fn of listeners) fn()
}

function subscribe(fn: () => void) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function useSave(): SaveData {
  useSyncExternalStore(
    subscribe,
    () => snapshotVersion,
    () => snapshotVersion,
  )
  return data
}

export function useActiveProfile(): Profile | null {
  const save = useSave()
  return save.profiles.find((p) => p.id === save.activeId) ?? null
}

/* --------------------------- mutations --------------------------- */

export function createProfile(name: string, emoji: string): Profile {
  const profile: Profile = {
    id: `p${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`,
    name: name.trim() || 'プレイヤー',
    emoji,
    createdAt: Date.now(),
    stars: {},
    best: {},
    mastery: {},
    daily: {},
    challenges: [],
    settings: { ...DEFAULT_SETTINGS },
    totalRevenue: 0,
    totalServed: 0,
    shiftsPlayed: 0,
  }
  data.profiles.push(profile)
  data.activeId = profile.id
  persist()
  return profile
}

export function setActiveProfile(id: string) {
  data.activeId = id
  persist()
}

export function deleteProfile(id: string) {
  data.profiles = data.profiles.filter((p) => p.id !== id)
  if (data.activeId === id) data.activeId = data.profiles[0]?.id ?? null
  persist()
}

export function renameProfile(id: string, name: string, emoji: string) {
  const p = data.profiles.find((x) => x.id === id)
  if (!p) return
  p.name = name.trim() || p.name
  p.emoji = emoji
  persist()
}

export function updateSettings(id: string, patch: Partial<ProfileSettings>) {
  const p = data.profiles.find((x) => x.id === id)
  if (!p) return
  p.settings = { ...p.settings, ...patch }
  persist()
}

export const stageKey = (venueId: VenueId, stage: number) => `${venueId}:${stage}`

/**
 * Fold a finished shift into the profile: stars, best score, and the mastery
 * scores that steer which words the order generator reaches for next time.
 */
export function recordResult(profileId: string, result: ShiftResult) {
  const p = data.profiles.find((x) => x.id === profileId)
  if (!p) return
  const key = stageKey(result.venueId, result.stage)

  if (!result.isDaily) {
    p.stars[key] = Math.max(p.stars[key] ?? 0, result.stars)
    p.best[key] = Math.max(p.best[key] ?? 0, result.revenue)
  }
  p.totalRevenue += Math.max(0, result.revenue)
  p.totalServed += result.served
  p.shiftsPlayed += 1

  const bump = (id: string, delta: number) => {
    const cur = p.mastery[id] ?? 1.5
    p.mastery[id] = Math.max(0, Math.min(5, cur + delta))
  }

  for (const rec of result.records) {
    const missed = new Set(rec.missedItemIds)
    for (const line of rec.order) {
      if (rec.outcome === 'perfect') bump(line.itemId, 0.34)
      else if (rec.outcome === 'walkout') bump(line.itemId, -0.5)
      else if (missed.has(line.itemId)) bump(line.itemId, -0.65)
      else bump(line.itemId, 0.12)
    }
  }

  persist()
}

/**
 * Fold one study-quiz answer into mastery.
 *
 * Studying is real evidence that you know a word, but it is weaker evidence
 * than serving it correctly with a customer's patience draining — there is no
 * clock and the answer is one of four. So a right answer nudges upward and is
 * capped just below the threshold at which a tile loses its label in a shift
 * (see board.ts): flashcards can carry you to the edge of that line, but only
 * the floor can take you over it. A wrong answer costs the same either way,
 * because not knowing a word is not knowing a word.
 */
const STUDY_CEILING = 2.9

export function studyBump(profileId: string, itemId: string, correct: boolean) {
  const p = data.profiles.find((x) => x.id === profileId)
  if (!p) return
  const cur = p.mastery[itemId] ?? 1.5
  const next = correct ? Math.min(Math.max(cur, 0) + 0.2, Math.max(cur, STUDY_CEILING)) : cur - 0.3
  p.mastery[itemId] = Math.max(0, Math.min(5, next))
  persist()
}

export function recordDaily(profileId: string, rec: DailyRecord) {
  const p = data.profiles.find((x) => x.id === profileId)
  if (!p) return
  p.daily[rec.key] = rec
  persist()
}

export function addChallenge(profileId: string, rec: ChallengeRecord) {
  const p = data.profiles.find((x) => x.id === profileId)
  if (!p) return
  const existing = p.challenges.find((c) => c.code === rec.code)
  if (existing) Object.assign(existing, rec)
  else p.challenges.unshift(rec)
  p.challenges = p.challenges.slice(0, 40)
  persist()
}

export function recordChallengeResult(profileId: string, code: string, myScore: number) {
  const p = data.profiles.find((x) => x.id === profileId)
  if (!p) return
  const c = p.challenges.find((x) => x.code === code)
  if (!c) return
  c.myScore = Math.max(c.myScore ?? 0, myScore)
  persist()
}

/* ----------------------------- derived ---------------------------- */

export function totalStars(p: Profile): number {
  return Object.values(p.stars).reduce((a, b) => a + b, 0)
}

export function venueStars(p: Profile, venueId: VenueId): number {
  let n = 0
  for (let s = 1; s <= STAGES_PER_VENUE; s++) n += p.stars[stageKey(venueId, s)] ?? 0
  return n
}

export function isVenueUnlocked(p: Profile, venueId: VenueId): boolean {
  const venue = VENUES.find((v) => v.id === venueId)
  if (!venue) return false
  return totalStars(p) >= venue.unlockStars
}

/** A stage is playable once the one before it has at least one star. */
export function isStageUnlocked(p: Profile, venueId: VenueId, stage: number): boolean {
  if (stage <= 1) return true
  return (p.stars[stageKey(venueId, stage - 1)] ?? 0) >= 1
}

export function masteryOf(p: Profile | null, itemId: string): number {
  if (!p) return 2.5
  return p.mastery[itemId] ?? 1.5
}

/** Head-to-head record against the codes that have been exchanged. */
export function rivalry(p: Profile): { wins: number; losses: number; draws: number } {
  let wins = 0
  let losses = 0
  let draws = 0
  for (const c of p.challenges) {
    if (c.myScore == null) continue
    if (c.myScore > c.theirScore) wins++
    else if (c.myScore < c.theirScore) losses++
    else draws++
  }
  return { wins, losses, draws }
}

export function weakestWords(p: Profile, limit = 12): string[] {
  return Object.entries(p.mastery)
    .sort((a, b) => a[1] - b[1])
    .slice(0, limit)
    .map(([id]) => id)
}
