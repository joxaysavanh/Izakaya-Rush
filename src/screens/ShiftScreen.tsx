import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { haptic, playSfx, setSfxEnabled, unlockAudio } from '../audio/sfx'
import { speakJa, stopSpeech, unlockSpeech } from '../audio/speech'
import { Bubble } from '../components/JaText'
import { labelTier, type LabelTier } from '../game/board'
import { ShiftEngine } from '../game/engine'
import { generateShift } from '../game/orderGen'
import type { Seat, ShiftResult, StageConfig, VenueId } from '../game/types'
import { VENUES_BY_ID, stageConfig } from '../game/venues'
import { getItem } from '../game/vocab'
import { masteryOf, type Profile } from '../store/save'

export interface ShiftLaunch {
  venueId: VenueId
  stage: number
  seed: number
  challenge?: { code: string; score: number }
  daily?: { key: string; number: number }
  /** drill mode supplies its own config instead of a stage from the ladder */
  config?: StageConfig
  /** label shown instead of the stage number */
  label?: string
}

export function ShiftScreen({
  launch,
  profile,
  onDone,
  onQuit,
}: {
  launch: ShiftLaunch
  profile: Profile
  onDone: (result: ShiftResult) => void
  onQuit: () => void
}) {
  const venue = VENUES_BY_ID[launch.venueId]
  const settings = profile.settings

  const engine = useMemo(() => {
    const config = launch.config ?? stageConfig(launch.venueId, launch.stage)
    const shift = generateShift(config, launch.seed, (id) => masteryOf(profile, id))
    return new ShiftEngine(
      shift,
      {
        speak: (text, rate, archetypeId) =>
          speakJa(text, { rate: rate * settings.speechRate, archetypeId }),
        stopSpeech,
        sfx: (name) => playSfx(name),
        haptic: (kind) => settings.haptics && haptic(kind),
      },
      launch.challenge?.score,
    )
    // one engine per launch; profile/settings are read at construction on purpose
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [launch])

  /**
   * How much help each tile gives, decided once when the shift is built. Read
   * at render time it would be the same anyway — mastery only moves when a
   * shift is folded in — but pinning it here guarantees a tile can never
   * change its face under a thumb that is already moving towards it.
   */
  const tiers = useMemo(() => {
    const out: Record<string, LabelTier> = {}
    for (const id of engine.shift.board) out[id] = labelTier(id, masteryOf(profile, id))
    return out
    // snapshot per shift, exactly like the engine above
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine])

  useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot)

  const doneRef = useRef(false)
  const [showQuit, setShowQuit] = useState(false)

  useEffect(() => {
    setSfxEnabled(settings.sfx)
    unlockAudio()
    unlockSpeech()
    if (import.meta.env.DEV) (window as unknown as Record<string, unknown>).__shift = engine
    engine.start()
    return () => engine.stop()
  }, [engine, settings.sfx])

  // pause when the app goes to the background — nobody wants to lose a shift
  // because a message came in
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) engine.setPaused(true)
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [engine])

  useEffect(() => {
    if (engine.phase === 'finished' && !doneRef.current) {
      doneRef.current = true
      onDone(engine.result({ isDaily: !!launch.daily, dailyNumber: launch.daily?.number }))
    }
  })

  const cfg = engine.shift.config
  const target = cfg.targetRevenue
  const ghost = engine.challengeScore
  const barMax = Math.max(target, ghost ?? 0, engine.revenue) * 1.04 || 1

  const queue = engine.waitingAtDoor
  const secs = Math.ceil(engine.timeLeftMs / 1000)
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`
  const urgent = secs <= 10 && engine.phase === 'running'

  const feedbackIds =
    engine.lastFeedback && performance.now() - engine.lastFeedback.at < 700
      ? new Set(engine.lastFeedback.ids)
      : null

  const trayEntries = Object.entries(engine.tray).filter(([, n]) => n > 0)
  const board = engine.shift.board
  const tileCount = board.length

  return (
    <div
      className="shift"
      style={
        {
          '--v-bg1': venue.theme.bg1,
          '--v-bg2': venue.theme.bg2,
          '--v-accent': venue.theme.accent,
          '--glow': venue.theme.glow,
          '--accent': venue.theme.accent,
        } as React.CSSProperties
      }
    >
      {/* ------------------------------ HUD ------------------------------ */}
      <div className="hud">
        <div className="hud-row">
          <button className="icon-btn" onClick={() => setShowQuit(true)} aria-label="一時停止">
            ❚❚
          </button>
          <div>
            <div className="hud-money">¥{engine.revenue.toLocaleString()}</div>
            <div className="hud-target">目標 ¥{target.toLocaleString()}</div>
          </div>
          <div className="spacer" />
          {engine.combo >= 2 && (
            <div className={`combo ${engine.combo >= 5 ? 'big' : ''}`}>🔥 ×{engine.combo}</div>
          )}
          <div
            className={`hud-clock ${urgent ? 'urgent' : ''} ${engine.isOvertime ? 'overtime' : ''}`}
          >
            {engine.isOvertime ? 'ラスト' : clock}
          </div>
        </div>
        <div className="progress">
          <div
            className="progress-fill"
            style={{ width: `${Math.min(100, (engine.revenue / barMax) * 100)}%` }}
          />
          <div className="progress-target" style={{ left: `${(target / barMax) * 100}%` }} />
          {ghost !== null && (
            <div className="ghost-marker" style={{ left: `${(ghost / barMax) * 100}%` }}>
              👻
            </div>
          )}
        </div>
      </div>

      <div className="lantern-row">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={`lantern ${engine.combo > i ? 'on' : ''}`} />
        ))}
        {queue > 0 && (
          <span className={`door-queue ${queue >= 3 ? 'busy' : ''}`} aria-label={`${queue}人待ち`}>
            のれん {queue}人待ち
          </span>
        )}
      </div>

      {/* ----------------------------- floor ----------------------------- */}
      <div className={`floor seats-${engine.seats.length}`}>
        {engine.seats.map((seat) => (
          <SeatCard
            key={seat.index}
            seat={seat}
            elapsed={engine.elapsed}
            bubbleMode={cfg.bubbleMode}
            register={cfg.register}
            furigana={cfg.furigana === 'forced' ? true : settings.furigana}
            onServe={() => engine.serve(seat.index)}
            onReplay={() => engine.replay(seat.index)}
          />
        ))}
      </div>

      {/* --------------------------- tray + tiles ------------------------- */}
      <div className="controls">
        <div className="tray">
          {trayEntries.length === 0 ? (
            <span className="tray-empty">お盆 — tap items to pick them up</span>
          ) : (
            trayEntries.map(([id, n]) => {
              const item = getItem(id)
              return (
                <button
                  key={id}
                  className="tray-chip"
                  onClick={() => engine.removeFromTray(id)}
                  aria-label={`${item.ja} をもどす`}
                >
                  <span>{item.icon}</span>
                  <span className="x">×{n}</span>
                </button>
              )
            })
          )}
          {trayEntries.length > 0 && (
            <button className="tray-clear" onClick={() => engine.clearTray()} aria-label="全部もどす">
              ✕
            </button>
          )}
        </div>

        <div className={`tiles ${tileCount <= 6 ? 'cols-3' : ''}`}>
          {board.map((id) => {
            const item = getItem(id)
            const n = engine.tray[id] ?? 0
            const tier = tiers[id] ?? 'name'
            return (
              <button
                key={id}
                className={[
                  'tile',
                  item.kind === 'option' ? 'option' : '',
                  feedbackIds?.has(id) ? 'hint' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => engine.addToTray(id)}
                aria-label={`${item.ja} · ${item.en}`}
              >
                {n > 0 && <span className="count-badge">{n}</span>}
                {tier === 'reading' ? (
                  <span className="emoji reading">{item.kana}</span>
                ) : (
                  <>
                    <span className="emoji">{item.icon}</span>
                    {tier === 'name' && <span className="label">{item.ja}</span>}
                  </>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* ---------------------------- overlays --------------------------- */}
      {engine.phase === 'countdown' && (
        <div className="overlay">
          <div>
            <div className="countdown">{Math.max(1, Math.ceil(engine.countdownMs / 1000))}</div>
            <div className="muted tiny">
              {cfg.register === 'kitchen' ? '仕込み、始めるぞ！' : 'いらっしゃいませ！'}
            </div>
          </div>
        </div>
      )}

      {engine.overtaken && <div className="toast">追い越した！ you're ahead 🔥</div>}

      {(showQuit || engine.isPaused) && engine.phase !== 'finished' && (
        <div className="overlay">
          <div style={{ width: '100%', maxWidth: 320 }}>
            <h2 style={{ fontFamily: 'var(--font-round)', marginTop: 0 }}>一時停止</h2>
            <p className="muted tiny" style={{ marginBottom: 18 }}>
              {venue.ja} · {launch.label ?? `ステージ ${cfg.stage}`}
            </p>
            <button
              className="btn primary"
              onClick={() => {
                setShowQuit(false)
                engine.setPaused(false)
              }}
            >
              もどる · Resume
            </button>
            <div style={{ height: 10 }} />
            <button
              className="btn ghost"
              onClick={() => {
                engine.abort()
                onQuit()
              }}
            >
              やめる · Quit shift
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** What they say when you get it right, and when they give up on you. */
const CHATTER = {
  polite: { ok: 'ありがとう！', gone: 'もういい！' },
  kitchen: { ok: 'よし！', gone: '遅い！' },
} as const

function SeatCard({
  seat,
  elapsed,
  bubbleMode,
  register,
  furigana,
  onServe,
  onReplay,
}: {
  seat: Seat
  elapsed: number
  bubbleMode: 'always' | 'delayed' | 'none'
  register: StageConfig['register']
  furigana: boolean
  onServe: () => void
  onReplay: () => void
}) {
  if (!seat.customer) {
    return (
      <div className="seat empty">{register === 'kitchen' ? '手すき' : '空席'}</div>
    )
  }

  const c = seat.customer
  const pct = seat.patience * 100
  const tone = pct > 55 ? '' : pct > 25 ? 'mid' : 'low'
  const bubbleHidden = bubbleMode === 'none' || elapsed < seat.bubbleShownAt

  return (
    <div
      className={`seat ${seat.state} ${seat.flash !== 'none' ? seat.flash : ''}`}
      onClick={seat.state === 'waiting' ? onServe : undefined}
    >
      <div className="patience-track">
        <div className={`patience-fill ${tone}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="seat-head">
        <span className="seat-avatar">{c.archetype.icon}</span>
        <span className="seat-type">{c.archetype.ja}</span>
        <button
          className="replay-btn"
          onClick={(e) => {
            e.stopPropagation()
            onReplay()
          }}
          aria-label="もう一度聞く"
        >
          🔊
        </button>
      </div>
      {seat.state === 'served' ? (
        <div className="bubble">
          <span className="seg phrase">
            <span className="main">{CHATTER[register].ok}</span>
          </span>
        </div>
      ) : seat.state === 'left' ? (
        <div className="bubble">
          <span className="seg phrase">
            <span className="main">{CHATTER[register].gone}</span>
          </span>
        </div>
      ) : (
        <Bubble segments={c.segments} furigana={furigana} hidden={bubbleHidden} />
      )}
    </div>
  )
}
