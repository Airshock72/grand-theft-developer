// An original synthwave loop, played by the browser itself: no music file, nothing to license.
const STEP = 60 / 96 / 4
const VOLUME = 0.16
// Four bars: A minor, F, C, G (root, third and fifth, in Hz)
const CHORDS = [[220, 261.63, 329.63], [174.61, 220, 261.63], [261.63, 329.63, 392], [196, 246.94, 293.66]]
const ARP = [0, 1, 2, 1, 0, 2, 1, 2]

let audio: AudioContext | undefined
let master: GainNode | undefined
let timer: ReturnType<typeof setInterval> | undefined
let step = 0
let next = 0

function note(context: AudioContext, out: AudioNode, type: OscillatorType, frequency: number, start: number, length: number, level: number) {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = type
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(level, start + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length)
  oscillator.connect(gain).connect(out)
  oscillator.start(start)
  oscillator.stop(start + length)
}

function kick(context: AudioContext, out: AudioNode, start: number) {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.frequency.setValueAtTime(130, start)
  oscillator.frequency.exponentialRampToValueAtTime(42, start + 0.12)
  gain.gain.setValueAtTime(0.9, start)
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.28)
  oscillator.connect(gain).connect(out)
  oscillator.start(start)
  oscillator.stop(start + 0.3)
}

function playStep(context: AudioContext, out: AudioNode) {
  const chord = CHORDS[Math.floor(step / 16) % CHORDS.length]
  const beat = step % 16
  if (beat === 0) chord.forEach((frequency) => note(context, out, 'triangle', frequency, next, STEP * 16, 0.12))
  if (beat % 4 === 0) kick(context, out, next)
  if (beat % 2 === 0) note(context, out, 'sawtooth', chord[0] / 4, next, STEP * 1.8, 0.22)
  note(context, out, 'square', chord[ARP[beat % 8]] * 2, next, STEP * 1.6, 0.05)
}

const schedule = () => {
  if (!audio || !master) return
  while (next < audio.currentTime + 0.25) {
    playStep(audio, master)
    next += STEP
    step++
  }
}

export function startMusic() {
  if (!audio || !master) {
    audio = new AudioContext()
    master = audio.createGain()
    const soften = audio.createBiquadFilter()
    soften.type = 'lowpass'
    soften.frequency.value = 2400
    master.connect(soften).connect(audio.destination)
  }
  void audio.resume()
  master.gain.cancelScheduledValues(audio.currentTime)
  master.gain.setValueAtTime(0.0001, audio.currentTime)
  master.gain.linearRampToValueAtTime(VOLUME, audio.currentTime + 0.8)
  next = audio.currentTime + 0.05
  step = 0
  clearInterval(timer)
  timer = setInterval(schedule, 80)
  schedule()
}

export function stopMusic() {
  clearInterval(timer)
  if (!audio || !master) return
  master.gain.cancelScheduledValues(audio.currentTime)
  master.gain.setValueAtTime(0, audio.currentTime)
  void audio.suspend()
}
