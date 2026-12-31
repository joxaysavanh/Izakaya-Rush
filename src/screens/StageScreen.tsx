import { COUNTERS } from '../game/counters'
import type { VenueId } from '../game/types'
import { STAGES_PER_VENUE, VENUES_BY_ID, stageConfig } from '../game/venues'
import { Stars, TopBar } from '../components/ui'
import { isStageUnlocked, stageKey, type Profile } from '../store/save'

export function StageScreen({
  venueId,
  profile,
  onBack,
  onPlay,
}: {
  venueId: VenueId
  profile: Profile
  onBack: () => void
  onPlay: (stage: number) => void
}) {
  const venue = VENUES_BY_ID[venueId]

  return (
    <div className="screen fade-in">
      <TopBar title={`${venue.icon} ${venue.ja}`} sub={venue.en} onBack={onBack} />
      <div className="scroll">
        <div className="card" style={{ marginBottom: 14 }}>
          <div className="tiny muted" style={{ lineHeight: 1.55 }}>
            {venue.blurb}
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
            {venue.counters.map((c) => (
              <span key={c} className="pill">
                {COUNTERS[c].label}
                <span className="muted" style={{ fontWeight: 400 }}>
                  {COUNTERS[c].labelKana}
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="stage-grid">
          {Array.from({ length: STAGES_PER_VENUE }, (_, i) => i + 1).map((stage) => {
            const unlocked = isStageUnlocked(profile, venueId, stage)
            const cfg = stageConfig(venueId, stage)
            const got = profile.stars[stageKey(venueId, stage)] ?? 0
            const best = profile.best[stageKey(venueId, stage)] ?? 0
            return (
              <button
                key={stage}
                className={`stage-card ${unlocked ? '' : 'locked'}`}
                onClick={() => unlocked && onPlay(stage)}
              >
                <div className="n">
                  {unlocked ? `ステージ ${stage}` : `🔒 ${stage}`}
                  {cfg.bubbleMode === 'none' && <> <span className="badge-listen">聞き取り</span></>}
                </div>
                <div className="tag">
                  {cfg.tileIds.length} items · 〜{cfg.maxQty}
                  {cfg.maxLines > 1 ? ` · ${cfg.maxLines} orders` : ''}
                  <br />
                  {Math.round(cfg.patienceMs / 1000)}s patience · 目標 ¥
                  {cfg.targetRevenue.toLocaleString()}
                </div>
                <div className="stars">
                  <Stars n={got} />
                  {best > 0 && (
                    <span className="muted tiny" style={{ marginLeft: 6 }}>
                      ¥{best.toLocaleString()}
                    </span>
                  )}
                </div>
              </button>
            )
          })}
        </div>

        <p className="empty-note">
          Clear a stage with at least one star to open the next one. Stage {STAGES_PER_VENUE} hides
          the speech bubble completely — audio only.
        </p>
      </div>
    </div>
  )
}
