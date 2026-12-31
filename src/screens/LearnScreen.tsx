import { useEffect } from 'react'
import { speakJa, unlockSpeech } from '../audio/speech'
import { unlockAudio } from '../audio/sfx'
import { MasteryDots, TopBar } from '../components/ui'
import { COUNTERS, countJa, countKana, isGotcha } from '../game/counters'
import type { VenueId } from '../game/types'
import { VENUES_BY_ID, stageConfig } from '../game/venues'
import { getItem } from '../game/vocab'
import { masteryOf, type Profile } from '../store/save'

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

  useEffect(() => {
    unlockAudio()
    unlockSpeech()
  }, [])

  const counterSet = [...new Set(cfg.tileIds.map((id) => getItem(id).counter))]

  return (
    <div className="screen fade-in">
      <TopBar title="新メニュー" sub={`${venue.ja} ${stage}`} onBack={onBack} />
      <div className="scroll">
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
      <div style={{ padding: '0 16px 16px' }}>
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
