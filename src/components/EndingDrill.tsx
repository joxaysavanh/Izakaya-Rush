import { useEffect, useMemo, useState } from 'react'
import { playSfx } from '../audio/sfx'
import { speakJa } from '../audio/speech'
import { drillPool, endingQuestions } from '../game/endingDrill'
import { laoReading } from '../game/laoKana'
import { randomSeed } from '../game/rng'
import type { StageConfig } from '../game/types'

/**
 * ຟັງແລ້ວທາຍ — the listening drill.
 *
 * The one thing reading the phrase list cannot give you: Japanese holds the
 * operative word until the end, so a whole order has to be heard out before it
 * can be acted on. Here the sentence is only ever heard — no bubble, no text —
 * and the question is the last word.
 *
 * The sentences come from the real order generator (see endingDrill.ts), built
 * from words this player already knows. Nothing new to learn here, which is
 * the point: the only thing that can be difficult is the ending.
 */
export function EndingDrill({
  register,
  mastery,
  rounds = 8,
  onDone,
  onSkip,
}: {
  register: StageConfig['register']
  /** itemId -> mastery, straight off the profile */
  mastery: Record<string, number>
  rounds?: number
  onDone: (right: number, total: number) => void
  onSkip?: () => void
}) {
  // one set per mount — re-rolling mid-drill would swap the question under a
  // thumb already on its way down
  const questions = useMemo(
    () => endingQuestions(register, drillPool(register, mastery), rounds, randomSeed()),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [right, setRight] = useState(0)

  const q = questions[at]

  // say it as soon as it arrives; there is nothing to read
  useEffect(() => {
    if (q) speakJa(q.speech, { rate: 0.85 })
  }, [q])

  if (questions.length === 0) {
    return (
      <div className="card">
        <p className="tiny muted">ຍັງບໍ່ມີປະໂຫຍກໃຫ້ຝຶກ · no sentences to practise yet.</p>
        <button className="btn sm" onClick={() => onDone(0, 0)}>
          ກັບຄືນ · Back
        </button>
      </div>
    )
  }

  const answered = picked !== null
  const correct = answered && picked === q.answer.id

  function pick(id: string) {
    if (answered) return
    const ok = id === q.answer.id
    setPicked(id)
    if (ok) setRight((r) => r + 1)
    playSfx(ok ? 'good' : 'bad')
    if (!ok) speakJa(q.speech, { rate: 0.7 })
  }

  function next() {
    if (at + 1 >= questions.length) {
      onDone(right, questions.length)
      return
    }
    setAt(at + 1)
    setPicked(null)
  }

  return (
    <div className="quiz">
      <div className="quiz-bar">
        <span className="tiny muted">
          {register === 'kitchen' ? '厨房' : '注文'} · {at + 1} / {questions.length}
        </span>
        <span className="spacer" />
        <span className="tiny" style={{ color: 'var(--good)' }}>
          ✓ {right}
        </span>
        {onSkip && !answered && (
          <button className="tiny muted quiz-skip" onClick={onSkip}>
            ຂ້າມ · skip
          </button>
        )}
      </div>

      {/* ---- the prompt is audio and nothing else --------------------- */}
      <div className="quiz-prompt">
        <button
          className="quiz-speak"
          onClick={() => speakJa(q.speech, { rate: answered ? 0.7 : 0.85 })}
          aria-label="ຟັງອີກເທື່ອ"
        >
          🔊
          <span className="tiny muted">ແຕະເພື່ອຟັງອີກ · tap to hear it again</span>
        </button>
      </div>

      <div className="drill-ask lo">
        {register === 'kitchen'
          ? 'ລາວເວົ້າຈົບດ້ວຍຄຳໃດ? · how did he end it?'
          : 'ລາວເວົ້າຈົບດ້ວຍຄຳໃດ? · how did they end it?'}
      </div>

      {/* ---- choices: every ending this register really uses ---------- */}
      <div className="quiz-choices stack">
        {q.choices.map((c) => {
          const state = !answered ? '' : c.id === q.answer.id ? 'right' : c.id === picked ? 'wrong' : 'dim'
          return (
            <button key={c.id} className={`quiz-choice ${state}`} onClick={() => pick(c.id)}>
              <span className="dc-ja">{c.ja}</span>
              <span className="dc-lo lo">{c.lo}</span>
            </button>
          )
        })}
      </div>

      {/* ---- reveal: the whole sentence, in its pieces ---------------- */}
      {answered && (
        <div className={`quiz-reveal ${correct ? 'ok' : 'no'}`}>
          <div className="qr-head">{correct ? '✓ ຖືກຕ້ອງ' : '✕ ຜິດ — ລາວເວົ້າວ່າ'}</div>

          <div className="drill-sentence">
            {q.segments.map((s, i) => (
              <span key={i} className={`dseg ${s.kind}`}>
                {s.ja}
              </span>
            ))}
          </div>
          <div className="lokana drill-reading">{laoReading(q.speech)}</div>

          <div className="drill-answer">
            <div className="wja">{q.answer.ja}</div>
            <div className="lokana">{laoReading(q.answer.kana)}</div>
            <div className="wlo">{q.answer.lo}</div>
            <div className="tiny muted">
              {q.answer.en} · {q.answer.romaji}
            </div>
            {q.answer.note && <div className="pnote">{q.answer.note}</div>}
          </div>

          <button className="btn sm primary" onClick={next}>
            {at + 1 >= questions.length ? 'ຈົບ · Finish' : 'ຕໍ່ໄປ · Next →'}
          </button>
        </div>
      )}
    </div>
  )
}
