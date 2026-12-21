export function unlockCellAudio() {
  if (typeof window === "undefined") return null;
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    try {
      audioContext = new AudioCtor();
      masterGain = audioContext.createGain();
      masterGain.gain.value = 0.2;
      masterGain.connect(audioContext.destination);
    } catch {
      audioContext = null;
      masterGain = null;
      return null;
    }
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

export function playCellClick() {
  if (!audioContext) return;
  tone({ type: "triangle", frequency: 920, endFrequency: 520, duration: 0.055, volume: 0.2 });
  noiseBurst({ duration: 0.026, volume: 0.075, frequency: 2400, q: 2.5 });
}

export function playPickupClink() {
  if (!audioContext) return;
  tone({ type: "sine", frequency: 880, endFrequency: 1320, duration: 0.12, volume: 0.17 });
  tone({ type: "sine", frequency: 1480, endFrequency: 1760, duration: 0.14, volume: 0.1, delay: 0.065 });
  noiseBurst({ duration: 0.03, volume: 0.055, frequency: 3200, q: 2 });
}

export function playKeypadBeep(accepted = false) {
  if (!audioContext) return;
  const base = accepted ? 740 : 620;
  tone({ type: "triangle", frequency: base, endFrequency: base * (accepted ? 1.22 : 1.04), duration: 0.095, volume: 0.15 });
  tone({ type: "sine", frequency: base * 2, duration: 0.045, volume: 0.045 });
}

export function playDialRatchet(direction = 1) {
  if (!audioContext) return;
  const pitch = direction >= 0 ? 1680 : 1460;
  noiseBurst({ duration: 0.04, volume: 0.18, frequency: pitch, q: 7 });
  tone({ type: "square", frequency: direction >= 0 ? 132 : 108, endFrequency: 82, duration: 0.032, volume: 0.055 });
}

export function playDialSet() {
  if (!audioContext) return;
  tone({ type: "sine", frequency: 523.25, endFrequency: 783.99, duration: 0.22, volume: 0.13 });
  tone({ type: "triangle", frequency: 783.99, duration: 0.3, volume: 0.06, delay: 0.09 });
  noiseBurst({ duration: 0.05, volume: 0.07, frequency: 1900, q: 3 });
}

export function playLedgerSlide() {
  if (!audioContext) return;
  noiseBurst({ duration: 0.42, volume: 0.115, filterType: "lowpass", frequency: 480, frequencyEnd: 920, q: 1.8, attack: 0.05 });
  tone({ type: "sine", frequency: 126, endFrequency: 86, duration: 0.35, volume: 0.055 });
}

export function playHeavyClunk(weight = 1) {
  if (!audioContext) return;
  tone({ type: "sine", frequency: 142, endFrequency: 46, duration: 0.27, volume: 0.32 * weight });
  tone({ type: "triangle", frequency: 214, endFrequency: 70, duration: 0.16, volume: 0.13 * weight, delay: 0.012 });
  noiseBurst({ duration: 0.2, volume: 0.21 * weight, filterType: "lowpass", frequency: 290, q: 0.8, delay: 0.008 });
}

export function playDoorGroan() {
  if (!audioContext) return;
  tone({ type: "sawtooth", frequency: 84, endFrequency: 46, duration: 1.05, volume: 0.16, filterType: "lowpass", filterFrequency: 360, attack: 0.08 });
  tone({ type: "sawtooth", frequency: 52, endFrequency: 37, duration: 0.9, volume: 0.1, delay: 0.12, filterType: "lowpass", filterFrequency: 280, attack: 0.1 });
  noiseBurst({ duration: 0.95, volume: 0.105, frequency: 310, frequencyEnd: 190, q: 2.3, delay: 0.05, attack: 0.12 });
  playHeavyClunk(0.62);
}

export function playWinRise() {
  if (!audioContext) return;
  const notes = [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5];
  const startAt = 0.48;
  notes.forEach((frequency, index) => {
    tone({ type: "triangle", frequency, duration: 0.46, volume: 0.085, delay: startAt + index * 0.095, attack: 0.015 });
  });
  tone({ type: "sine", frequency: 130.81, duration: 1.3, volume: 0.055, delay: startAt + 0.06, attack: 0.18 });
  tone({ type: "sine", frequency: 1567.98, duration: 0.8, volume: 0.035, delay: startAt + 0.6, attack: 0.12 });
  noiseBurst({ duration: 0.85, volume: 0.035, filterType: "highpass", frequency: 2600, delay: startAt + 0.4, attack: 0.18 });
}

export function playWrongClunk() {
  if (!audioContext) return;
  tone({ type: "sine", frequency: 112, endFrequency: 58, duration: 0.17, volume: 0.25 });
  tone({ type: "sine", frequency: 96, endFrequency: 50, duration: 0.2, volume: 0.19, delay: 0.09 });
  noiseBurst({ duration: 0.15, volume: 0.14, filterType: "lowpass", frequency: 240, q: 1, delay: 0.01 });
}

let audioContext = null;
let masterGain = null;
let noiseBuffer = null;

function ensureNoiseBuffer() {
  if (noiseBuffer || !audioContext) return noiseBuffer;
  const frames = Math.floor(audioContext.sampleRate * 1.1);
  noiseBuffer = audioContext.createBuffer(1, frames, audioContext.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = Math.random() * 2 - 1;
  return noiseBuffer;
}

function tone(options) {
  if (!audioContext || !masterGain) return;
  const {
    type = "sine",
    frequency = 440,
    endFrequency = null,
    duration = 0.1,
    volume = 0.1,
    delay = 0,
    attack = 0.006,
    filterType = null,
    filterFrequency = 1200
  } = options;
  const start = audioContext.currentTime + delay;
  const stop = start + Math.max(0.025, duration);
  const oscillator = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(Math.max(20, frequency), start);
  if (endFrequency !== null) {
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), stop);
  }
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + Math.min(0.08, attack));
  envelope.gain.exponentialRampToValueAtTime(0.0001, stop);
  if (filterType) {
    const filter = audioContext.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFrequency, start);
    oscillator.connect(filter);
    filter.connect(envelope);
  } else {
    oscillator.connect(envelope);
  }
  envelope.connect(masterGain);
  oscillator.start(start);
  oscillator.stop(stop + 0.025);
}

function noiseBurst(options) {
  if (!audioContext || !masterGain) return;
  const {
    duration = 0.08,
    volume = 0.1,
    delay = 0,
    filterType = "bandpass",
    frequency = 1400,
    frequencyEnd = null,
    q = 1.4,
    attack = 0.004
  } = options;
  const buffer = ensureNoiseBuffer();
  if (!buffer) return;
  const start = audioContext.currentTime + delay;
  const stop = start + Math.max(0.025, duration);
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  const filter = audioContext.createBiquadFilter();
  filter.type = filterType;
  filter.frequency.setValueAtTime(Math.max(30, frequency), start);
  if (frequencyEnd !== null) {
    filter.frequency.exponentialRampToValueAtTime(Math.max(30, frequencyEnd), stop);
  }
  filter.Q.value = q;
  const envelope = audioContext.createGain();
  envelope.gain.setValueAtTime(0.0001, start);
  envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), start + Math.min(0.05, attack));
  envelope.gain.exponentialRampToValueAtTime(0.0001, stop);
  source.connect(filter);
  filter.connect(envelope);
  envelope.connect(masterGain);
  source.start(start);
  source.stop(stop + 0.025);
}
