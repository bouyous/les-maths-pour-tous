/**
 * Audio & Neural Speech Engine
 * Utilise en priorité les vraies voix neurales HD pré-générées (Rémy = homme posé, Vivienne = femme calme)
 * proches de ChatGPT / Gemini, afin d'éviter définitivement les voix robotiques système.
 */

class AudioEngine {
  constructor() {
    this.voiceEnabled = true;
    this.voiceProfile = 'remy'; // 'remy' (homme posé) | 'vivienne' (femme calme)
    this.sfxEnabled = true;
    this.audioCtx = null;
    this.currentAudioEl = null;
    this.frenchVoice = null;
    this.initVoices();
  }

  initVoices() {
    if (!('speechSynthesis' in window)) return;
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      const fr = voices.filter(v => v.lang.startsWith('fr'));
      // On privilégie UNIQUEMENT les voix naturelles/online (jamais Desktop/robotique si une meilleure existe)
      this.frenchVoice =
        fr.find(v => /Natural|Online|Neural|Google/i.test(v.name) && (this.voiceProfile === 'remy' ? /Remy|Henri|Paul|Male/i.test(v.name) : /Vivienne|Denise|Eloise|Female/i.test(v.name))) ||
        fr.find(v => /Natural|Online|Neural|Google/i.test(v.name)) ||
        null;
    };
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
  }

  setVoiceProfile(profile) {
    this.voiceProfile = profile === 'vivienne' ? 'vivienne' : 'remy';
    this.initVoices();
  }

  /** Joue la narration MP3 neurale HD (Rémy ou Vivienne) pour une leçon */
  playLessonAudio(lessonId, fallbackText = '') {
    if (!this.voiceEnabled) return;
    this.stopSpeech();
    const url = `audio/${this.voiceProfile}/${lessonId}.mp3`;
    const el = new Audio(url);
    el.volume = 1.0;
    this.currentAudioEl = el;
    el.play().catch(() => {
      if (fallbackText) this.speak(fallbackText);
    });
  }

  speak(text, rate = 0.96) {
    if (!this.voiceEnabled || !('speechSynthesis' in window) || !text) return;
    // N'utilise la synthèse navigateur que si une voix naturelle (non robotique) est disponible
    if (!this.frenchVoice) return;
    try {
      this.stopSpeech();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'fr-FR';
      utter.voice = this.frenchVoice;
      utter.rate = Math.max(0.8, Math.min(1.15, rate));
      utter.pitch = 0.98;
      window.speechSynthesis.speak(utter);
    } catch (_) {}
  }

  stopSpeech() {
    if (this.currentAudioEl) {
      try {
        this.currentAudioEl.pause();
        this.currentAudioEl.currentTime = 0;
      } catch (_) {}
      this.currentAudioEl = null;
    }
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

  playTone(freq, duration = 0.14, type = 'sine', gainVal = 0.07, delay = 0) {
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
    this.playTone(523.25, 0.12, 'triangle', 0.08, 0);
    this.playTone(659.25, 0.14, 'triangle', 0.08, 0.09);
    this.playTone(783.99, 0.22, 'triangle', 0.09, 0.18);
  }

  playHint() {
    this.playTone(330, 0.14, 'sine', 0.05, 0);
    this.playTone(392, 0.16, 'sine', 0.05, 0.1);
  }

  playPop() {
    this.playTone(600, 0.06, 'sine', 0.04, 0);
  }

  playFanfare() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 0.18, 'triangle', 0.08, i * 0.09);
    });
  }
}

export const audioEngine = new AudioEngine();
