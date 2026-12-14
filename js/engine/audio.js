/**
 * Audio & Speech Engine (Neuro-friendly soft SFX + French TTS for ULIS/DYS)
 */

class AudioEngine {
  constructor() {
    this.voiceEnabled = true;
    this.sfxEnabled = true;
    this.audioCtx = null;
    this.frenchVoice = null;
    this.initVoices();
  }

  initVoices() {
    if (!('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      this.frenchVoice =
        voices.find(v => v.lang.startsWith('fr') && /Google|Natural|Microsoft Denise|Hortense|Paul/i.test(v.name)) ||
        voices.find(v => v.lang.startsWith('fr')) ||
        null;
    };
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  speak(text, rate = 1.0) {
    if (!this.voiceEnabled || !('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'fr-FR';
      if (this.frenchVoice) utter.voice = this.frenchVoice;
      utter.rate = Math.max(0.75, Math.min(1.25, rate));
      utter.pitch = 1.02;
      window.speechSynthesis.speak(utter);
    } catch (_) {
      // Ignore speech errors silently
    }
  }

  stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  ensureCtx() {
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) this.audioCtx = new Ctx();
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  playTone(freq, duration = 0.14, type = 'sine', gainVal = 0.08, delay = 0) {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(gainVal, ctx.currentTime + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + duration + 0.02);
  }

  playSuccess() {
    this.playTone(523.25, 0.12, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.09, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.10, 0.18);
  }

  playHint() {
    this.playTone(330, 0.14, 'sine', 0.06, 0);
    this.playTone(392, 0.16, 'sine', 0.06, 0.1);
  }

  playPop() {
    this.playTone(600, 0.06, 'sine', 0.05, 0);
  }

  playFanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 0.18, 'triangle', 0.09, i * 0.09);
    });
  }
}

export const audioEngine = new AudioEngine();
