// Gentle Web Audio API synthesizer for serene auditory cues and generative calm music

let audioCtx: AudioContext | null = null;

export async function ensureAudioContext(): Promise<AudioContext> {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    await audioCtx.resume();
  }
  return audioCtx;
}

function getAudioContextSync(): AudioContext {
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a soothing singing-bowl chime or soft wave tone for breathing cues
 */
export async function playSereneTone(freq = 432, duration = 1.8, type: "inhale" | "hold" | "exhale" | "complete" = "inhale") {
  try {
    const ctx = await ensureAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    let baseFreq = freq;
    if (type === "inhale") baseFreq = 432;
    if (type === "hold") baseFreq = 528;
    if (type === "exhale") baseFreq = 396;
    if (type === "complete") baseFreq = 528;

    osc.type = "sine";
    osc.frequency.setValueAtTime(baseFreq, ctx.currentTime);

    if (type === "complete") {
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, ctx.currentTime + duration);
    }

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    console.warn("Audio Context playback warning:", e);
  }
}

/**
 * Interactive Chime Board for Tactile Hobby play (Pentatonic 432Hz)
 */
const PENTATONIC_FREQS = [261.63, 293.66, 329.63, 392.00, 440.00, 523.25, 587.33, 659.25]; // C4, D4, E4, G4, A4, C5, D5, E5

export async function playInteractiveChime(index: number) {
  try {
    const ctx = await ensureAudioContext();
    const freq = PENTATONIC_FREQS[index % PENTATONIC_FREQS.length] || 432;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = "sine";
    osc2.type = "triangle";

    osc1.frequency.setValueAtTime(freq, ctx.currentTime);
    osc2.frequency.setValueAtTime(freq * 2.005, ctx.currentTime); // Soft harmonic overtone

    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.8);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(ctx.currentTime);
    osc2.start(ctx.currentTime);

    osc1.stop(ctx.currentTime + 2.8);
    osc2.stop(ctx.currentTime + 2.8);
  } catch (e) {
    console.warn("Chime playback warning:", e);
  }
}

/* ========================================================================
   GENERATIVE CALM MUSIC SYNTHESIZER ENGINE
   ======================================================================== */

let isMusicActive = false;
let musicMasterGain: GainNode | null = null;
let musicIntervalTimer: number | null = null;
let activeOscillators: OscillatorNode[] = [];
let noiseNode: AudioBufferSourceNode | null = null;
let currentSoundscapeId = "432hz-forest";

// Pentatonic scales for procedural ambient music generation
const SCALES: Record<string, number[]> = {
  "432hz-forest": [216, 243, 270, 324, 360, 432, 486, 540], // 432Hz tuned A-major pentatonic
  "528hz-waves": [264, 297, 330, 396, 440, 528, 594, 660],  // 528Hz Solfeggio pentatonic
  "binaural-theta": [108, 135, 162, 216, 270, 324],          // Deep low theta focus
  "warm-hearth": [130.81, 164.81, 196.00, 246.94, 293.66],   // Low Cmaj7 warm drone
};

export async function startGenerativeMusic(soundscapeId = "432hz-forest", masterVol = 0.65) {
  try {
    stopGenerativeMusic();

    const ctx = await ensureAudioContext();
    currentSoundscapeId = soundscapeId;
    isMusicActive = true;

    // Master Gain
    musicMasterGain = ctx.createGain();
    musicMasterGain.gain.setValueAtTime(masterVol, ctx.currentTime);
    musicMasterGain.connect(ctx.destination);

    // 1. Create Ambient Low Drone Pads (Audible & Warm)
    const freqs = SCALES[soundscapeId] || SCALES["432hz-forest"];
    const rootFreq = freqs[0];
    const fifthFreq = freqs[3] || rootFreq * 1.5;
    const thirdFreq = freqs[2] || rootFreq * 1.25;

    // Root Oscillator
    const pad1 = ctx.createOscillator();
    const padGain1 = ctx.createGain();
    pad1.type = "sine";
    pad1.frequency.setValueAtTime(rootFreq, ctx.currentTime);
    padGain1.gain.setValueAtTime(0.30, ctx.currentTime);
    pad1.connect(padGain1);
    padGain1.connect(musicMasterGain);
    pad1.start();
    activeOscillators.push(pad1);

    // Fifth Overtone Oscillator
    const pad2 = ctx.createOscillator();
    const padGain2 = ctx.createGain();
    pad2.type = "sine";
    pad2.frequency.setValueAtTime(fifthFreq, ctx.currentTime);
    padGain2.gain.setValueAtTime(0.20, ctx.currentTime);
    pad2.connect(padGain2);
    padGain2.connect(musicMasterGain);
    pad2.start();
    activeOscillators.push(pad2);

    // Warm Harmonic Third Oscillator
    const pad3 = ctx.createOscillator();
    const padGain3 = ctx.createGain();
    pad3.type = "triangle";
    pad3.frequency.setValueAtTime(thirdFreq, ctx.currentTime);
    padGain3.gain.setValueAtTime(0.12, ctx.currentTime);
    pad3.connect(padGain3);
    padGain3.connect(musicMasterGain);
    pad3.start();
    activeOscillators.push(pad3);

    // 2. Pink Noise Wave / Breeze Filter
    if (soundscapeId === "528hz-waves" || soundscapeId === "432hz-forest") {
      const bufferSize = ctx.sampleRate * 2;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
        output[i] *= 0.08;
        b6 = white * 0.115926;
      }

      noiseNode = ctx.createBufferSource();
      noiseNode.buffer = noiseBuffer;
      noiseNode.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(350, ctx.currentTime);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.08, ctx.currentTime);

      noiseNode.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(musicMasterGain);
      noiseNode.start();
    }

    // Immediately play an initial chime note so user hears music right away!
    playFloatingGenerativeNote(ctx, musicMasterGain, freqs);

    // 3. Procedural Floating Chime Notes Interval Loop
    musicIntervalTimer = window.setInterval(() => {
      if (!isMusicActive || !musicMasterGain) return;
      playFloatingGenerativeNote(ctx, musicMasterGain, freqs);
    }, 2200);

  } catch (e) {
    console.error("Generative music error:", e);
  }
}

function playFloatingGenerativeNote(ctx: AudioContext, destination: GainNode, scale: number[]) {
  try {
    const randomFreq = scale[Math.floor(Math.random() * scale.length)];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(randomFreq, ctx.currentTime);

    const now = ctx.currentTime;
    const duration = 3.2 + Math.random() * 2;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.28 + Math.random() * 0.1, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(destination);

    osc.start(now);
    osc.stop(now + duration);
  } catch (e) {
    // Suppress audio context interruptions
  }
}

export function stopGenerativeMusic() {
  isMusicActive = false;
  if (musicIntervalTimer) {
    clearInterval(musicIntervalTimer);
    musicIntervalTimer = null;
  }

  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {}
  });
  activeOscillators = [];

  if (noiseNode) {
    try {
      noiseNode.stop();
      noiseNode.disconnect();
    } catch {}
    noiseNode = null;
  }

  if (musicMasterGain) {
    try {
      musicMasterGain.disconnect();
    } catch {}
    musicMasterGain = null;
  }
}

export function setMusicVolume(vol: number) {
  if (musicMasterGain && audioCtx) {
    musicMasterGain.gain.setValueAtTime(Math.max(0, Math.min(1, vol)), audioCtx.currentTime);
  }
}

export function isGenerativeMusicPlaying(): boolean {
  return isMusicActive;
}

export function getCurrentSoundscape(): string {
  return currentSoundscapeId;
}
