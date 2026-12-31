import { useEffect, useState } from 'react'
import { unlockAudio } from './audio/sfx'
import { initSpeech, unlockSpeech } from './audio/speech'
import { Stars } from './components/ui'
import { challengeFromUrl, challengeLink, clearChallengeFromUrl, encodeChallenge } from './game/code'
import { dailySpec, msUntilNextDaily } from './game/daily'
import { drillConfig } from './game/drill'
import { randomSeed } from './game/rng'
import type { ShiftResult, VenueId } from './game/types'
import { VENUES_BY_ID } from './game/venues'
import { GlossaryScreen } from './screens/GlossaryScreen'
import { HomeScreen, type HomeAction } from './screens/HomeScreen'
import { LearnScreen } from './screens/LearnScreen'
import { PhraseScreen } from './screens/PhraseScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { ResultScreen } from './screens/ResultScreen'
import { RivalScreen } from './screens/RivalScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { StudyScreen } from './screens/StudyScreen'
import { ShiftScreen, type ShiftLaunch } from './screens/ShiftScreen'
import { StageScreen } from './screens/StageScreen'
import {
  addChallenge,
  recordChallengeResult,
  recordDaily,
  recordResult,
  useActiveProfile,
  useSave,
} from './store/save'
import './styles/base.css'
import './styles/screens.css'
import './styles/shift.css'

type Route =
  | { s: 'profiles' }
  | { s: 'home' }
  | { s: 'stages'; venueId: VenueId }
  | { s: 'learn'; launch: ShiftLaunch }
  | { s: 'shift'; launch: ShiftLaunch }
  | { s: 'result'; result: ShiftResult; launch: ShiftLaunch }
  | { s: 'dailyDone' }
  | { s: 'glossary' }
  | { s: 'study' }
  | { s: 'phrases' }
  | { s: 'settings' }
  | { s: 'rival' }

export default function App() {
  const save = useSave()
  const profile = useActiveProfile()
  const [route, setRoute] = useState<Route>({ s: 'home' })
  const [pendingCode, setPendingCode] = useState<string | null>(null)

  useEffect(() => {
    initSpeech()
    const unlock = () => {
      unlockAudio()
      unlockSpeech()
    }
    window.addEventListener('pointerdown', unlock, { once: true })
    return () => window.removeEventListener('pointerdown', unlock)
  }, [])

  /* a challenge arriving as ?c=... from a chat message */
  useEffect(() => {
    const c = challengeFromUrl()
    if (!c) return
    const code = encodeChallenge(c)
    clearChallengeFromUrl()
    setPendingCode(code)
  }, [])

  // Open the challenge in the same pass that records it. Saving it first and
  // waiting for the effect to run again does not work: the store mutates
  // profiles in place, so `profile` keeps its identity, the deps never change,
  // and a first-time link would save the challenge and then drop you on the
  // home screen — which is exactly what a friend tapping your link gets.
  useEffect(() => {
    if (!profile || !pendingCode) return
    setPendingCode(null)

    const known = profile.challenges.find((x) => x.code === pendingCode)
    const parsed = known ? null : challengeFromUrl(`?c=${pendingCode}`)
    if (parsed) {
      addChallenge(profile.id, {
        code: pendingCode,
        venueId: parsed.venueId,
        stage: parsed.stage,
        seed: parsed.seed,
        theirScore: parsed.score,
        from: 'them',
        at: Date.now(),
      })
    }

    const c = known ?? parsed
    if (!c) return // not a code we can read; leave the player on the home screen

    setRoute({
      s: 'learn',
      launch: {
        venueId: c.venueId,
        stage: c.stage,
        seed: c.seed,
        challenge: {
          code: pendingCode,
          score: known ? known.theirScore : parsed!.score,
        },
      },
    })
  }, [profile, pendingCode])

  if (!profile || save.profiles.length === 0 || route.s === 'profiles') {
    return (
      <div className="app">
        <ProfileScreen onDone={() => setRoute({ s: 'home' })} />
      </div>
    )
  }

  function go(a: HomeAction) {
    if (!profile) return
    switch (a.t) {
      case 'venue':
        setRoute({ s: 'stages', venueId: a.venueId })
        break
      case 'daily': {
        const spec = dailySpec()
        if (profile.daily[spec.key]) {
          setRoute({ s: 'dailyDone' })
        } else {
          setRoute({
            s: 'learn',
            launch: {
              venueId: spec.venueId,
              stage: spec.stage,
              seed: spec.seed,
              daily: { key: spec.key, number: spec.number },
            },
          })
        }
        break
      }
      case 'challenge': {
        const c = profile.challenges.find((x) => x.code === a.code)
        if (!c) return
        setRoute({
          s: 'learn',
          launch: {
            venueId: c.venueId,
            stage: c.stage,
            seed: c.seed,
            challenge: { code: c.code, score: c.theirScore },
          },
        })
        break
      }
      case 'drill': {
        const cfg = drillConfig(profile)
        if (!cfg) {
          alert('まずは一回シフトに入ってください。\nPlay a shift or two first — the drill is built from the words you actually get wrong.')
          return
        }
        setRoute({
          s: 'shift',
          launch: {
            venueId: cfg.venueId,
            stage: 1,
            seed: randomSeed(),
            config: cfg,
            label: '弱点ドリル',
          },
        })
        break
      }
      case 'glossary':
        setRoute({ s: 'glossary' })
        break
      case 'study':
        setRoute({ s: 'study' })
        break
      case 'phrases':
        setRoute({ s: 'phrases' })
        break
      case 'settings':
        setRoute({ s: 'settings' })
        break
      case 'rival':
        setRoute({ s: 'rival' })
        break
      case 'profiles':
        setRoute({ s: 'profiles' })
        break
    }
  }

  function finishShift(result: ShiftResult, launch: ShiftLaunch) {
    if (!profile) return
    // drill mode has no target and should not award stars
    if (!launch.config) recordResult(profile.id, result)
    if (launch.daily) {
      recordDaily(profile.id, {
        key: launch.daily.key,
        number: launch.daily.number,
        revenue: result.revenue,
        stars: result.stars,
        grid: result.records
          .map((r) => (r.outcome === 'perfect' ? '🟩' : r.outcome === 'walkout' ? '🟥' : '🟨'))
          .join(''),
      })
    }
    if (launch.challenge) {
      recordChallengeResult(profile.id, launch.challenge.code, result.revenue)
    }
    setRoute({ s: 'result', result, launch })
  }

  return (
    <div className="app">
      {route.s === 'home' && <HomeScreen profile={profile} onGo={go} />}

      {route.s === 'stages' && (
        <StageScreen
          venueId={route.venueId}
          profile={profile}
          onBack={() => setRoute({ s: 'home' })}
          onPlay={(stage) =>
            setRoute({
              s: 'learn',
              launch: { venueId: route.venueId, stage, seed: randomSeed() },
            })
          }
        />
      )}

      {route.s === 'learn' && (
        <LearnScreen
          venueId={route.launch.venueId}
          stage={route.launch.stage}
          profile={profile}
          onBack={() => setRoute({ s: 'home' })}
          onStart={() => setRoute({ s: 'shift', launch: route.launch })}
        />
      )}

      {route.s === 'shift' && (
        <ShiftScreen
          key={`${route.launch.venueId}-${route.launch.stage}-${route.launch.seed}`}
          launch={route.launch}
          profile={profile}
          onDone={(result) => finishShift(result, route.launch)}
          onQuit={() => setRoute({ s: 'home' })}
        />
      )}

      {route.s === 'result' && (
        <ResultScreen
          result={route.result}
          profile={profile}
          challengeCode={route.launch.challenge?.code}
          onReplay={() =>
            setRoute({
              s: 'shift',
              launch: { ...route.launch, seed: route.launch.challenge ? route.launch.seed : randomSeed() },
            })
          }
          onNext={() =>
            setRoute({
              s: 'learn',
              launch: {
                venueId: route.result.venueId,
                stage: route.result.stage + 1,
                seed: randomSeed(),
              },
            })
          }
          onHome={() => setRoute({ s: 'home' })}
        />
      )}

      {route.s === 'dailyDone' && <DailyDone onBack={() => setRoute({ s: 'home' })} />}

      {route.s === 'glossary' && (
        <GlossaryScreen profile={profile} onBack={() => setRoute({ s: 'home' })} />
      )}

      {route.s === 'study' && (
        <StudyScreen profile={profile} onBack={() => setRoute({ s: 'home' })} />
      )}

      {route.s === 'phrases' && (
        <PhraseScreen profile={profile} onBack={() => setRoute({ s: 'home' })} />
      )}

      {route.s === 'settings' && (
        <SettingsScreen
          profile={profile}
          onBack={() => setRoute({ s: 'home' })}
          onProfiles={() => setRoute({ s: 'profiles' })}
        />
      )}

      {route.s === 'rival' && (
        <RivalScreen
          profile={profile}
          onBack={() => setRoute({ s: 'home' })}
          onPlay={(code) => go({ t: 'challenge', code })}
        />
      )}
    </div>
  )
}

