import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const outputPath = resolve(process.cwd(), 'public/audio/library-ambient.wav')

if (existsSync(outputPath)) {
  process.exit(0)
}

mkdirSync(dirname(outputPath), { recursive: true })

const sampleRate = 22050
const durationSec = 16
const totalSamples = sampleRate * durationSec

// Warm dark-academia ambient chord progression (Dm9 -> Bbmaj7 -> Fmaj7 -> Asus4)
const chords = [
  [146.83, 220.0, 261.63, 329.63],
  [116.54, 174.61, 220.0, 293.66],
  [174.61, 220.0, 261.63, 329.63],
  [110.0, 164.81, 220.0, 293.66],
]

const notes = [
  [0.5, 587.33],
  [2.2, 523.25],
  [4.5, 440.0],
  [6.5, 587.33],
  [8.5, 523.25],
  [10.5, 659.25],
  [12.5, 587.33],
  [14.2, 440.0],
]

const dataByteLength = totalSamples * 2
const buffer = Buffer.alloc(44 + dataByteLength)

// RIFF / WAVE PCM header (mono, 16-bit, 22050 Hz)
buffer.write('RIFF', 0)
buffer.writeUInt32LE(36 + dataByteLength, 4)
buffer.write('WAVE', 8)
buffer.write('fmt ', 12)
buffer.writeUInt32LE(16, 16)
buffer.writeUInt16LE(1, 20)
buffer.writeUInt16LE(1, 22)
buffer.writeUInt32LE(sampleRate, 24)
buffer.writeUInt32LE(sampleRate * 2, 28)
buffer.writeUInt16LE(2, 32)
buffer.writeUInt16LE(16, 34)
buffer.write('data', 36)
buffer.writeUInt32LE(dataByteLength, 40)

const TWO_PI = Math.PI * 2

for (let i = 0; i < totalSamples; i++) {
  const t = i / sampleRate
  const seg = t / 4
  const idx = Math.floor(seg) % 4
  const nxt = (idx + 1) % 4
  const frac = seg - Math.floor(seg)
  let xfade = frac < 0.7 ? 0 : (frac - 0.7) / 0.3
  xfade = 0.5 - 0.5 * Math.cos(Math.PI * xfade)

  let pad = 0
  for (const f of chords[idx]) {
    pad += (1 - xfade) * (Math.sin(TWO_PI * f * t) + 0.25 * Math.sin(TWO_PI * 2 * f * t))
  }
  for (const f of chords[nxt]) {
    pad += xfade * (Math.sin(TWO_PI * f * t) + 0.25 * Math.sin(TWO_PI * 2 * f * t))
  }
  pad *= 0.065 * (0.85 + 0.15 * Math.sin((TWO_PI * t) / 8))

  let bell = 0
  for (const [nt, nf] of notes) {
    let dt = (t - nt) % durationSec
    if (dt < 0) dt += durationSec
    if (dt < 3.5) {
      const env = Math.exp(-dt * 1.4) * Math.min(1, dt * 30)
      bell += 0.045 * env * (Math.sin(TWO_PI * nf * dt) + 0.2 * Math.sin(TWO_PI * 2 * nf * dt))
    }
  }

  const sample = Math.max(-0.95, Math.min(0.95, pad + bell))
  buffer.writeInt16LE(Math.round(sample * 32767), 44 + i * 2)
}

writeFileSync(outputPath, buffer)
console.log(`Generated ambient audio placeholder (${buffer.length} bytes)`)
