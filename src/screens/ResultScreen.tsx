import { useMemo, useState } from 'react'
import { speakJa } from '../audio/speech'
import { Stars } from '../components/ui'
import { challengeLink, encodeChallenge } from '../game/code'
import { resultGrid, shareText } from '../game/daily'
import type { ShiftResult } from '../game/types'
import { STAGES_PER_VENUE, VENUES_BY_ID } from '../game/venues'
import { getItem } from '../game/vocab'
import { COUNTERS, countJa, countKana } from '../game/counters'
import type { Profile } from '../store/save'

const VERDICTS: Record<number, string> = {
  0: '大将に怒られた · the boss is not happy',
  1: 'なんとか · you survived',
  2: 'いい仕事 · nice work',
  3: '完璧！ · flawless shift',
}

export function ResultScreen({
  result,
  profile,
  challengeCode,
  onReplay,
  onNext,
  onHome,
}: {
  result: ShiftResult
  profile: Profile
  challengeCode?: string
  onReplay: () => void
  onNext: () => void
  onHome: () => void
}) {
  const venue = VENUES_BY_ID[result.venueId]
  const [copied, setCopied] = useState<'none' | 'code' | 'text'>('none')

  const myCode = useMemo(
    () =>
      encodeChallenge({
        venueId: result.venueId,
        stage: result.stage,
        seed: result.seed,
        score: result.revenue,
      }),
    [result],
  )
  const link = challengeLink(myCode)

  const weak = useMemo(() => {
    const tally = new Map<string, number>()
    // The count the order actually asked for is the memory hook — "you missed
    // 餃子 一皿" sticks, a generic 二皿 does not — so remember it alongside.
    const qty = new Map<string, number>()
    const note = (id: string, weight: number, lineQty?: number) => {
      tally.set(id, (tally.get(id) ?? 0) + weight)
      if (lineQty && !qty.has(id)) qty.set(id, lineQty)
    }
    for (const r of result.records) {
      for (const id of r.missedItemIds) {
        note(id, 2, r.order.find((l) => l.itemId === id)?.qty)
      }
      if (r.outcome === 'walkout') {
        for (const l of r.order) note(l.itemId, 1, l.qty)
      }
    }
    return [...tally.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([id, score]) => [id, score, qty.get(id) ?? 1] as const)
  }, [result])

  const counterPct =
    result.counterAttempts > 0
      ? Math.round((result.counterHits / result.counterAttempts) * 100)
      : 100

  const beatThem =
    result.challengeScore !== undefined ? result.revenue > result.challengeScore : null

  async function share() {
    const text = shareText(result, link)
    try {
      if (navigator.share) {
        await navigator.share({ text })
        return
      }
      await navigator.clipboard.writeText(text)
      setCopied('text')
    } catch {
      setCopied('none')
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(`${myCode}\n${link}`)
      setCopied('code')
    } catch {
      /* clipboard blocked — the code is on screen to read out */
    }
  }

  const hasNext = result.stage < STAGES_PER_VENUE && result.stars >= 1 && !result.isDaily

  return (
    <div className="screen fade-in">
      <div className="scroll">
        <div className="result-hero">
          <div className="big-stars">
            <Stars n={result.stars} />
          </div>
          <div className="money">¥{result.revenue.toLocaleString()}</div>
          <div className="verdict">{VERDICTS[result.stars]}</div>
          <div className="tiny muted" style={{ marginTop: 4 }}>
            {venue.icon} {venue.ja} · ステージ {result.stage} · 目標 ¥
            {result.target.toLocaleString()}
          </div>
        </div>

        {beatThem !== null && (
          <div className="card" style={{ marginBottom: 12 }}>
            <div className="vs-bar" style={{ marginBottom: 8 }}>
              <span>{profile.emoji} あなた</span>
              <span className="spacer" />
              <span className={beatThem ? 'win' : 'loss'}>
                {beatThem ? '勝ち WIN' : '負け LOSE'}
              </span>
            </div>
            <div className="vs-bar">
              <span className="tiny" style={{ width: 54 }}>
                YOU
              </span>
              <span className="track">
                <span
                  className="fill"
                  style={{
                    width: `${Math.min(100, (result.revenue / Math.max(result.revenue, result.challengeScore!)) * 100)}%`,
                    background: 'var(--good)',
                  }}
                />
              </span>
              <b className="tiny">¥{result.revenue.toLocaleString()}</b>
            </div>
            <div style={{ height: 6 }} />
            <div className="vs-bar">
              <span className="tiny" style={{ width: 54 }}>
                👻 THEM
              </span>
              <span className="track">
                <span
                  className="fill"
                  style={{
                    width: `${Math.min(100, (result.challengeScore! / Math.max(result.revenue, result.challengeScore!)) * 100)}%`,
                    background: 'var(--accent)',
                  }}
                />
              </span>
              <b className="tiny">¥{result.challengeScore!.toLocaleString()}</b>
            </div>
          </div>
        )}

        <div className="stat-row">
          <div className="stat">
            <div className="v">
              {result.served}/{result.total}
            </div>
            <div className="k">お客さん</div>
          </div>
          <div className="stat">
            <div className="v">🔥{result.bestCombo}</div>
            <div className="k">best combo</div>
          </div>
          <div className="stat">
            <div className="v">{counterPct}%</div>
            <div className="k">counters</div>
          </div>
        </div>

        <div className="section-label">成績 · The shift</div>
        <div className="card">
          <div className="grid-strip">{resultGrid(result) || '—'}</div>
          <div className="tiny muted" style={{ textAlign: 'center', marginTop: 8 }}>
            🟩 perfect · 🟨 late or corrected · 🟥 walked out
          </div>
          {result.passedBy > 0 && (
            <div className="tiny faint" style={{ textAlign: 'center', marginTop: 6 }}>
              のれんの外で諦めた人 {result.passedBy} · {result.passedBy} more saw the queue and
              walked on. Serve faster and they are yours.
            </div>
          )}
        </div>

        {weak.length > 0 && (
          <>
            <div className="section-label">反省会 · Review these</div>
            {weak.map(([id, , n]) => {
              const item = getItem(id)
              const c = COUNTERS[item.counter]
              return (
                <button
                  key={id}
                  className="review-row"
                  style={{ width: '100%', textAlign: 'left' }}
                  onClick={() => speakJa(`${item.kana}、${countKana(n, item.counter)}`, { rate: 0.85 })}
                >
                  <span className="r-emoji">{item.icon}</span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <div className="r-ja">{item.ja}</div>
                    {item.kana !== item.ja && <div className="r-kana">{item.kana}</div>}
                    <div className="r-en">
                      {item.en} · {countJa(n, item.counter)}（{countKana(n, item.counter)}）
                    </div>
                  </span>
                  <span className="wcounter">
                    <b>{c.label}</b>
                  </span>
                </button>
              )
            })}
          </>
        )}

        <div className="section-label">送る · Send it on</div>
        <div className="card">
          <div className="tiny muted" style={{ marginBottom: 9, lineHeight: 1.5 }}>
            This code is this exact shift. They get the same customers and the same orders, and
            chase your ¥{result.revenue.toLocaleString()}.
          </div>
          <div className="code-box">{myCode}</div>
          <div style={{ height: 9 }} />
          <div className="row">
            <button className="btn sm" onClick={copyCode}>
              {copied === 'code' ? '✓ コピーした' : '📋 コードをコピー'}
            </button>
            <button className="btn sm primary" onClick={share}>
              {copied === 'text' ? '✓ コピーした' : '📤 シェア'}
            </button>
          </div>
        </div>

        {challengeCode && (
          <p className="tiny muted" style={{ textAlign: 'center', marginTop: 10 }}>
            Played from code <b>{challengeCode}</b>
          </p>
        )}
      </div>

      <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: 9 }}>
        {hasNext && (
          <button className="btn primary" onClick={onNext}>
            次のステージ · Next stage →
          </button>
        )}
        <div className="row">
          <button className="btn" onClick={onReplay}>
            もう一回
          </button>
          <button className="btn ghost" onClick={onHome}>
            店を出る
          </button>
        </div>
      </div>
    </div>
  )
}
