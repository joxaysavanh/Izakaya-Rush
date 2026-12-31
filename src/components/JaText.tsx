import type { Segment } from '../game/types'

/**
 * Japanese with its reading stacked above it.
 *
 * Proper <ruby> needs per-kanji segmentation, which needs a morphological
 * analyser. Stacking the whole reading above the whole word gets the learner
 * the same information with none of that, and reads cleanly at phone sizes.
 * When the word is already all kana the reading line is suppressed.
 */
export function JaText({
  ja,
  kana,
  romaji,
  showKana = true,
  showRomaji = false,
  className = '',
}: {
  ja: string
  kana?: string
  romaji?: string
  showKana?: boolean
  showRomaji?: boolean
  className?: string
}) {
  const needsKana = showKana && !!kana && kana !== ja
  return (
    <span className={`ja-stack ${className}`}>
      {needsKana && <span className="kana">{kana}</span>}
      <span className="main">{ja}</span>
      {showRomaji && romaji && <span className="romaji">{romaji}</span>}
    </span>
  )
}

/** The order itself, with counts picked out in red — the part that matters. */
export function Bubble({
  segments,
  furigana,
  hidden,
}: {
  segments: Segment[]
  furigana: boolean
  hidden?: boolean
}) {
  if (hidden) {
    return (
      <div className="bubble listening">
        🎧 聞き取りのみ · listen only
      </div>
    )
  }
  return (
    <div className="bubble">
      {segments.map((s, i) => (
        <span key={i} className={`seg ${s.kind}`}>
          {furigana && s.kana !== s.ja && <span className="kana">{s.kana}</span>}
          <span className="main">{s.ja}</span>
        </span>
      ))}
    </div>
  )
}
