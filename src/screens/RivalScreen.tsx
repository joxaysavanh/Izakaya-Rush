import { TopBar } from '../components/ui'
import { VENUES_BY_ID } from '../game/venues'
import { rivalry, type Profile } from '../store/save'

export function RivalScreen({
  profile,
  onBack,
  onPlay,
}: {
  profile: Profile
  onBack: () => void
  onPlay: (code: string) => void
}) {
  const rec = rivalry(profile)
  const played = profile.challenges.filter((c) => c.myScore != null)
  const pending = profile.challenges.filter((c) => c.myScore == null && c.from === 'them')

  return (
    <div className="screen fade-in">
      <TopBar title="対戦成績" sub="Head to head" onBack={onBack} />
      <div className="scroll">
        <div className="rival-head">
          <div>
            <div className="score win">{rec.wins}</div>
            <div className="who">{profile.emoji} you</div>
          </div>
          <div className="vs">VS</div>
          <div>
            <div className="score loss">{rec.losses}</div>
            <div className="who">👻 them</div>
          </div>
        </div>

        {pending.length > 0 && (
          <>
            <div className="section-label">未挑戦 · Waiting for you</div>
            {pending.map((c) => {
              const v = VENUES_BY_ID[c.venueId]
              return (
                <button
                  key={c.code}
                  className="challenge-row"
                  style={{ width: '100%', textAlign: 'left' }}
                  onClick={() => onPlay(c.code)}
                >
                  <span style={{ fontSize: 20 }}>{v.icon}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700 }}>
                      {v.ja} {c.stage}
                    </div>
                    <div className="tiny muted">beat ¥{c.theirScore.toLocaleString()}</div>
                  </span>
                  <span className="res">▶</span>
                </button>
              )
            })}
          </>
        )}

        <div className="section-label">履歴 · History</div>
        {played.length === 0 ? (
          <p className="empty-note">
            No matches yet.
            <br />
            Finish any shift, copy the code, and send it to a friend. Whoever earns more on the same
            shift wins — the game keeps score here.
          </p>
        ) : (
          played.map((c) => {
            const v = VENUES_BY_ID[c.venueId]
            const win = (c.myScore ?? 0) > c.theirScore
            const draw = (c.myScore ?? 0) === c.theirScore
            return (
              <div key={c.code} className="challenge-row">
                <span style={{ fontSize: 20 }}>{v.icon}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 700 }}>
                    {v.ja} {c.stage}
                  </div>
                  <div className="tiny muted">
                    ¥{(c.myScore ?? 0).toLocaleString()} vs ¥{c.theirScore.toLocaleString()}
                  </div>
                </span>
                <span className={`res ${win ? 'win' : draw ? '' : 'loss'}`}>
                  {draw ? '引分' : win ? 'WIN' : 'LOSE'}
                </span>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
