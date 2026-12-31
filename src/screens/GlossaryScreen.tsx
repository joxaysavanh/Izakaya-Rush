import { useState } from 'react'
import { speakJa } from '../audio/speech'
import { MasteryDots, TopBar } from '../components/ui'
import { ALL_COUNTER_IDS, COUNTERS, countJa, countKana, isGotcha } from '../game/counters'
import { laoOf } from '../game/lao'
import { laoReading } from '../game/laoKana'
import { VENUES } from '../game/venues'
import { VENUE_ITEM_POOLS } from '../game/vocab'
import { masteryOf, type Profile } from '../store/save'

type Tab = 'counters' | (typeof VENUES)[number]['id']

export function GlossaryScreen({ profile, onBack }: { profile: Profile; onBack: () => void }) {
  const [tab, setTab] = useState<Tab>('counters')

  return (
    <div className="screen fade-in">
      <TopBar title="単語帳" sub="Glossary" onBack={onBack} />
      <div className="tab-row">
        <button className={`tab ${tab === 'counters' ? 'on' : ''}`} onClick={() => setTab('counters')}>
          数え方
        </button>
        {VENUES.map((v) => (
          <button key={v.id} className={`tab ${tab === v.id ? 'on' : ''}`} onClick={() => setTab(v.id)}>
            {v.icon} {v.ja}
          </button>
        ))}
      </div>
      <div className="scroll">
        {tab === 'counters' ? (
          <CountersTab />
        ) : (
          VENUE_ITEM_POOLS[tab].map((item) => (
            <button
              key={item.id}
              className="word-card"
              onClick={() => speakJa(`${item.kana}、${countKana(3, item.counter)}`, { rate: 0.9 })}
            >
              <span className="wemoji">{item.icon}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <div className="wja">{item.ja}</div>
                {item.kana !== item.ja && <div className="wkana">{item.kana}</div>}
                <div className="lokana">{laoReading(item.kana)}</div>
                {laoOf(item.id) && <div className="wlo">{laoOf(item.id)}</div>}
                <div className="wen">
                  {item.en} · {item.romaji} · ¥{item.price}
                </div>
                <div style={{ marginTop: 3 }}>
                  <MasteryDots value={masteryOf(profile, item.id)} />
                </div>
              </span>
              <span className="wcounter">
                <b>{COUNTERS[item.counter].label}</b>
                {COUNTERS[item.counter].labelKana}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  )
}

function CountersTab() {
  const [open, setOpen] = useState<string>('hai')
  return (
    <>
      <p className="tiny muted" style={{ lineHeight: 1.6, marginTop: 6 }}>
        Japanese counts things with a word that changes shape depending on the number. ⚡ marks the
        readings that are irregular — those are the ones the game drills hardest. Tap any to hear it.
      </p>
      {ALL_COUNTER_IDS.map((cid) => {
        const c = COUNTERS[cid]
        const isOpen = open === cid
        return (
          <div key={cid} className="card" style={{ marginBottom: 9 }}>
            <button
              style={{ display: 'flex', alignItems: 'baseline', gap: 8, width: '100%' }}
              onClick={() => setOpen(isOpen ? '' : cid)}
            >
              <b style={{ fontFamily: 'var(--font-round)', fontSize: 21 }}>{c.label}</b>
              <span className="tiny" style={{ color: 'var(--glow)' }}>
                {c.labelKana}
              </span>
              <span className="tiny muted" style={{ flex: 1, textAlign: 'left' }}>
                {c.use}
              </span>
              <span className="muted">{isOpen ? '▾' : '▸'}</span>
            </button>
            {isOpen && (
              <table className="counter-table" style={{ marginTop: 10 }}>
                <thead>
                  <tr>
                    <th />
                    <th>書き方</th>
                    <th>読み方</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 10 }, (_, i) => i + 1).map((q) => (
                    <tr key={q} onClick={() => speakJa(countKana(q, cid), { rate: 0.85 })}>
                      <td className="num">{q}</td>
                      <td>{countJa(q, cid)}</td>
                      <td className={isGotcha(q, cid) ? 'gotcha' : ''}>{countKana(q, cid)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )
      })}
    </>
  )
}
