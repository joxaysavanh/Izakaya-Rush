import { speakJa } from '../audio/speech'
import { laoReading } from '../game/laoKana'
import { patternJa, patternSpeech, type Pattern } from '../game/phrases'

/**
 * A sentence laid out as the pieces it is made of.
 *
 * A learner who knows ビール hears 「すみません、ビールを二杯ください」as noise
 * with one familiar word in it. The thing they cannot do yet is find the seams.
 * So the seams are drawn: each slot is its own chip, each chip can be tapped
 * and heard on its own, and the whole thing can be heard joined up.
 *
 * `compact` drops the role labels — used on the pre-shift screen, where this is
 * a reminder rather than a lesson.
 */
export function PatternStrip({ pattern, compact }: { pattern: Pattern; compact?: boolean }) {
  return (
    <div className={`pattern ${compact ? 'compact' : ''}`}>
      <div className="pattern-slots">
        {pattern.slots.map((slot, idx) => (
          <button
            key={idx}
            className={`pslot ${slot.kind}`}
            onClick={() => speakJa(slot.kana, { rate: 0.75 })}
          >
            <span className="ps-ja">{slot.ja}</span>
            {slot.kana !== slot.ja && <span className="ps-kana">{slot.kana}</span>}
            <span className="ps-lokana lokana">{laoReading(slot.kana)}</span>
            {!compact && <span className="ps-role">{slot.lo}</span>}
            {!compact && <span className="ps-role-en">{slot.en}</span>}
          </button>
        ))}
      </div>

      <button className="pattern-say" onClick={() => speakJa(patternSpeech(pattern), { rate: 0.8 })}>
        🔊 {patternJa(pattern)}
      </button>

      <div className="pattern-lo lo">{pattern.lo}</div>
      <div className="pattern-en">{pattern.en}</div>
    </div>
  )
}
