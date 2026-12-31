import type { ReactNode } from 'react'

export function TopBar({
  title,
  sub,
  onBack,
  right,
}: {
  title: string
  sub?: string
  onBack?: () => void
  right?: ReactNode
}) {
  return (
    <div className="topbar">
      {onBack && (
        <button className="icon-btn" onClick={onBack} aria-label="戻る">
          ←
        </button>
      )}
      <h1>
        {title}
        {sub && (
          <>
            {' '}
            <span className="sub">{sub}</span>
          </>
        )}
      </h1>
      {right}
    </div>
  )
}

export function Stars({ n, of = 3, className = '' }: { n: number; of?: number; className?: string }) {
  return (
    <span className={`stars ${className}`}>
      {Array.from({ length: of }, (_, i) => (
        <span key={i} className={i < n ? '' : 'off'}>
          ★
        </span>
      ))}
    </span>
  )
}

export function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      className={`toggle ${on ? 'on' : ''}`}
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
    />
  )
}

export function MasteryDots({ value }: { value: number }) {
  const filled = Math.round(Math.max(0, Math.min(5, value)))
  return (
    <span className="mastery-dots" title={`mastery ${value.toFixed(1)} / 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <i key={i} className={i < filled ? 'on' : ''} />
      ))}
    </span>
  )
}

export function SettingRow({
  title,
  desc,
  children,
}: {
  title: string
  desc?: string
  children?: ReactNode
}) {
  return (
    <div className="setting-row">
      <div className="label">
        <div className="t">{title}</div>
        {desc && <div className="d">{desc}</div>}
      </div>
      {children}
    </div>
  )
}
