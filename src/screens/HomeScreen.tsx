import { useState } from 'react'
import { Stars } from '../components/ui'
import { decodeChallenge } from '../game/code'
import { dailySpec, msUntilNextDaily } from '../game/daily'
import type { VenueId } from '../game/types'
import { SHOP_VENUES, VENUES_BY_ID, STAGES_PER_VENUE } from '../game/venues'
import { UNIQUE_WORD_COUNT } from '../game/vocab'
import {
  addChallenge,
  isVenueUnlocked,
  rivalry,
  totalStars,
  venueStars,
  type Profile,
} from '../store/save'

export type HomeAction =
  | { t: 'venue'; venueId: VenueId }
  | { t: 'daily' }
  | { t: 'challenge'; code: string }
  | { t: 'drill' }
  | { t: 'glossary' }
  | { t: 'study' }
  | { t: 'phrases' }
  | { t: 'settings' }
  | { t: 'rival' }
  | { t: 'profiles' }

export function HomeScreen({ profile, onGo }: { profile: Profile; onGo: (a: HomeAction) => void }) {
  const [codeInput, setCodeInput] = useState('')
  const [codeError, setCodeError] = useState('')
  const stars = totalStars(profile)
  const daily = dailySpec()
  const playedDaily = profile.daily[daily.key]
  const dailyVenue = VENUES_BY_ID[daily.venueId]
  const rec = rivalry(profile)

  const hoursLeft = Math.floor(msUntilNextDaily() / 3600000)
  const minsLeft = Math.floor((msUntilNextDaily() % 3600000) / 60000)

  function submitCode() {
    const parsed = decodeChallenge(codeInput)
    if (!parsed) {
      setCodeError('コードが読めません — check the code and try again')
      return
    }
    const code = codeInput.trim().toUpperCase()
    addChallenge(profile.id, {
      code,
      venueId: parsed.venueId,
      stage: parsed.stage,
      seed: parsed.seed,
      theirScore: parsed.score,
      from: 'them',
      at: Date.now(),
    })
    setCodeError('')
    setCodeInput('')
    onGo({ t: 'challenge', code })
  }

  return (
    <div className="screen fade-in">
      <div className="scroll">
        <div className="title-wrap">
          <h1 className="title-ja">居酒屋ラッシュ</h1>
          <div className="title-en">Izakaya Rush</div>
          <div className="noren">
            <span>営</span>
            <span>業</span>
            <span>中</span>
          </div>
        </div>

        <button className="home-chip" onClick={() => onGo({ t: 'profiles' })}>
          <span style={{ fontSize: 24 }}>{profile.emoji}</span>
          <span style={{ flex: 1, textAlign: 'left' }}>
            <div style={{ fontFamily: 'var(--font-round)', fontWeight: 700 }}>{profile.name}</div>
            <div className="tiny muted">タップでプレイヤー変更</div>
          </span>
          <span className="pill">★ {stars}</span>
        </button>

        <div style={{ height: 10 }} />
        <div className="stat-row">
          <div className="stat">
            <div className="v">¥{Math.round(profile.totalRevenue / 1000)}k</div>
            <div className="k">売上 total</div>
          </div>
          <div className="stat">
            <div className="v">{profile.totalServed}</div>
            <div className="k">客 served</div>
          </div>
          <div className="stat">
            <div className="v">
              {rec.wins}–{rec.losses}
            </div>
            <div className="k">対戦 h2h</div>
          </div>
        </div>

        {/* ------------------------- daily shift ------------------------- */}
        <div className="section-label">今日のシフト · Daily</div>
        <button className="big-card daily" onClick={() => onGo({ t: 'daily' })}>
          <span className="corner">{dailyVenue.icon}</span>
          <div className="kicker">#{daily.number} · everyone plays this one</div>
          <h2>
            {dailyVenue.ja} <span style={{ fontSize: 15 }}>ステージ {daily.stage}</span>
          </h2>
          {playedDaily ? (
            <p>
              <Stars n={playedDaily.stars} /> ¥{playedDaily.revenue.toLocaleString()} · next in{' '}
              {hoursLeft}h {minsLeft}m — tap to see your share card
            </p>
          ) : (
            <p>
              One shift, same for every player in the world, new at 00:00 UTC. Post the grid and
              dare them to beat it.
            </p>
          )}
        </button>

        {/* -------------------------- challenge -------------------------- */}
        <div className="section-label">挑戦 · Challenge a friend</div>
        <div className="card">
          <div className="tiny muted" style={{ marginBottom: 9, lineHeight: 1.5 }}>
            Paste a code someone sent you and you'll play the <b>exact same shift</b> — same
            customers, same orders — with their score as a ghost to chase.
          </div>
          <input
            className="text-input"
            placeholder="IZ2-XXXXXXXXXX-XX"
            value={codeInput}
            autoCapitalize="characters"
            autoCorrect="off"
            spellCheck={false}
            onChange={(e) => {
              setCodeInput(e.target.value)
              setCodeError('')
            }}
          />
          {codeError && (
            <div className="tiny" style={{ color: 'var(--bad)', marginTop: 7 }}>
              {codeError}
            </div>
          )}
          <div style={{ height: 9 }} />
          <div className="row">
            <button className="btn sm" onClick={() => onGo({ t: 'rival' })}>
              対戦成績
            </button>
            <button className="btn sm primary" disabled={!codeInput.trim()} onClick={submitCode}>
              挑戦する
            </button>
          </div>
        </div>

        {/* ---------------------------- venues ---------------------------- */}
        <div className="section-label">お店 · Venues</div>
        {SHOP_VENUES.map((v) => {
          const unlocked = isVenueUnlocked(profile, v.id)
          const vs = venueStars(profile, v.id)
          return (
            <button
              key={v.id}
              className={`venue-card ${unlocked ? '' : 'locked'}`}
              onClick={() => unlocked && onGo({ t: 'venue', venueId: v.id })}
            >
              <span className="vicon">{unlocked ? v.icon : '🔒'}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <div className="vname">{v.ja}</div>
                <div className="vmeta">
                  {unlocked ? v.blurb : `★${v.unlockStars} でオープン · needs ${v.unlockStars} stars`}
                </div>
              </span>
              <span style={{ textAlign: 'right', flex: 'none' }}>
                <div className="tiny muted">
                  {vs}/{STAGES_PER_VENUE * 3}
                </div>
                <div className="stars tiny">★</div>
              </span>
            </button>
          )
        })}

        {/* -------------------------- kitchen ---------------------------- */}
        <div className="section-label">厨房 · A different job</div>
        <KitchenCard profile={profile} onGo={onGo} />

        {/* ----------------------- learn the words ----------------------- */}
        <div className="section-label lo">ຮຽນພາສາຍີ່ປຸ່ນ · Learn Japanese</div>
        <button className="big-card study" onClick={() => onGo({ t: 'study' })}>
          <span className="corner">📚</span>
          <div className="kicker">ຄຳແປພາສາລາວ · in Lao, no timer</div>
          <h2>ຮຽນຄຳສັບ</h2>
          <p>
            All {UNIQUE_WORD_COUNT} words with Lao meanings and Lao readings, every venue open from
            the start. Hear each one, read it in your own alphabet, learn how it is counted, then
            let it test you. Start here if you are starting from zero.
          </p>
        </button>

        <button className="big-card phrases" onClick={() => onGo({ t: 'phrases' })}>
          <span className="corner">💬</span>
          <div className="kicker">ປະໂຫຍກ · the sentence, not the word</div>
          <h2>ຮຽນປະໂຫຍກ</h2>
          <p>
            すみません · を · ください · 持ってきて — the frame an order arrives in, the verbs the
            chef barks, and the words the shift shouts at you. Every one of them something the game
            really says.
          </p>
        </button>

        {/* ---------------------------- extras ---------------------------- */}
        <div className="section-label">練習 · Practice</div>
        <div className="row" style={{ marginBottom: 9 }}>
          <button className="btn" onClick={() => onGo({ t: 'drill' })}>
            🎯 弱点ドリル
          </button>
          <button className="btn" onClick={() => onGo({ t: 'glossary' })}>
            📖 単語帳
          </button>
        </div>
        <button className="btn ghost" onClick={() => onGo({ t: 'settings' })}>
          ⚙️ 設定 · Settings
        </button>

        <p className="empty-note">
          {UNIQUE_WORD_COUNT} words · 11 counters · 6 venues · 48 stages
          <br />
          Add to Home Screen from Safari's share menu to play it like an app, offline.
        </p>
      </div>
    </div>
  )
}

