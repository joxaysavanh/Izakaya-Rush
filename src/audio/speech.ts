/**
 * Japanese text-to-speech via the Web Speech API.
 *
 * Free, on-device, no assets to download: iOS ships Kyoko, Android ships a
 * Google ja-JP voice, macOS has Kyoko/Otoya. We feed the synthesiser the *kana*
 * reading rather than the kanji, so counter readings are always right
 * (二杯 → にはい, never にばい) regardless of how good the voice's parser is.
 */

type VoicePref = { names: string[]; pitch: number }

/** Give archetypes distinct voices where the device has more than one. */
const ARCHETYPE_VOICE: Record<string, VoicePref> = {
  salaryman: { names: ['Otoya', 'Hattori', 'Ichiro'], pitch: 0.9 },
  kaishain: { names: ['Otoya', 'Hattori', 'Ichiro'], pitch: 0.95 },
  obaachan: { names: ['Kyoko', 'O-ren', 'Google 日本語'], pitch: 0.82 },
  kodomo: { names: ['Kyoko', 'O-ren', 'Google 日本語'], pitch: 1.45 },
  joshikai: { names: ['Kyoko', 'O-ren', 'Google 日本語'], pitch: 1.2 },
  gakusei: { names: ['Otoya', 'Kyoko'], pitch: 1.1 },
  kankoukyaku: { names: ['Kyoko', 'Google 日本語'], pitch: 1.0 },
  jouren: { names: ['Otoya', 'Hattori', 'Kyoko'], pitch: 0.88 },
}

let voices: SpeechSynthesisVoice[] = []
let unlocked = false

function refreshVoices() {
  if (typeof speechSynthesis === 'undefined') return
  voices = speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith('ja'))
}

export function initSpeech() {
  if (typeof speechSynthesis === 'undefined') return
  refreshVoices()
  speechSynthesis.addEventListener('voiceschanged', refreshVoices)
}

export function hasJapaneseVoice(): boolean {
  if (voices.length === 0) refreshVoices()
  return voices.length > 0
}

export function japaneseVoiceNames(): string[] {
  if (voices.length === 0) refreshVoices()
  return voices.map((v) => v.name)
}

/**
 * iOS will not speak until speechSynthesis has been poked inside a real user
 * gesture. Call this from the first tap.
 */
export function unlockSpeech() {
  if (unlocked || typeof speechSynthesis === 'undefined') return
  try {
    const u = new SpeechSynthesisUtterance(' ')
    u.volume = 0
    u.lang = 'ja-JP'
    speechSynthesis.speak(u)
    unlocked = true
    refreshVoices()
  } catch {
    /* no speech support — the bubble still carries the order */
  }
}

export function isSpeechUnlocked() {
  return unlocked
}

function pickVoice(archetypeId?: string): SpeechSynthesisVoice | null {
  if (voices.length === 0) refreshVoices()
  if (voices.length === 0) return null
  const pref = archetypeId ? ARCHETYPE_VOICE[archetypeId] : undefined
  if (pref) {
    for (const name of pref.names) {
      const hit = voices.find((v) => v.name.includes(name))
      if (hit) return hit
    }
  }
  return voices[0]
}

export interface SpeakOptions {
  rate?: number
  archetypeId?: string
  onEnd?: () => void
}

export function speakJa(text: string, opts: SpeakOptions = {}) {
  if (typeof speechSynthesis === 'undefined' || !text) {
    opts.onEnd?.()
    return
  }
  try {
    speechSynthesis.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ja-JP'
    const voice = pickVoice(opts.archetypeId)
    if (voice) u.voice = voice
    u.rate = Math.max(0.5, Math.min(1.8, 0.95 * (opts.rate ?? 1)))
    u.pitch = opts.archetypeId ? (ARCHETYPE_VOICE[opts.archetypeId]?.pitch ?? 1) : 1
    if (opts.onEnd) u.onend = () => opts.onEnd?.()
    // Safari occasionally drops an utterance queued in the same tick as cancel()
    setTimeout(() => speechSynthesis.speak(u), 0)
  } catch {
    opts.onEnd?.()
  }
}

export function stopSpeech() {
  try {
    speechSynthesis?.cancel()
  } catch {
    /* ignore */
  }
}
