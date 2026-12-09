import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const outputPath = resolve(process.cwd(), 'public/audio/library-ambient.wav')
const forceRegenerate = process.argv.includes('--force')

if (!forceRegenerate && existsSync(outputPath)) {
  process.exit(0)
}

mkdirSync(dirname(outputPath), { recursive: true })

/**
 * Original Romantic Solo Piano & Warm Strings Waltz (non-copyrighted, generated procedurally).
 * Key: G Major / E Minor (Em9 -> Cmaj7 -> Gmaj9 -> Dsus4/D)
 * Tempo: ~75 BPM (0.8s per beat, 4 beats/bar = 3.2s/bar, 8 bars = 25.6s seamless loop)
 */
const sampleRate = 22050
const beat = 0.8
const bar = beat * 4 // 3.2s
const totalBars = 8
const durationSec = bar * totalBars // 25.6s
const totalSamples = Math.floor(sampleRate * durationSec)
const TWO_PI = Math.PI * 2

// Equal-temperament MIDI note to Hz
const midiToHz = (midi) => 440 * Math.pow(2, (midi - 69) / 12)

// Mix buffers (float)
const dry = new Float32Array(totalSamples)

/**
 * Adds a warm acoustic grand-piano note with realistic harmonic decay & soft hammer attack.
 */
function addPianoNote(startTime, midi, velocity, holdSec = 2.8) {
  const freq = midiToHz(midi)
  const startIdx = Math.floor(startTime * sampleRate)
  const len = Math.floor(Math.min(holdSec + 1.4, durationSec) * sampleRate)

  // Acoustic piano overtone profile (warm woody lower harmonics, faster high-harmonic rolloff)
  const harmonics = [
    [1.0, 1.0, 0.72],
    [2.0006, 0.42, 1.15],
    [3.0018, 0.18, 1.75],
    [4.0036, 0.09, 2.55],
    [5.006, 0.04, 3.6],
    [6.01, 0.018, 4.8],
  ]

  for (let i = 0; i < len; i++) {
    const t = i / sampleRate
    // Gentle felt-hammer attack (12ms)
    const attack = t < 0.014 ? t / 0.014 : 1.0
    // Release tail after holdSec
    const release = t > holdSec ? Math.exp(-(t - holdSec) * 3.2) : 1.0

    let sample = 0
    for (let h = 0; h < harmonics.length; h++) {
      const [mult, amp, decay] = harmonics[h]
      const hFreq = freq * mult
      if (hFreq > sampleRate * 0.45) continue
      sample += amp * Math.exp(-t * decay) * Math.sin(TWO_PI * hFreq * t)
    }

    // Subtle soft felt warmth
    const val = sample * attack * release * velocity * 0.145
    const idx = (startIdx + i) % totalSamples
    dry[idx] += val
  }
}

/**
 * Adds warm, velvety bowed string pad underneath each bar.
 */
function addStringPad(startTime, midis, dur, amp = 0.022) {
  const startIdx = Math.floor(startTime * sampleRate)
  const len = Math.floor((dur + 1.2) * sampleRate)

  for (let i = 0; i < len; i++) {
    const t = i / sampleRate
    const fadeIn = Math.min(1, t / 0.9)
    const fadeOut = t > dur ? Math.max(0, 1 - (t - dur) / 1.2) : 1
    const env = fadeIn * fadeOut * (0.9 + 0.1 * Math.sin(TWO_PI * 0.35 * t))

    let s = 0
    for (let m = 0; m < midis.length; m++) {
      const f = midiToHz(midis[m])
      // Gentle vibrato + warm detuned ensemble pair
      const vib = 1 + 0.0022 * Math.sin(TWO_PI * 4.6 * t + m)
      s +=
        0.65 * Math.sin(TWO_PI * f * vib * t) +
        0.35 * Math.sin(TWO_PI * f * 1.0025 * t + m * 1.3) +
        0.18 * Math.sin(TWO_PI * f * 2 * t)
    }

    const idx = (startIdx + i) % totalSamples
    dry[idx] += (s / midis.length) * env * amp
  }
}

// 8-bar romantic chord progression:
// Bar 0: Em9 | Bar 1: Cmaj7 | Bar 2: Gmaj9 | Bar 3: D6/9
// Bar 4: Em9 | Bar 5: Cmaj7 | Bar 6: Am9   | Bar 7: D7sus4 -> D
const progression = [
  // [left-hand 8-eighth-note flowing arpeggio (MIDI), warm string pad chords]
  { arp: [40, 47, 52, 54, 55, 54, 52, 47], pad: [52, 55, 59, 66] }, // Em9
  { arp: [36, 43, 48, 52, 55, 52, 48, 43], pad: [48, 52, 55, 59] }, // Cmaj7
  { arp: [43, 50, 55, 57, 59, 57, 55, 50], pad: [50, 55, 59, 62] }, // Gmaj9
  { arp: [38, 45, 50, 54, 57, 54, 50, 45], pad: [50, 54, 57, 64] }, // D6/9
  { arp: [40, 47, 52, 54, 55, 54, 52, 47], pad: [52, 55, 59, 66] }, // Em9
  { arp: [36, 43, 48, 52, 55, 52, 48, 43], pad: [48, 52, 55, 59] }, // Cmaj7
  { arp: [45, 52, 57, 59, 60, 59, 57, 52], pad: [48, 52, 57, 59] }, // Am9
  { arp: [38, 45, 50, 55, 54, 50, 45, 50], pad: [50, 54, 57, 62] }, // Dsus4 -> D
]

