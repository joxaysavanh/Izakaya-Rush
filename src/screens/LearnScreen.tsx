import { useEffect, useState } from 'react'
import { speakJa, unlockSpeech } from '../audio/speech'
import { unlockAudio } from '../audio/sfx'
import { MatchQuiz } from '../components/MatchQuiz'
import { PatternStrip } from '../components/PatternStrip'
import { MasteryDots, TopBar } from '../components/ui'
import { COUNTERS, countJa, countKana, isGotcha } from '../game/counters'
import type { VenueId } from '../game/types'
import { VENUES_BY_ID, stageConfig } from '../game/venues'
import { laoOf } from '../game/lao'
import { laoReading } from '../game/laoKana'
import { KITCHEN_PATTERN, ORDER_PATTERN } from '../game/phrases'
import { getItem } from '../game/vocab'
import { masteryOf, studyBump, type Profile } from '../store/save'

/**
 * 新メニュー — the twenty seconds before the doors open. New words get said
 * out loud once, with their counter, so the first time a learner hears a word
 * is never mid-rush.
 */
export function LearnScreen({
  venueId,
  stage,
  profile,
  onBack,
  onStart,
}: {
  venueId: VenueId
  stage: number
  profile: Profile
  onBack: () => void
  onStart: () => void
}) {
  const venue = VENUES_BY_ID[venueId]
  const cfg = stageConfig(venueId, stage)
  const newIds = cfg.newTileIds
  const oldIds = cfg.tileIds.filter((id) => !newIds.includes(id))
  const [practising, setPractising] = useState(false)
  const [practised, setPractised] = useState<string | null>(null)

  // the words worth drilling before the doors open: the new ones, or the
  // shakiest of what is already on the menu when nothing is new
  const drillIds = newIds.length
    ? newIds
    : [...cfg.tileIds].sort((a, b) => masteryOf(profile, a) - masteryOf(profile, b)).slice(0, 6)

  useEffect(() => {
    unlockAudio()
    unlockSpeech()
  }, [])

  const counterSet = [...new Set(cfg.tileIds.map((id) => getItem(id).counter))]

  if (practising) {
    return (
      <div className="screen fade-in">
        <TopBar title="ຝຶກກ່ອນເປີດຮ້ານ" sub="Practice · 練習" onBack={() => setPractising(false)} />
        <div className="scroll">
          <MatchQuiz
            items={drillIds.map(getItem)}
            mode="listen"
            rounds={Math.max(4, Math.min(10, drillIds.length * 2))}
            onDone={(right, total) => {
              setPractising(false)
              setPractised(total > 0 ? `${right}/${total}` : null)
            }}
            onAnswer={(itemId, correct) => studyBump(profile.id, itemId, correct)}
            onSkip={() => setPractising(false)}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="screen fade-in">
      <TopBar title="新メニュー" sub={`${venue.ja} ${stage}`} onBack={onBack} />
      <div className="scroll">
        <div className="section-label lo">
          {cfg.register === 'kitchen'
            ? 'ຮູບປະໂຫຍກ · How he will say it'
            : 'ຮູບປະໂຫຍກ · How they will say it'}
        </div>
        <PatternStrip
          pattern={cfg.register === 'kitchen' ? KITCHEN_PATTERN : ORDER_PATTERN}
          compact
        />

        {newIds.length > 0 && (
          <>
            <div className="section-label">新しい言葉 · New words ({newIds.length})</div>
            {newIds.map((id) => (
              <WordRow key={id} id={id} profile={profile} />
            ))}
          </>
        )}

        <div className="section-label">
          数え方 · Counters in this shift
        </div>
        <div className="card" style={{ marginBottom: 12 }}>
          {counterSet.map((cid) => {
            const c = COUNTERS[cid]
            return (
              <div key={cid} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 7 }}>
                  <b style={{ fontFamily: 'var(--font-round)', fontSize: 18 }}>{c.label}</b>
                  <span className="tiny" style={{ color: 'var(--glow)' }}>
                    {c.labelKana}
                  </span>
                  <span className="tiny muted">{c.use}</span>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                  {Array.from({ length: Math.min(cfg.maxQty + 2, 10) }, (_, i) => i + 1).map((q) => (
                    <button
                      key={q}
                      className="pill"
                      style={
                        isGotcha(q, cid)
                          ? { color: 'var(--glow)', boxShadow: 'inset 0 0 0 1px var(--glow)' }
                          : undefined
                      }
                      onClick={() => speakJa(countKana(q, cid), { rate: 0.9 })}
                    >
                      {countJa(q, cid)}
                      <span className="muted" style={{ fontWeight: 400, fontSize: 10 }}>
                        {countKana(q, cid)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )
          })}
          <div className="tiny muted">⚡ marked readings are the irregular ones. Tap to hear.</div>
        </div>

        {oldIds.length > 0 && (
          <>
            <div className="section-label">おさらい · Already on the menu</div>
            {oldIds.map((id) => (
              <WordRow key={id} id={id} profile={profile} />
            ))}
          </>
        )}

        <div className="card tiny muted" style={{ marginTop: 4 }}>
          覚えるほどラベルが消えます — as a word's dots fill up, its tile drops the
          kanji, then the picture, and finally shows only the reading. The help goes
          away word by word, so you end up reading the order instead of matching it.
          The counter shuffles every shift too.
        </div>
      </div>
      <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 9 }}>
        <button className="btn" onClick={() => setPractising(true)}>
          ✏️ ຝຶກຄຳສັບກ່ອນ · Practice these first
          {practised && <span className="tiny muted"> · last time {practised}</span>}
        </button>
        <button className="btn primary" onClick={onStart}>
          開店 · Open the doors →
        </button>
      </div>
    </div>
  )
}

function WordRow({ id, profile }: { id: string; profile: Profile }) {
  const item = getItem(id)
  const counter = COUNTERS[item.counter]
  return (
    <button
      className="word-card"
      onClick={() => speakJa(`${item.kana}、${countKana(2, item.counter)}`, { rate: 0.9 })}
    >
      <span className="wemoji">{item.icon}</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <div className="wja">{item.ja}</div>
        {item.kana !== item.ja && <div className="wkana">{item.kana}</div>}
        <div className="lokana">{laoReading(item.kana)}</div>
        {laoOf(id) && <div className="wlo">{laoOf(id)}</div>}
        <div className="wen">
          {item.en} · {item.romaji}
        </div>
        <div style={{ marginTop: 3 }}>
          <MasteryDots value={masteryOf(profile, id)} />
        </div>
      </span>
      <span className="wcounter">
        <b>{counter.label}</b>
        {counter.labelKana}
      </span>
    </button>
  )
}
