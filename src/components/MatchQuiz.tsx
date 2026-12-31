import { useMemo, useState } from 'react'
import { playSfx } from '../audio/sfx'
import { speakJa } from '../audio/speech'
import { COUNTERS, countJa, countKana } from '../game/counters'
import { laoOf } from '../game/lao'
import { laoReading } from '../game/laoKana'
import type { VocabItem } from '../game/vocab'

/**
 * ກວດຄຳສັບ — the untimed half of the game.
 *
 * A shift tests whether you can act on a word under pressure. This tests
 * whether you know it at all, which is the thing that has to come first for
 * someone starting from zero. Four choices, no clock, the full card shown on
 * every answer — right or wrong.
 */
export type QuizMode =
  /** hear it, pick the picture — trains the ear, no reading needed */
  | 'listen'
  /** see the Japanese, pick the Lao meaning */
  | 'jaToLo'
  /** see the Lao, pick the Japanese */
  | 'loToJa'

interface Question {
  target: VocabItem
  choices: VocabItem[]
  mode: QuizMode
}

function buildQuestions(items: VocabItem[], mode: QuizMode | 'mixed', rounds: number): Question[] {
  const pool = items.filter((i) => laoOf(i.id) || mode === 'listen')
  if (pool.length < 2) return []

  // every word gets asked before any word is asked twice
  const order: VocabItem[] = []
  while (order.length < rounds) {
    const bag = pool.slice().sort(() => Math.random() - 0.5)
    order.push(...bag)
  }

  const modes: QuizMode[] = ['listen', 'jaToLo', 'loToJa']
  return order.slice(0, rounds).map((target, i) => {
    const others = pool.filter((p) => p.id !== target.id && p.ja !== target.ja)
    const distractors = others.sort(() => Math.random() - 0.5).slice(0, 3)
    const choices = [target, ...distractors].sort(() => Math.random() - 0.5)
    return {
      target,
      choices,
      mode: mode === 'mixed' ? modes[i % modes.length] : mode,
    }
  })
}

export function MatchQuiz({
  items,
  mode = 'listen',
  rounds,
  title,
  onDone,
  onAnswer,
  onSkip,
}: {
  items: VocabItem[]
  mode?: QuizMode | 'mixed'
  rounds?: number
  title?: string
  /** called with how many were right out of how many were asked */
  onDone: (right: number, total: number) => void
  /** fires once per question, as it is answered */
  onAnswer?: (itemId: string, correct: boolean) => void
  onSkip?: () => void
}) {
  const count = rounds ?? Math.max(4, Math.min(12, items.length * 2))
  const questions = useMemo(
    () => buildQuestions(items, mode, count),
    // one set per mount — re-rolling mid-quiz would swap the question under a
    // thumb already on its way down
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [right, setRight] = useState(0)

  if (questions.length === 0) {
    return (
      <div className="card">
        <p className="tiny muted">ຍັງບໍ່ມີຄຳສັບໃຫ້ຝຶກ · nothing to practise here yet.</p>
        <button className="btn sm" onClick={() => onDone(0, 0)}>
          ກັບຄືນ · Back
        </button>
      </div>
    )
  }

  const q = questions[at]
  const answered = picked !== null
  const correct = answered && picked === q.target.id

  function pick(id: string) {
    if (answered) return
    const ok = id === q.target.id
    setPicked(id)
    if (ok) setRight((r) => r + 1)
    onAnswer?.(q.target.id, ok)
    playSfx(ok ? 'good' : 'bad')
    if (!ok || q.mode === 'listen') speakJa(q.target.kana, { rate: 0.85 })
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
          {title ? `${title} · ` : ''}
          {at + 1} / {questions.length}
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

      {/* ----------------------------- prompt ---------------------------- */}
      <div className="quiz-prompt">
        {q.mode === 'listen' ? (
          <button
            className="quiz-speak"
            onClick={() => speakJa(`${q.target.kana}、${countKana(2, q.target.counter)}`, { rate: 0.85 })}
            aria-label="ຟັງອີກເທື່ອ"
          >
            🔊
            <span className="tiny muted">ແຕະເພື່ອຟັງອີກ · tap to hear again</span>
          </button>
        ) : q.mode === 'jaToLo' ? (
          <>
            <div className="quiz-ja">{q.target.ja}</div>
            <div className="quiz-kana">{q.target.kana}</div>
          </>
        ) : (
          <div className="quiz-lo">{laoOf(q.target.id)}</div>
        )}
      </div>

      {/* ----------------------------- choices --------------------------- */}
      <div className={`quiz-choices ${q.mode === 'jaToLo' ? 'stack' : ''}`}>
        {q.choices.map((c) => {
          const state = !answered
            ? ''
            : c.id === q.target.id
              ? 'right'
              : c.id === picked
                ? 'wrong'
                : 'dim'
          return (
            <button key={c.id} className={`quiz-choice ${state}`} onClick={() => pick(c.id)}>
              {q.mode === 'jaToLo' ? (
                <span className="qc-lo">{laoOf(c.id)}</span>
              ) : (
                <>
                  <span className="qc-icon">{c.icon}</span>
                  <span className="qc-ja">{c.ja}</span>
                </>
              )}
            </button>
          )
        })}
      </div>

      {/* ----------------------------- reveal ---------------------------- */}
      {answered && (
        <div className={`quiz-reveal ${correct ? 'ok' : 'no'}`}>
          <div className="qr-head">
            {correct ? '✓ ຖືກຕ້ອງ' : '✕ ຜິດ — ຄຳທີ່ຖືກແມ່ນ'}
          </div>
          <div className="qr-word">
            <span className="qr-icon">{q.target.icon}</span>
            <span>
              <div className="wja">{q.target.ja}</div>
              {q.target.kana !== q.target.ja && <div className="wkana">{q.target.kana}</div>}
              <div className="lokana">{laoReading(q.target.kana)}</div>
              <div className="qr-lo">{laoOf(q.target.id)}</div>
              <div className="tiny muted">
                {q.target.romaji} · {q.target.en}
              </div>
              <div className="tiny" style={{ color: 'var(--glow)', marginTop: 3 }}>
                {countJa(2, q.target.counter)} ({countKana(2, q.target.counter)}) ·{' '}
                {COUNTERS[q.target.counter].label}
              </div>
            </span>
          </div>
          <button className="btn sm primary" onClick={next}>
            {at + 1 >= questions.length ? 'ຈົບ · Finish' : 'ຕໍ່ໄປ · Next →'}
          </button>
        </div>
      )}
    </div>
  )
}