// Schedule flowing left-hand piano arpeggios & velvety strings
for (let b = 0; b < totalBars; b++) {
  const barStart = b * bar
  const { arp, pad } = progression[b]

  // Soft warm string swell
  addStringPad(barStart, pad, bar, 0.026)

  // Flowing 8th-note romantic broken chord
  for (let step = 0; step < 8; step++) {
    const time = barStart + step * (beat / 2)
    const vel = step === 0 ? 0.72 : step === 4 ? 0.56 : 0.44
    addPianoNote(time, arp[step], vel, 2.4)
  }
}

// Tender lyrical right-hand romantic melody: [beatOffsetFromStart, midiNote, velocity, holdBeats]
const melody = [
  // Phrase 1 (Em9 -> Cmaj7 -> Gmaj9 -> D6/9)
  [0.5, 71, 0.78, 1.5], // B4
  [2.0, 74, 0.84, 1.0], // D5
  [3.0, 76, 0.88, 1.5], // E5
  [4.5, 74, 0.76, 1.5], // D5
  [6.0, 71, 0.72, 1.0], // B4
  [7.0, 72, 0.78, 1.4], // C5
  [8.5, 71, 0.82, 1.5], // B4
  [10.0, 69, 0.74, 1.0], // A4
  [11.0, 67, 0.72, 1.6], // G4
  [12.5, 69, 0.78, 2.2], // A4
  [14.5, 71, 0.7, 1.2], // B4

  // Phrase 2 (Soaring emotional climax: Em9 -> Cmaj7 -> Am9 -> D)
  [16.0, 76, 0.9, 1.5], // E5
  [17.5, 78, 0.92, 1.0], // F#5
  [18.5, 79, 0.95, 2.0], // G5
  [20.5, 78, 0.84, 1.0], // F#5
  [21.5, 76, 0.82, 1.5], // E5
  [23.0, 74, 0.78, 1.4], // D5
  [24.5, 72, 0.85, 1.5], // C5
  [26.0, 71, 0.8, 1.0], // B4
  [27.0, 69, 0.76, 1.5], // A4
  [28.5, 71, 0.82, 1.2], // B4
  [29.75, 69, 0.76, 1.25], // A4
  [31.0, 66, 0.68, 1.4], // F#4 resolving softly back to Em9
]

for (const [bOffset, midi, vel, holdBeats] of melody) {
  addPianoNote(bOffset * beat, midi, vel, holdBeats * beat + 0.9)
}

// Lush circular multi-tap concert-hall reverb (wraps seamlessly for perfect loop!)
const wet = new Float32Array(totalSamples)
const taps = [
  [Math.floor(0.067 * sampleRate), 0.32],
  [Math.floor(0.143 * sampleRate), 0.24],
  [Math.floor(0.241 * sampleRate), 0.18],
  [Math.floor(0.379 * sampleRate), 0.13],
  [Math.floor(0.547 * sampleRate), 0.09],
  [Math.floor(0.761 * sampleRate), 0.06],
]

for (let i = 0; i < totalSamples; i++) {
  let acc = dry[i] * 0.74
  for (let t = 0; t < taps.length; t++) {
    const [delay, gain] = taps[t]
    const prevIdx = (i - delay + totalSamples) % totalSamples
    acc += dry[prevIdx] * gain
  }
  wet[i] = acc
}

// Gentle warm low-pass smoothing filter (removes any digital harshness)
let lp = 0
const alpha = 0.42
let peak = 0
for (let i = 0; i < totalSamples; i++) {
  lp += alpha * (wet[i] - lp)
  wet[i] = lp
  const abs = Math.abs(lp)
  if (abs > peak) peak = abs
}

// Normalize comfortably to -1.5 dB peak
const normGain = peak > 0 ? 0.84 / peak : 1

const dataByteLength = totalSamples * 2
const buffer = Buffer.alloc(44 + dataByteLength)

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

for (let i = 0; i < totalSamples; i++) {
  const s = Math.max(-0.96, Math.min(0.96, wet[i] * normGain))
  buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2)
}

writeFileSync(outputPath, buffer)
console.log(`Generated romantic piano & strings loop (${buffer.length} bytes, ${durationSec}s)`)
