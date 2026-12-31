import { useState } from 'react'
import { playSfx, setSfxEnabled } from '../audio/sfx'
import { hasJapaneseVoice, japaneseVoiceNames, speakJa, unlockSpeech } from '../audio/speech'
import { SettingRow, Toggle, TopBar } from '../components/ui'
import { UNIQUE_WORD_COUNT } from '../game/vocab'
import { updateSettings, type Profile } from '../store/save'

export function SettingsScreen({
  profile,
  onBack,
  onProfiles,
}: {
  profile: Profile
  onBack: () => void
  onProfiles: () => void
}) {
  const s = profile.settings
  const [voiceNote, setVoiceNote] = useState<string>('')

  function set(patch: Partial<typeof s>) {
    updateSettings(profile.id, patch)
  }

  function testVoice() {
    unlockSpeech()
    if (!hasJapaneseVoice()) {
      setVoiceNote(
        'No Japanese voice found on this device. The game still works from the bubbles — on iPhone add one in Settings › Accessibility › Spoken Content › Voices › Japanese.',
      )
      return
    }
    setVoiceNote(`✓ ${japaneseVoiceNames().join(', ')}`)
    speakJa('なまビール、にはいと、えだまめ、ひとさら、おねがいします', { rate: s.speechRate })
  }

  return (
    <div className="screen fade-in">
      <TopBar title="設定" sub="Settings" onBack={onBack} />
      <div className="scroll">
        <div className="section-label">表示 · Display</div>
        <SettingRow
          title="ふりがな"
          desc="Show the kana reading above the order. Turn it off once kanji stops scaring you — stages 1–2 force it on regardless."
        >
          <Toggle on={s.furigana} onChange={(v) => set({ furigana: v })} />
        </SettingRow>
        <SettingRow title="ローマ字" desc="Romaji in the glossary and review screens.">
          <Toggle on={s.romaji} onChange={(v) => set({ romaji: v })} />
        </SettingRow>

        <div className="section-label">音 · Audio</div>
        <SettingRow title="効果音" desc="Taps, chimes and the angry buzz.">
          <Toggle
            on={s.sfx}
            onChange={(v) => {
              set({ sfx: v })
              setSfxEnabled(v)
              if (v) playSfx('good')
            }}
          />
        </SettingRow>
        <SettingRow title="バイブ" desc="Haptic feedback where the device supports it.">
          <Toggle on={s.haptics} onChange={(v) => set({ haptics: v })} />
        </SettingRow>

        <div className="card" style={{ marginBottom: 8 }}>
          <div className="t" style={{ fontWeight: 700, fontSize: 14.5 }}>
            話す速さ · Speech speed
          </div>
          <div className="d tiny muted" style={{ marginBottom: 10 }}>
            {s.speechRate.toFixed(2)}× — slow it down while you're learning, push past 1.0 once you
            want real-world pace.
          </div>
          <input
            type="range"
            min={0.6}
            max={1.4}
            step={0.05}
            value={s.speechRate}
            onChange={(e) => set({ speechRate: Number(e.target.value) })}
          />
          <div style={{ height: 10 }} />
          <button className="btn sm" onClick={testVoice}>
            🔊 声をテスト · Test the voice
          </button>
          {voiceNote && (
            <div className="tiny muted" style={{ marginTop: 9, lineHeight: 1.5 }}>
              {voiceNote}
            </div>
          )}
        </div>

        <div className="section-label">プレイヤー · Player</div>
        <button className="btn" onClick={onProfiles}>
          {profile.emoji} {profile.name} — 切り替え / 追加
        </button>

        <p className="empty-note">
          居酒屋ラッシュ v1.0 · {UNIQUE_WORD_COUNT} words
          <br />
          Everything is stored on this device only. No account, no server, no tracking.
        </p>
      </div>
    </div>
  )
}
