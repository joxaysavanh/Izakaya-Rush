/**
 * All sound effects are synthesised at runtime with WebAudio oscillators, so
 * the game ships zero audio files and works offline from the first load.
 */

export type SfxName =
  | 'tap'
  | 'undo'
  | 'good'
  | 'bad'
  | 'arrive'
  | 'walkout'
  | 'end'
  | 'combo'
  | 'overtake'

let ctx: AudioContext | null = null
let enabled = true

export function setSfxEnabled(on: boolean) {
  enabled = on
}

export function unlockAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') void ctx.resume()
    return
  }
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    ctx = new Ctor()
    if (ctx.state === 'suspended') void ctx.resume()
  } catch {
    ctx = null
  }
}

interface ToneOpts {
  freq: number
  to?: number
  dur: number
  type?: OscillatorType
  gain?: number
  delay?: number
}

function tone({ freq, to, dur, type = 'sine', gain = 0.16, delay = 0 }: ToneOpts) {
  if (!ctx) return
  const t0 = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (to !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g).connect(ctx.destination)
  osc.start(t0)
  osc.stop(t0 + dur + 0.02)
}

function noise(dur: number, gain = 0.1) {
  if (!ctx) return
  const frames = Math.floor(ctx.sampleRate * dur)
  const buf = ctx.createBuffer(1, frames, ctx.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < frames; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / frames)
  const src = ctx.createBufferSource()
  const g = ctx.createGain()
  g.gain.value = gain
  src.buffer = buf
  src.connect(g).connect(ctx.destination)
  src.start()
}

export function playSfx(name: SfxName) {
  if (!enabled) return
  if (!ctx) unlockAudio()
  if (!ctx) return
  if (ctx.state === 'suspended') void ctx.resume()

  switch (name) {
    case 'tap':
      tone({ freq: 920, dur: 0.05, type: 'triangle', gain: 0.1 })
      break
    case 'undo':
      tone({ freq: 520, to: 300, dur: 0.08, type: 'triangle', gain: 0.08 })
      break
    case 'good':
      tone({ freq: 784, dur: 0.1, type: 'sine', gain: 0.14 })
      tone({ freq: 1175, dur: 0.16, type: 'sine', gain: 0.12, delay: 0.08 })
      break
    case 'combo':
      tone({ freq: 784, dur: 0.08, gain: 0.12 })
      tone({ freq: 988, dur: 0.08, gain: 0.12, delay: 0.07 })
      tone({ freq: 1319, dur: 0.2, gain: 0.14, delay: 0.14 })
      break
    case 'bad':
      tone({ freq: 190, to: 110, dur: 0.22, type: 'sawtooth', gain: 0.1 })
      noise(0.1, 0.05)
      break
    case 'arrive':
      tone({ freq: 1046, dur: 0.12, type: 'sine', gain: 0.09 })
      tone({ freq: 1568, dur: 0.22, type: 'sine', gain: 0.07, delay: 0.1 })
      break
    case 'walkout':
      tone({ freq: 440, to: 120, dur: 0.4, type: 'triangle', gain: 0.12 })
      break
    case 'end':
      tone({ freq: 659, dur: 0.3, gain: 0.12 })
      tone({ freq: 880, dur: 0.5, gain: 0.1, delay: 0.16 })
      break
    case 'overtake':
      tone({ freq: 400, to: 1400, dur: 0.3, type: 'square', gain: 0.07 })
      break
  }
}

export function haptic(kind: 'light' | 'heavy') {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return
  try {
    navigator.vibrate(kind === 'light' ? 8 : [0, 24, 30, 24])
  } catch {
    /* ignore */
  }
}