function DailyDone({ onBack }: { onBack: () => void }) {
  const profile = useActiveProfile()
  const spec = dailySpec()
  const rec = profile?.daily[spec.key]
  const venue = VENUES_BY_ID[spec.venueId]
  const [copied, setCopied] = useState(false)
  if (!rec) return null

  const ms = msUntilNextDaily()
  const h = Math.floor(ms / 3600000)
  const m = Math.floor((ms % 3600000) / 60000)

  const text = [
    `居酒屋ラッシュ #${rec.number}  ${'★'.repeat(rec.stars)}${'☆'.repeat(3 - rec.stars)}`,
    `¥${rec.revenue.toLocaleString()}`,
    '',
    rec.grid,
    '',
    challengeLink(
      encodeChallenge({
        venueId: spec.venueId,
        stage: spec.stage,
        seed: spec.seed,
        score: rec.revenue,
      }),
    ),
  ].join('\n')

  async function share() {
    try {
      if (navigator.share) await navigator.share({ text })
      else {
        await navigator.clipboard.writeText(text)
        setCopied(true)
      }
    } catch {
      /* dismissed */
    }
  }

  return (
    <div className="screen fade-in">
      <div className="scroll">
        <div className="result-hero">
          <div className="tiny muted">今日のシフト #{rec.number}</div>
          <div className="big-stars">
            <Stars n={rec.stars} />
          </div>
          <div className="money">¥{rec.revenue.toLocaleString()}</div>
          <div className="verdict">
            {venue.icon} {venue.ja} · ステージ {spec.stage}
          </div>
        </div>
        <div className="card">
          <div className="grid-strip">{rec.grid}</div>
        </div>
        <p className="empty-note">
          One shift a day — the next one opens in {h}h {m}m.
          <br />
          Come back then, or go play a venue.
        </p>
      </div>
      <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 9 }}>
        <button className="btn primary" onClick={share}>
          {copied ? '✓ コピーした' : '📤 結果をシェア'}
        </button>
        <button className="btn ghost" onClick={onBack}>
          もどる
        </button>
      </div>
    </div>
  )
}
