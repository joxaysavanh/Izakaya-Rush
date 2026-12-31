import { useEffect, useState } from 'react'
import { speakJa, unlockSpeech } from '../audio/speech'
import { unlockAudio } from '../audio/sfx'
import { PatternStrip } from '../components/PatternStrip'
import { TopBar } from '../components/ui'
import { laoReading } from '../game/laoKana'
import { PHRASE_SECTIONS, type Phrase, type PhraseSection } from '../game/phrases'

/**
 * ຮຽນປະໂຫຍກ · Phrases.
 *
 * The other half of the study section. ຮຽນຄຳສັບ teaches the 162 things you can
 * put on a tray; this teaches the sentence they arrive inside, and the handful
 * of words the shift shouts at you that have never been translated anywhere.
 *
 * Nothing is timed, nothing is scored, and nothing here is locked — the same
 * rules as the word section, for the same reason.
 */
export function PhraseScreen({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<PhraseSection['id']>('order')

  useEffect(() => {
    unlockAudio()
    unlockSpeech()
  }, [])

  const section = PHRASE_SECTIONS.find((s) => s.id === tab) ?? PHRASE_SECTIONS[0]

  return (
    <div className="screen fade-in">
      <TopBar title="ຮຽນປະໂຫຍກ" sub="Phrases · 言い方を覚える" onBack={onBack} />

      <div className="tab-row">
        {PHRASE_SECTIONS.map((s) => (
          <button
            key={s.id}
            className={`tab ${tab === s.id ? 'on' : ''}`}
            onClick={() => setTab(s.id)}
          >
            {s.tab}
          </button>
        ))}
      </div>

      <div className="scroll">
        <div className="section-label lo">
          {section.loTitle} · {section.sub}
        </div>

        {section.pattern && <PatternStrip pattern={section.pattern} />}

        {section.groups.map((group) => (
          <div key={group.id} className="pgroup">
            <div className="pgroup-head">
              <div className="pg-ja">{group.title}</div>
              <div className="pg-lo lo">{group.loTitle}</div>
              <div className="pg-en">{group.enTitle}</div>
            </div>
            <div className="pg-blurb lo">{group.lo}</div>
            {group.phrases.map((p) => (
              <PhraseRow key={p.id} phrase={p} />
            ))}
          </div>
        ))}

        <div className="card tiny muted lo" style={{ lineHeight: 1.7 }}>
          ທຸກປະໂຫຍກໃນນີ້ແມ່ນປະໂຫຍກທີ່ເກມເວົ້າແທ້ໆ — ບໍ່ມີອັນໃດທີ່ເພີ່ມມາລອຍໆ.
          <br />
          Every phrase here is one the game actually says. Nothing is invented for the lesson.
        </div>
      </div>
    </div>
  )
}

function PhraseRow({ phrase }: { phrase: Phrase }) {
  return (
    <button className="word-card" onClick={() => speakJa(phrase.kana, { rate: 0.8 })}>
      <span className="wemoji">🔊</span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <div className="wja">{phrase.ja}</div>
        {phrase.kana !== phrase.ja && <div className="wkana">{phrase.kana}</div>}
        <div className="lokana">{laoReading(phrase.kana)}</div>
        <div className="wlo">{phrase.lo}</div>
        <div className="wen">
          {phrase.en} · {phrase.romaji}
        </div>
        {phrase.note && <div className="pnote">{phrase.note}</div>}
      </span>
    </button>
  )
}
