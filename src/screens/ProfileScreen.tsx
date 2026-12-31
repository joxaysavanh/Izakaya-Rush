import { useState } from 'react'
import {
  PROFILE_EMOJI,
  createProfile,
  deleteProfile,
  setActiveProfile,
  totalStars,
  useSave,
} from '../store/save'
import { TopBar } from '../components/ui'

export function ProfileScreen({ onDone }: { onDone: () => void }) {
  const save = useSave()
  const [name, setName] = useState('')
  const [emoji, setEmoji] = useState(PROFILE_EMOJI[0])
  const [adding, setAdding] = useState(save.profiles.length === 0)

  const canAdd = save.profiles.length < 6

  return (
    <div className="screen fade-in">
      <TopBar
        title="プレイヤー"
        sub="Who's on shift?"
        onBack={save.profiles.length > 0 ? onDone : undefined}
      />
      <div className="scroll">
        {save.profiles.length > 0 && (
          <>
            <div className="section-label">Profiles</div>
            {save.profiles.map((p) => (
              <div key={p.id} style={{ display: 'flex', gap: 8, marginBottom: 9 }}>
                <button
                  className={`profile-row ${p.id === save.activeId ? 'on' : ''}`}
                  onClick={() => {
                    setActiveProfile(p.id)
                    onDone()
                  }}
                >
                  <span className="big-emoji">{p.emoji}</span>
                  <span style={{ flex: 1 }}>
                    <span className="nm">{p.name}</span>
                    <div className="tiny muted">
                      ★{totalStars(p)} · ¥{p.totalRevenue.toLocaleString()} ·{' '}
                      {p.shiftsPlayed} shifts
                    </div>
                  </span>
                  {p.id === save.activeId && <span className="pill">今</span>}
                </button>
                <button
                  className="icon-btn"
                  onClick={() => {
                    if (confirm(`${p.name} のデータを消しますか？ This cannot be undone.`)) {
                      deleteProfile(p.id)
                    }
                  }}
                  aria-label="削除"
                >
                  🗑
                </button>
              </div>
            ))}
          </>
        )}

        {adding ? (
          <>
            <div className="section-label">New player</div>
            <input
              className="text-input"
              placeholder="なまえ / name"
              value={name}
              maxLength={12}
              onChange={(e) => setName(e.target.value)}
            />
            <div style={{ height: 10 }} />
            <div className="profile-grid">
              {PROFILE_EMOJI.map((e) => (
                <button
                  key={e}
                  className={`emoji-pick ${e === emoji ? 'on' : ''}`}
                  onClick={() => setEmoji(e)}
                >
                  {e}
                </button>
              ))}
            </div>
            <div style={{ height: 14 }} />
            <button
              className="btn primary"
              onClick={() => {
                createProfile(name, emoji)
                setName('')
                setAdding(false)
                onDone()
              }}
            >
              はじめる · Start
            </button>
            {save.profiles.length > 0 && (
              <>
                <div style={{ height: 8 }} />
                <button className="btn ghost" onClick={() => setAdding(false)}>
                  キャンセル
                </button>
              </>
            )}
          </>
        ) : (
          canAdd && (
            <>
              <div style={{ height: 8 }} />
              <button className="btn" onClick={() => setAdding(true)}>
                ＋ プレイヤーを追加 · Add player
              </button>
              <p className="empty-note">
                Two profiles on one phone, or one each on separate phones — progress, mastery
                scores and the head-to-head record are kept per player.
              </p>
            </>
          )
        )}
      </div>
    </div>
  )
}