/**
 * 厨房 — the kitchen is not venue number seven. It opens early, next to the
 * ramen stall, because the language in it is a different language: a chef
 * telling you to do something, not a customer asking for something. A learner
 * should meet both early rather than finding verbs after 48 stages of nouns.
 */
function KitchenCard({ profile, onGo }: { profile: Profile; onGo: (a: HomeAction) => void }) {
  const venue = VENUES_BY_ID.kitchen
  const unlocked = isVenueUnlocked(profile, 'kitchen')
  const vs = venueStars(profile, 'kitchen')
  return (
    <button
      className={`big-card kitchen ${unlocked ? '' : 'locked'}`}
      onClick={() => unlocked && onGo({ t: 'venue', venueId: 'kitchen' })}
    >
      <span className="corner">{unlocked ? venue.icon : '🔒'}</span>
      <div className="kicker">動詞で聞く · orders as verbs</div>
      <h2>
        {venue.ja}{' '}
        <span style={{ fontSize: 15 }}>
          {unlocked ? `★${vs}/${STAGES_PER_VENUE * 3}` : `★${venue.unlockStars} でオープン`}
        </span>
      </h2>
      <p>
        {unlocked
          ? '「長ねぎを二本持ってきて」— the boss shouts, you fetch. Same counters, completely different grammar: the verb lands at the end and you have to hear it.'
          : `Earn ${venue.unlockStars} stars anywhere and the kitchen opens. Learn to take an order from a chef, not a customer.`}
      </p>
    </button>
  )
}
