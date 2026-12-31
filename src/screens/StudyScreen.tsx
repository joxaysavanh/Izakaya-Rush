import { useEffect, useState } from 'react'
import { speakJa, unlockSpeech } from '../audio/speech'
import { unlockAudio } from '../audio/sfx'
import { MatchQuiz } from '../components/MatchQuiz'
import { MasteryDots, TopBar } from '../components/ui'
import { COUNTERS, countJa, countKana } from '../game/counters'
import { laoOf } from '../game/lao'
import { laoReading } from '../game/laoKana'
import { VENUES } from '../game/venues'
import { VENUE_ITEM_POOLS, type VocabItem } from '../game/vocab'
import { masteryOf, studyBump, type Profile } from '../store/save'

type VenueTab = (typeof VENUES)[number]['id']
type Mode = 'cards' | 'quiz'

/**
 * ຮຽນຄຳສັບ · Study.
 *
 * Deliberately outside the game. Every word of every venue is open from the
 * start — locking vocabulary behind stars makes sense for a game and no sense
 * at all for someone who just wants to learn Japanese. Nothing here is timed
 * and nothing here can be failed.
 */
export function StudyScreen({ profile, onBack }: { profile: Profile; onBack: () => void }) {
  const [tab, setTab] = useState<VenueTab>('ramen')
  const [mode, setMode] = useState<Mode>('cards')

  useEffect(() => {
    unlockAudio()
    unlockSpeech()
  }, [])

  const pool = VENUE_ITEM_POOLS[tab] as VocabItem[]

  return (
    <div className="screen fade-in">
      <TopBar title="ຮຽນຄຳສັບ" sub="Study · 言葉を覚える" onBack={onBack} />

      <div className="tab-row">
        {VENUES.map((v) => (
          <button
            key={v.id}
            className={`tab ${tab === v.id ? 'on' : ''}`}
            onClick={() => {
              setTab(v.id)
              setMode('cards')
            }}
          >
            {v.icon} {v.ja}
          </button>
        ))}
      </div>

      {mode === 'quiz' ? (
        <div className="scroll">
          <MatchQuiz
            key={tab}
            items={pool}
            mode="mixed"
            rounds={Math.min(12, pool.length * 2)}
            title="ກວດ"
            onDone={() => setMode('cards')}
            // A quiz answer is weaker evidence than a serve under pressure, so
            // it nudges mastery but can never on its own strip a tile of its
            // label in a shift — see studyBump and board.ts
            onAnswer={(itemId, correct) => studyBump(profile.id, itemId, correct)}
            onSkip={() => setMode('cards')}
          />
        </div>
      ) : (
        <Deck key={tab} pool={pool} profile={profile} onQuiz={() => setMode('quiz')} />
      )}
    </div>
  )
}

function Deck({
  pool,
  profile,
  onQuiz,
}: {
  pool: VocabItem[]
  profile: Profile
  onQuiz: () => void
}) {
  const [at, setAt] = useState(0)
  const [shown, setShown] = useState(false)
  const item = pool[at]

  // say the word as each card arrives — hearing it is the whole point
  useEffect(() => {
    if (item) speakJa(item.kana, { rate: 0.85 })
    setShown(false)
  }, [item])

  if (!item) return null
  const counter = COUNTERS[item.counter]

  function step(d: number) {
    setAt((i) => (i + d + pool.length) % pool.length)
  }

  return (
    <>
      <div className="scroll">
        <div className="study-progress">
          <span className="tiny muted">
            {at + 1} / {pool.length}
          </span>
          <div className="study-track">
            <div className="study-fill" style={{ width: `${((at + 1) / pool.length) * 100}%` }} />
          </div>
        </div>

        <button className="flashcard" onClick={() => setShown((s) => !s)}>
          <span className="fc-icon">{item.icon}</span>
          <div className="fc-ja">{item.ja}</div>
          {item.kana !== item.ja && <div className="fc-kana">{item.kana}</div>}
          <div className="fc-romaji">{item.romaji}</div>
          <div className="fc-lokana lokana">{laoReading(item.kana)}</div>

          {shown ? (
            <>
              <div className="fc-rule" />
              <div className="fc-lo">{laoOf(item.id)}</div>
              <div className="fc-en">{item.en}</div>
            </>
          ) : (
            <div className="fc-hint">ແຕະເພື່ອເບິ່ງຄຳແປ · tap for the meaning</div>
          )}

          <div className="fc-foot">
            <span className="pill">
              {counter.label} {counter.labelKana}
            </span>
            <MasteryDots value={masteryOf(profile, item.id)} />
          </div>
        </button>

        <div className="card">
          <div className="tiny muted" style={{ marginBottom: 7 }}>
            ນັບແນວນີ້ · counting this word
          </div>
          <div className="row" style={{ flexWrap: 'wrap', gap: 5 }}>
            {[1, 2, 3, 6, 8].map((n) => (
              <button
                key={n}
                className="pill count-chip"
                onClick={() => speakJa(`${item.kana}、${countKana(n, item.counter)}`, { rate: 0.85 })}
              >
                {countJa(n, item.counter)}
                <span className="muted" style={{ fontWeight: 400, fontSize: 10 }}>
                  {countKana(n, item.counter)}
                </span>
                <span className="lokana">{laoReading(countKana(n, item.counter))}</span>
              </button>
            ))}
          </div>
          <div className="tiny muted" style={{ marginTop: 8, lineHeight: 1.5 }}>
            {counter.use}
          </div>
        </div>

        <button className="btn" onClick={() => speakJa(item.kana, { rate: 0.7 })}>
          🔊 ຟັງຊ້າໆ · Hear it slowly
        </button>
      </div>

      <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div className="row">
          <button className="btn sm" onClick={() => step(-1)}>
            ← ກ່ອນໜ້າ
          </button>
          <button className="btn sm primary" onClick={() => step(1)}>
            ຕໍ່ໄປ →
          </button>
        </div>
        <button className="btn ghost" onClick={onQuiz}>
          ✏️ ກວດຄວາມຈຳ · Test me on these
        </button>
      </div>
    </>
  )
}
