import type { CounterId } from './counters'

export type VenueId =
  | 'ramen'
  | 'izakaya'
  | 'kissaten'
  | 'sushi'
  | 'bakery'
  | 'konbini'
  | 'kitchen'

/** A single "N of X" clause in an order. */
export interface OrderLine {
  itemId: string
  qty: number
  counter: CounterId
  /** options (大盛り, わさび抜き…) are spoken without a count: 「大盛りで」 */
  asOption: boolean
}

export type SegKind = 'item' | 'count' | 'particle' | 'phrase'

/** The spoken order, split so the bubble can colour the parts that matter. */
export interface Segment {
  ja: string
  kana: string
  kind: SegKind
  /** set on 'item' and 'count' segments so the review screen can trace mistakes */
  itemId?: string
}

export interface Archetype {
  id: string
  icon: string
  ja: string
  kana: string
  en: string
  /** multiplies stage patience */
  patienceMul: number
  /** speech synthesis rate multiplier */
  rate: number
  /** multiplies the tip */
  tipMul: number
  /** shifts how many lines they order */
  itemBias: number
}

export interface PlannedCustomer {
  id: number
  /** ms from shift start */
  arriveAt: number
  archetype: Archetype
  order: OrderLine[]
  segments: Segment[]
  /** full spoken string, fed to TTS */
  speech: string
  patienceMs: number
  /** total yen if served correctly, before tip */
  bill: number
}

export interface StageConfig {
  venueId: VenueId
  stage: number
  tileIds: string[]
  /** ids introduced at this stage and not the one before it */
  newTileIds: string[]
  durationMs: number
  targetRevenue: number
  patienceMs: number
  maxSeats: number
  minLines: number
  maxLines: number
  maxQty: number
  /**
   * Which language the orders are spoken in. 'polite' is a customer asking a
   * shop for something (〜ください); 'kitchen' is a chef telling you to do
   * something (〜持ってきて). Different grammar, same engine.
   */
  register: 'polite' | 'kitchen'
  /** 'always' = bubble with the audio, 'delayed' = audio first, 'none' = listening only */
  bubbleMode: 'always' | 'delayed' | 'none'
  bubbleDelayMs: number
  furigana: 'forced' | 'optional'
  allowOptions: boolean
  spawnMinMs: number
  spawnMaxMs: number
}

export interface Shift {
  seed: number
  config: StageConfig
  customers: PlannedCustomer[]
  /** tile order on the counter for this shift — seeded, so a code matches */
  board: string[]
}

export type SeatState = 'waiting' | 'served' | 'left' | 'empty'

export interface Seat {
  index: number
  customer: PlannedCustomer | null
  state: SeatState
  /** 0..1 remaining */
  patience: number
  /** ms the customer has been sitting */
  elapsed: number
  /** wrong serves so far */
  mistakes: number
  /** item ids this customer was served wrongly at some point */
  missedIds: string[]
  /** ms left on a flash animation, used for feedback */
  flash: 'none' | 'good' | 'bad'
  flashUntil: number
  bubbleShownAt: number
}

export type CustomerOutcome = 'perfect' | 'slow' | 'wrong' | 'walkout'

export interface ServeRecord {
  customerId: number
  outcome: CustomerOutcome
  order: OrderLine[]
  servedTray: Record<string, number>
  yen: number
  /** ids the player got wrong (missing, extra or wrong count) */
  missedItemIds: string[]
  /** quantity/counter mistakes, for the counter drill stats */
  counterMiss: boolean
}

export type ShiftPhase = 'countdown' | 'running' | 'finished'

export interface ShiftResult {
  seed: number
  venueId: VenueId
  stage: number
  revenue: number
  target: number
  stars: 0 | 1 | 2 | 3
  served: number
  total: number
  perfect: number
  walkouts: number
  /** turned away at the door because the queue was full */
  passedBy: number
  bestCombo: number
  records: ServeRecord[]
  counterAttempts: number
  counterHits: number
  isDaily: boolean
  dailyNumber?: number
  challengeScore?: number
}
