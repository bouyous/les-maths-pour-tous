/**
 * Animated Mini-Video Lesson Player (10-30s)
 * 60 FPS Retina HTML5 Canvas animations + synchronized French Voice-over + Subtitles
 */
import { audioEngine } from './audio.js';

const easeOutCubic = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export class AnimatedLessonPlayer {
  constructor(containerEl, lesson) {
    this.container = containerEl;
    this.lesson = lesson;
    this.scenes = lesson.videoScript || [];
    this.totalDuration = this.scenes.reduce((acc, s) => acc + s.duration, 0);
    this.currentTime = 0;
    this.isPlaying = false;
    this.speed = 1.0;
    this.rafId = null;
    this.lastTs = null;
    this.lastSceneIndex = -1;

    this.renderShell();
    this.resizeCanvas();
    this.drawFrame(0);
  }

  renderShell() {
    this.container.innerHTML = `
      <div class="video-studio">
        <div class="video-stage">
          <canvas class="video-canvas"></canvas>
          <div class="video-badge-top">🎬 MINI-COURS ANIMÉ • ${Math.round(this.totalDuration)}s</div>
          <div class="video-subtitle-bar">
            <span class="video-subtitle-pill" id="vp-subtitle">Clique sur ▶ Lecture pour lancer l’animation !</span>
          </div>
        </div>
        <div class="video-controls">
          <div class="video-timeline-row">
            <input type="range" class="video-scrubber" min="0" max="${this.totalDuration}" step="0.05" value="0" aria-label="Progression de la vidéo" />
            <span class="video-time">00:00 / 00:${String(Math.round(this.totalDuration)).padStart(2, '0')}</span>
          </div>
          <div class="video-btn-row">
            <div class="v-btn-group">
              <button class="v-btn primary" data-action="toggle">▶ Lecture</button>
              <button class="v-btn" data-action="replay">↺ Rejouer</button>
            </div>
            <div class="v-btn-group">
              <button class="v-btn" data-action="speed">⚡ 1x</button>
              <button class="v-btn" data-action="voice">${audioEngine.voiceEnabled ? '🔊 Voix ON' : '🔇 Voix OFF'}</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.canvas = this.container.querySelector('.video-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.subtitleEl = this.container.querySelector('#vp-subtitle');
    this.scrubber = this.container.querySelector('.video-scrubber');
    this.timeEl = this.container.querySelector('.video-time');
    this.toggleBtn = this.container.querySelector('[data-action="toggle"]');
    this.speedBtn = this.container.querySelector('[data-action="speed"]');
    this.voiceBtn = this.container.querySelector('[data-action="voice"]');

    this.toggleBtn.addEventListener('click', () => (this.isPlaying ? this.pause() : this.play()));
    this.container.querySelector('[data-action="replay"]').addEventListener('click', () => {
      this.currentTime = 0;
      this.lastSceneIndex = -1;
      this.play();
    });
    this.speedBtn.addEventListener('click', () => {
      const speeds = [0.75, 1, 1.25];
      this.speed = speeds[(speeds.indexOf(this.speed) + 1) % speeds.length];
      this.speedBtn.textContent = `⚡ ${this.speed}x`;
    });
    this.voiceBtn.addEventListener('click', () => {
      audioEngine.voiceEnabled = !audioEngine.voiceEnabled;
      if (!audioEngine.voiceEnabled) audioEngine.stopSpeech();
      this.voiceBtn.textContent = audioEngine.voiceEnabled ? '🔊 Voix ON' : '🔇 Voix OFF';
    });
    this.scrubber.addEventListener('input', e => {
      this.currentTime = parseFloat(e.target.value);
      this.lastSceneIndex = -1;
      audioEngine.stopSpeech();
      this.drawFrame(this.currentTime);
    });
  }

  resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = 800;
    this.height = 450;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  play() {
    if (this.currentTime >= this.totalDuration - 0.05) {
      this.currentTime = 0;
      this.lastSceneIndex = -1;
    }
    this.isPlaying = true;
    this.toggleBtn.textContent = '⏸ Pause';
    this.lastTs = performance.now();
    audioEngine.playPop();
    if (this.currentTime < 0.5) {
      audioEngine.playLessonAudio(this.lesson.id);
    }
    const tick = ts => {
      if (!this.isPlaying) return;
      const dt = ((ts - this.lastTs) / 1000) * this.speed;
      this.lastTs = ts;
      this.currentTime += dt;
      if (this.currentTime >= this.totalDuration) {
        this.currentTime = this.totalDuration;
        this.drawFrame(this.currentTime);
        this.pause(false);
        audioEngine.playSuccess();
        this.toggleBtn.textContent = '↺ Revoir';
        return;
      }
      this.drawFrame(this.currentTime);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  pause(stopAudio = true) {
    this.isPlaying = false;
    this.toggleBtn.textContent = '▶ Lecture';
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (stopAudio) audioEngine.stopSpeech();
  }

  destroy() {
    this.pause(true);
  }

  getSceneAt(t) {
    let acc = 0;
    for (let i = 0; i < this.scenes.length; i++) {
      const s = this.scenes[i];
      if (t <= acc + s.duration || i === this.scenes.length - 1) {
        const localT = Math.max(0, Math.min(1, (t - acc) / s.duration));
        return { index: i, scene: s, localT };
      }
      acc += s.duration;
    }
    return { index: 0, scene: this.scenes[0], localT: 0 };
  }

  drawFrame(t) {
    const { index, scene, localT } = this.getSceneAt(t);
    this.scrubber.value = t;
    this.timeEl.textContent = `00:${String(Math.floor(t)).padStart(2, '0')} / 00:${String(Math.round(this.totalDuration)).padStart(2, '0')}`;

    if (scene) {
      this.subtitleEl.textContent = scene.caption;
      if (this.isPlaying && index !== this.lastSceneIndex) {
        this.lastSceneIndex = index;
      }
    }

    const ctx = this.ctx;
    const W = this.width;
    const H = this.height;

    // Background gradient + subtle grid (3Blue1Brown / Kurzgesagt inspired dark studio)
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, '#0f172a');
    grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle dot grid
    ctx.fillStyle = 'rgba(148, 163, 184, 0.12)';
    for (let gx = 40; gx < W; gx += 40) {
      for (let gy = 40; gy < H; gy += 40) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Progress dots at top right
    this.scenes.forEach((_, idx) => {
      ctx.fillStyle = idx === index ? '#38bdf8' : idx < index ? '#34d399' : 'rgba(255,255,255,0.22)';
      roundRect(ctx, W - 26 - (this.scenes.length - 1 - idx) * 26, 18, 18, 6, 3);
      ctx.fill();
    });

    if (!scene) return;
    const p = easeOutCubic(Math.min(1, localT * 1.45));
    this.drawVisual(ctx, scene.visual, scene.params || {}, p, localT);
  }

  drawVisual(ctx, type, params, p, rawT) {
    const W = this.width;
    const step = params.step ?? 0;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    switch (type) {
      case 'tenframe': {
        // Draw 10-frame box (8 blue + 2 moving from 5 green)
        this.drawTitle(ctx, '8 + 5  →  Passer par 10', 62);
        const bx = 130, by = 135, cell = 54;
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        roundRect(ctx, bx - 10, by - 10, cell * 5 + 20, cell * 2 + 20, 14);
        ctx.stroke();

        // 8 blue dots inside ten-frame
        for (let i = 0; i < 8; i++) {
          const cx = bx + (i % 5) * cell + cell / 2;
          const cy = by + Math.floor(i / 5) * cell + cell / 2;
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(cx, cy, 18, 0, Math.PI * 2);
          ctx.fill();
        }

        // 5 green dots (2 move into empty slots at step >= 2)
        for (let j = 0; j < 5; j++) {
          let sx = 490 + (j % 3) * 56;
          let sy = 165 + Math.floor(j / 3) * 56;
          if (j < 2 && step >= 2) {
            const tx = bx + ((8 + j) % 5) * cell + cell / 2;
            const ty = by + Math.floor((8 + j) / 5) * cell + cell / 2;
            const prog = step === 2 ? p : 1;
            sx = sx + (tx - sx) * prog;
            sy = sy + (ty - sy) * prog;
          }
          ctx.fillStyle = '#34d399';
          ctx.beginPath();
          ctx.arc(sx, sy, 18, 0, Math.PI * 2);
          ctx.fill();
        }

        if (step >= 3) {
          this.drawHighlightFormula(ctx, '10  +  3  =  13', W / 2, 315, '#34d399', p);
        } else if (step === 1) {
          this.drawHighlightFormula(ctx, 'Il manque 2 pour faire 10 !', W / 2, 315, '#f59e0b', p);
        }
        break;
      }

      case 'base10': {
        this.drawTitle(ctx, '27 + 15  •  Dizaines (bleu) & Unités (vert)', 60);
        // 3 initial ten-bars (2 + 1)
        const bars = step >= 2 ? 4 : 3;
        for (let i = 0; i < bars; i++) {
          const alpha = i === 3 && step === 2 ? p : 1;
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#38bdf8';
          roundRect(ctx, 130 + i * 44, 120, 28, 140, 8);
          ctx.fill();
          ctx.restore();
        }
        // Units
        const units = step >= 2 ? 2 : 12;
        for (let u = 0; u < units; u++) {
          ctx.fillStyle = '#34d399';
          const ux = 430 + (u % 5) * 34;
          const uy = 130 + Math.floor(u / 5) * 34;
          roundRect(ctx, ux, uy, 24, 24, 6);
          ctx.fill();
        }
        if (step === 1) this.drawHighlightFormula(ctx, '7 + 5 = 12 cubes → 10 fusionnent !', W / 2, 315, '#f59e0b', p);
        if (step === 2) this.drawHighlightFormula(ctx, '10 cubes verts → +1 barre bleue !', W / 2, 315, '#38bdf8', p);
        if (step >= 3) this.drawHighlightFormula(ctx, '4 dizaines + 2 unités = 42', W / 2, 315, '#34d399', p);
        break;
      }

      case 'numberline_jump': {
        this.drawTitle(ctx, '50 − 28  •  La technique de la caissière', 60);
        const y = 240;
        ctx.strokeStyle = '#94a3b8';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(110, y);
        ctx.lineTo(690, y);
        ctx.stroke();

        const pts = [{ x: 160, lbl: '28' }, { x: 260, lbl: '30' }, { x: 640, lbl: '50' }];
        pts.forEach(pt => {
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.arc(pt.x, y, 8, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '700 22px "JetBrains Mono", monospace';
          ctx.fillText(pt.lbl, pt.x, y + 34);
        });

        if (step >= 1) {
          this.drawArcJump(ctx, 160, 260, y - 10, 55, '+2', '#34d399', step === 1 ? p : 1);
        }
        if (step >= 2) {
          this.drawArcJump(ctx, 260, 640, y - 10, 95, '+20', '#38bdf8', step === 2 ? p : 1);
        }
        if (step >= 3) {
          this.drawHighlightFormula(ctx, '2 + 20 = 22   →   50 − 28 = 22', W / 2, 325, '#34d399', p);
        }
        break;
      }

      case 'area_mult': {
        this.drawTitle(ctx, '7 × 8  •  Méthode Japonaise par découpage', 58);
        const x = 180, y = 105, w = 380, h1 = 120, h2 = 55;
        const gap = step >= 1 ? 18 * (step === 1 ? p : 1) : 0;

        ctx.fillStyle = 'rgba(56, 189, 248, 0.28)';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        roundRect(ctx, x, y, w, h1, 10);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = 'rgba(52, 211, 153, 0.28)';
        ctx.strokeStyle = '#34d399';
        roundRect(ctx, x, y + h1 + gap, w, h2, 10);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 22px "JetBrains Mono", monospace';
        ctx.fillText('8', x + w / 2, y - 18);
        ctx.fillText('5', x - 28, y + h1 / 2);
        ctx.fillText('2', x - 28, y + h1 + gap + h2 / 2);

        if (step >= 2) {
          ctx.fillStyle = '#38bdf8';
          ctx.fillText('5 × 8 = 40', x + w / 2, y + h1 / 2);
          ctx.fillStyle = '#34d399';
          ctx.fillText('2 × 8 = 16', x + w / 2, y + h1 + gap + h2 / 2);
        }
        if (step >= 3) {
          this.drawHighlightFormula(ctx, '40 + 16 = 56 !', W / 2, 330, '#f59e0b', p);
        }
        break;
      }

      case 'bar_div': {
        this.drawTitle(ctx, '24 ÷ 4  •  Partager en 4 parts égales', 60);
        const x = 120, y = 150, w = 560, h = 76;
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = step >= 2 ? 'rgba(52, 211, 153, 0.32)' : 'rgba(56, 189, 248, 0.22)';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          roundRect(ctx, x + i * (w / 4) + 4, y, w / 4 - 8, h, 10);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f8fafc';
          ctx.font = '700 26px "JetBrains Mono", monospace';
          ctx.fillText(step >= 2 ? '6' : '?', x + i * (w / 4) + w / 8, y + h / 2);
        }
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '700 20px "Lexend", sans-serif';
        ctx.fillText('Total = 24', W / 2, 122);
        if (step >= 1) this.drawHighlightFormula(ctx, step >= 2 ? '4 × 6 = 24  →  24 ÷ 4 = 6' : '4 × ? = 24', W / 2, 295, '#34d399', p);
        break;
      }

      case 'fraction_intro': {
        this.drawTitle(ctx, '3 / 4  •  Le BAS découpe, le HAUT compte', 58);
        const x = 130, y = 135, w = 540, h = 76;
        const parts = 4;
        for (let i = 0; i < parts; i++) {
          const filled = step >= 2 && i < 3;
          ctx.fillStyle = filled ? '#4f46e5' : 'rgba(255,255,255,0.08)';
          ctx.strokeStyle = '#f8fafc';
          ctx.lineWidth = 3;
          roundRect(ctx, x + i * (w / parts) + 3, y, w / parts - 6, h, 10);
          ctx.fill(); ctx.stroke();
          if (step >= 1) {
            ctx.fillStyle = '#f8fafc';
            ctx.font = '700 20px "JetBrains Mono", monospace';
            ctx.fillText('1/4', x + i * (w / parts) + w / (parts * 2), y + h / 2);
          }
        }
        if (step >= 3) {
          // Compare 1/8 vs 1/4
          this.drawHighlightFormula(ctx, '1/8  <  1/4  (plus on coupe, plus c’est petit !)', W / 2, 290, '#f59e0b', p);
        } else {
          this.drawHighlightFormula(ctx, step === 0 ? 'HAUT = parts prises   |   BAS = total parts' : '3 parts coloriées sur 4 = 3/4', W / 2, 290, '#38bdf8', p);
        }
        break;
      }

      case 'decimal_money': {
        this.drawTitle(ctx, 'Comparer 2,5 et 2,35  •  Astuce Euros 💶', 60);
        this.drawBoxCard(ctx, 130, 120, 230, 120, step >= 1 ? '2,50 €' : '2,5', step >= 3 ? '#34d399' : '#38bdf8');
        this.drawBoxCard(ctx, 440, 120, 230, 120, step >= 1 ? '2,35 €' : '2,35', '#94a3b8');
        ctx.fillStyle = '#f59e0b';
        ctx.font = '700 44px "JetBrains Mono", monospace';
        ctx.fillText(step >= 3 ? '>' : 'vs', W / 2, 180);
        if (step >= 2) {
          this.drawHighlightFormula(ctx, '50 centimes > 35 centimes  →  2,5 > 2,35 !', W / 2, 305, '#34d399', p);
        }
        break;
      }

      case 'proportion_unit': {
        this.drawTitle(ctx, 'Proportionnalité  •  Toujours passer par 1 !', 58);
        this.drawBoxCard(ctx, 75, 130, 190, 110, '3 mangas\n= 21 €', '#38bdf8');
        if (step >= 1) {
          this.drawArrow(ctx, 275, 185, 315, 185, '÷3', '#f59e0b');
          this.drawBoxCard(ctx, 325, 130, 170, 110, '1 manga\n= 7 €', '#34d399');
        }
        if (step >= 2) {
          this.drawArrow(ctx, 505, 185, 545, 185, '×5', '#f59e0b');
          this.drawBoxCard(ctx, 555, 130, 185, 110, '5 mangas\n= 35 €', '#8b5cf6');
        }
        if (step >= 3) {
          this.drawHighlightFormula(ctx, 'Diviser pour trouver 1 → puis Multiplier !', W / 2, 308, '#34d399', p);
        }
        break;
      }

      case 'perim_area': {
        this.drawTitle(ctx, 'Périmètre (Clôture) vs Aire (Gazon)', 58);
        const rx = 240, ry = 115, rw = 320, rh = 165;
        if (step >= 2) {
          ctx.fillStyle = `rgba(16, 185, 129, ${0.42 * (step === 2 ? p : 1)})`;
          ctx.fillRect(rx, ry, rw, rh);
          // Grid squares 5x3
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.lineWidth = 1.5;
          for (let i = 1; i < 5; i++) {
            ctx.beginPath(); ctx.moveTo(rx + (rw / 5) * i, ry); ctx.lineTo(rx + (rw / 5) * i, ry + rh); ctx.stroke();
          }
          for (let j = 1; j < 3; j++) {
            ctx.beginPath(); ctx.moveTo(rx, ry + (rh / 3) * j); ctx.lineTo(rx + rw, ry + (rh / 3) * j); ctx.stroke();
          }
        }
        ctx.strokeStyle = step === 1 ? '#f59e0b' : '#38bdf8';
        ctx.lineWidth = step === 1 ? 7 : 3;
        ctx.strokeRect(rx, ry, rw, rh);

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 20px "JetBrains Mono", monospace';
        ctx.fillText('5 m', rx + rw / 2, ry - 16);
        ctx.fillText('3 m', rx - 32, ry + rh / 2);

        if (step === 1) this.drawHighlightFormula(ctx, 'Clôture = 5 + 3 + 5 + 3 = 16 m', W / 2, 325, '#f59e0b', p);
        if (step >= 2) this.drawHighlightFormula(ctx, 'Gazon = 5 × 3 = 15 m²', W / 2, 325, '#34d399', p);
        break;
      }

      case 'shift_ten': {
        this.drawTitle(ctx, '×10, ×100, ÷100  •  Le Tapis Roulant', 60);
        const text = step === 0 ? '3 , 4 5   × 10' : step === 1 ? '3 4 , 5   (1 cran →)' : step === 2 ? '4 5 0   ÷ 100' : '4 , 5 0   (2 crans ←)';
        this.drawHighlightFormula(ctx, text, W / 2, 195, step >= 2 ? '#ec4899' : '#38bdf8', p);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = '600 19px "Lexend", sans-serif';
        ctx.fillText('× = PLUS GRAND (→)     |     ÷ = PLUS PETIT (←)', W / 2, 285);
        break;
      }

      case 'equiv_frac': {
        this.drawTitle(ctx, 'Fractions Équivalentes : 1/2 = 2/4 = 3/6', 58);
        const drawBar = (y, parts, filled, label) => {
          const x = 190, w = 440, h = 48;
          for (let i = 0; i < parts; i++) {
            ctx.fillStyle = i < filled ? '#ec4899' : 'rgba(255,255,255,0.08)';
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 2;
            ctx.fillRect(x + i * (w / parts), y, w / parts, h);
            ctx.strokeRect(x + i * (w / parts), y, w / parts, h);
          }
          ctx.fillStyle = '#f8fafc';
          ctx.font = '700 22px "JetBrains Mono", monospace';
          ctx.fillText(label, 125, y + h / 2);
        };
        drawBar(105, 2, 1, '1/2');
        if (step >= 1) drawBar(175, 4, 2, '2/4');
        if (step >= 3) drawBar(245, 6, 3, '3/6');
        if (step >= 2) this.drawHighlightFormula(ctx, '×2 en haut ET ×2 en bas = même quantité !', W / 2, 330, '#34d399', p);
        break;
      }

      case 'elevator_anim': {
        this.drawTitle(ctx, 'Nombres Relatifs  •  L’Ascenseur', 58);
        const floors = [-4, -3, -2, -1, 0, 1, 2, 3];
        const startX = 110;
        let activeFloor = -3;
        if (step === 1) activeFloor = -3 + 5 * p;
        if (step === 2) activeFloor = 2;
        if (step === 3) activeFloor = -4;

        floors.forEach((f, idx) => {
          const fx = startX + idx * 78;
          const fy = 185;
          ctx.fillStyle = f < 0 ? 'rgba(244,63,94,0.22)' : f === 0 ? 'rgba(245,158,11,0.3)' : 'rgba(16,185,129,0.22)';
          ctx.strokeStyle = f < 0 ? '#f43f5e' : f === 0 ? '#f59e0b' : '#10b981';
          ctx.lineWidth = 2.5;
          roundRect(ctx, fx - 28, fy - 28, 56, 56, 12);
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f8fafc';
          ctx.font = '700 20px "JetBrains Mono", monospace';
          ctx.fillText(f > 0 ? `+${f}` : `${f}`, fx, fy);
        });

        // Moving elevator cabin indicator
        const cabinIdx = activeFloor + 4;
        const cx = startX + cabinIdx * 78;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(cx, 125, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.font = '700 16px sans-serif';
        ctx.fillText('🛗', cx, 126);

        const eq = step < 3 ? '−3 + 5 = +2  (on monte 5 étages)' : '−4 − 2 = −6  (on descend encore !)';
        this.drawHighlightFormula(ctx, eq, W / 2, 295, step < 3 ? '#34d399' : '#f43f5e', p);
        break;
      }

      case 'pemdas_anim': {
        this.drawTitle(ctx, 'Priorités Opératoires  •  La File VIP', 58);
        this.drawBoxCard(ctx, 100, 110, 175, 85, '1. (  )\nLes Bosses', '#f59e0b');
        this.drawBoxCard(ctx, 312, 110, 175, 85, '2. ×  ÷\nLes VIP', '#38bdf8');
        this.drawBoxCard(ctx, 525, 110, 175, 85, '3. +  −\nÀ la fin', '#94a3b8');
        const expr = step < 2 ? '2  +  3 × 4' : step === 2 ? '2  +  12   (3×4 d’abord !)' : '2 + 12 = 14 !';
        this.drawHighlightFormula(ctx, expr, W / 2, 285, step === 3 ? '#34d399' : '#f59e0b', p);
        break;
      }

      case 'xbox_anim': {
        this.drawTitle(ctx, 'Calcul Littéral  •  La Boîte Mystère x', 58);
        const drawXBox = (x, y) => {
          ctx.fillStyle = '#8b5cf6';
          roundRect(ctx, x, y, 64, 64, 14);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.font = '700 28px "JetBrains Mono", monospace';
          ctx.fillText('x', x + 32, y + 34);
        };
        if (step <= 1) {
          drawXBox(140, 135); drawXBox(215, 135);
          ctx.fillStyle = '#f8fafc'; ctx.font = '700 32px monospace'; ctx.fillText('+', 310, 168);
          drawXBox(345, 135); drawXBox(420, 135); drawXBox(495, 135);
          this.drawHighlightFormula(ctx, '2x + 3x  =  5x  (5 boîtes)', W / 2, 285, '#34d399', p);
        } else if (step === 2) {
          drawXBox(200, 135); drawXBox(275, 135);
          ctx.fillStyle = '#f8fafc'; ctx.font = '700 32px monospace'; ctx.fillText('+', 370, 168);
          for (let i = 0; i < 3; i++) {
            ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.arc(430 + i * 38, 168, 14, 0, Math.PI * 2); ctx.fill();
          }
          this.drawHighlightFormula(ctx, '2x + 3 reste 2x + 3 (pas 5x !)', W / 2, 285, '#f59e0b', p);
        } else {
          this.drawHighlightFormula(ctx, 'Si x = 4   →   5x = 5 × 4 = 20 !', W / 2, 210, '#34d399', p);
        }
        break;
      }

      case 'sign_rules': {
        this.drawTitle(ctx, 'Multiplier des Relatifs  •  Règle des Signes', 58);
        this.drawBoxCard(ctx, 110, 115, 260, 110, 'MÊME SIGNE\n(+)×(+) = +\n(−)×(−) = +', '#34d399');
        this.drawBoxCard(ctx, 430, 115, 260, 110, 'SIGNES DIFFÉRENTS\n(+)×(−) = −\n(−)×(+) = −', '#f43f5e');
        if (step >= 3) {
          this.drawHighlightFormula(ctx, '(−3) × (−5)  =  +15 !', W / 2, 295, '#34d399', p);
        }
        break;
      }

      case 'frac_ops': {
        this.drawTitle(ctx, 'Opérations sur les Fractions', 58);
        if (step <= 1) {
          this.drawHighlightFormula(ctx, step === 0 ? '1/2  +  1/4   →   Même découpe !' : '2/4  +  1/4  =  3/4', W / 2, 195, '#38bdf8', p);
          ctx.fillStyle = '#cbd5e1'; ctx.font = '600 18px "Lexend", sans-serif';
          ctx.fillText('On n’additionne JAMAIS les chiffres du bas !', W / 2, 275);
        } else {
          this.drawHighlightFormula(ctx, step === 2 ? '2/3  ×  4/5   →   TOUT DROIT !' : '(2×4) / (3×5)  =  8/15', W / 2, 195, '#34d399', p);
          ctx.fillStyle = '#cbd5e1'; ctx.font = '600 18px "Lexend", sans-serif';
          ctx.fillText('Haut × Haut   et   Bas × Bas !', W / 2, 275);
        }
        break;
      }

      case 'balance_anim': {
        this.drawTitle(ctx, 'Équation 2x + 3 = 11  •  La Balance Magique', 58);
        // Pivot triangle
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.moveTo(W / 2, 235); ctx.lineTo(W / 2 - 28, 285); ctx.lineTo(W / 2 + 28, 285); ctx.closePath(); ctx.fill();
        // Beam
        const wobble = Math.sin(rawT * Math.PI * 2) * 0.02;
        ctx.save();
        ctx.translate(W / 2, 235);
        ctx.rotate(wobble);
        ctx.strokeStyle = '#f8fafc';
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(-210, 0); ctx.lineTo(210, 0); ctx.stroke();

        // Left pan label
        const leftText = step === 0 ? '2x + 3' : step === 1 ? '2x' : 'x';
        const rightText = step === 0 ? '11' : step === 1 ? '8' : '4';
        ctx.fillStyle = '#8b5cf6';
        roundRect(ctx, -230, -68, 150, 56, 12); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.font = '700 24px "JetBrains Mono", monospace';
        ctx.fillText(leftText, -155, -40);

        ctx.fillStyle = '#10b981';
        roundRect(ctx, 80, -68, 150, 56, 12); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillText(rightText, 155, -40);
        ctx.restore();

        const cap = step === 0 ? 'Balance équilibrée : 2x + 3 = 11' : step === 1 ? 'On retire 3 des deux côtés → 2x = 8' : step === 2 ? 'On divise par 2 des deux côtés → x = 4 !' : 'Vérif : 2 × 4 + 3 = 11 ✔';
        this.drawHighlightFormula(ctx, cap, W / 2, 325, '#38bdf8', p);
        break;
      }

      case 'pythagore_anim': {
        this.drawTitle(ctx, 'Pythagore : a² + b² = c²  (Les 3 Carrés)', 54);
        // Right triangle at center
        const tx = 340, ty = 250, a = 78, b = 104;
        // Square on a (left)
        ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
        ctx.fillRect(tx - a, ty - a, a, a); ctx.strokeRect(tx - a, ty - a, a, a);
        ctx.fillStyle = '#f8fafc'; ctx.font = '700 20px monospace';
        ctx.fillText('3² = 9', tx - a / 2, ty - a / 2);

        // Square on b (bottom)
        ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
        ctx.strokeStyle = '#34d399';
        ctx.fillRect(tx, ty, b, b * 0.72); ctx.strokeRect(tx, ty, b, b * 0.72);
        ctx.fillStyle = '#f8fafc';
        ctx.fillText('4² = 16', tx + b / 2, ty + b * 0.36);

        // Triangle itself
        ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx, ty - a); ctx.lineTo(tx + b, ty); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Big square badge on hypotenuse
        const bigFill = step >= 2 ? p : 0.2;
        ctx.fillStyle = `rgba(139, 92, 246, ${0.25 + 0.55 * bigFill})`;
        ctx.strokeStyle = '#a78bfa'; ctx.lineWidth = 3;
        roundRect(ctx, 480, 115, 185, 105, 16); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fff'; ctx.font = '700 22px monospace';
        ctx.fillText(step >= 3 ? 'c² = 25 → c = 5' : '9 + 16 = 25', 572, 168);
        break;
      }

      case 'power_anim': {
        this.drawTitle(ctx, 'Les Puissances  •  Le Bouton Turbo 🚀', 60);
        const txt = step === 0 ? '2³  =  2 × 2 × 2' : step === 1 ? '2³  =  8   (PAS 6 !)' : step === 2 ? '10³  =  1 000  (3 zéros)' : '10⁶  =  1 000 000';
        this.drawHighlightFormula(ctx, txt, W / 2, 200, step === 1 ? '#f59e0b' : '#38bdf8', p);
        break;
      }

      case 'thales_anim': {
        this.drawTitle(ctx, 'Théorème de Thalès  •  Le Zoom Photo 🔍', 58);
        // Large triangle
        ctx.strokeStyle = '#e11d48'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.moveTo(220, 290); ctx.lineTo(580, 290); ctx.lineTo(360, 100); ctx.closePath(); ctx.stroke();
        // Parallel line (small triangle inside)
        ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(290, 195); ctx.lineTo(470, 195); ctx.stroke();
        ctx.fillStyle = '#38bdf8'; ctx.font = '700 18px monospace';
        ctx.fillText('Petit : 3 cm / 4 cm', 380, 175);
        ctx.fillStyle = '#fda4af';
        ctx.fillText(step >= 3 ? 'Grand (×2) : 6 cm / 8 cm' : 'Grand : 6 cm / ? cm', 400, 270);
        if (step >= 1) this.drawHighlightFormula(ctx, 'Coefficient de Zoom = ×2 !', W / 2, 332, '#34d399', p);
        break;
      }

      case 'function_anim': {
        this.drawTitle(ctx, 'Les Fonctions  •  La Machine f(x) = 2x + 1', 58);
        this.drawBoxCard(ctx, 85, 135, 145, 95, step >= 2 ? 'Entrée\nx = 4' : 'Entrée\nx', '#38bdf8');
        this.drawArrow(ctx, 240, 182, 285, 182, '', '#f8fafc');
        this.drawBoxCard(ctx, 295, 120, 210, 125, '🏭 MACHINE f\n×2 puis +1', '#8b5cf6');
        this.drawArrow(ctx, 515, 182, 560, 182, '', '#f8fafc');
        this.drawBoxCard(ctx, 570, 135, 145, 95, step >= 2 ? 'Sortie\nf(4) = 9' : 'Sortie\nf(x)', '#34d399');
        if (step >= 3) this.drawHighlightFormula(ctx, '4 × 2 + 1 = 9   →   f(4) = 9', W / 2, 305, '#34d399', p);
        break;
      }

      case 'percent_anim': {
        this.drawTitle(ctx, 'Soldes −20 % sur 80 €  •  Astuce des 10 %', 58);
        this.drawBoxCard(ctx, 85, 130, 185, 100, 'Prix départ\n80 €', '#94a3b8');
        if (step >= 1) this.drawBoxCard(ctx, 308, 130, 185, 100, '10 % = ÷10\n8 €', '#38bdf8');
        if (step >= 2) this.drawBoxCard(ctx, 530, 130, 185, 100, '20 % = ×2\n−16 €', '#f59e0b');
        if (step >= 3) this.drawHighlightFormula(ctx, '80 € − 16 € = 64 € !', W / 2, 295, '#34d399', p);
        break;
      }

      case 'concept_card': {
        const labels = ['🎯 NOTION DU PROGRAMME', '1️⃣ CONCRET', '2️⃣ IMAGÉ', '3️⃣ FORMULE CLÉ'];
        const colors = ['#38bdf8', '#34d399', '#f59e0b', '#a78bfa'];
        const col = colors[step % 4];
        this.drawTitle(ctx, labels[step % 4], 68);
        const text = params.text || this.lesson.title;
        // Word-wrap into clean lines
        const words = text.split(' ');
        const lines = [];
        let cur = '';
        for (const w of words) {
          if ((cur + ' ' + w).trim().length > 38) {
            lines.push(cur.trim());
            cur = w;
          } else {
            cur = (cur + ' ' + w).trim();
          }
        }
        if (cur) lines.push(cur.trim());
        ctx.save();
        ctx.globalAlpha = Math.max(0.25, p);
        this.drawBoxCard(ctx, 85, 120, W - 170, 200, lines.slice(0, 4).join('\n'), col);
        ctx.restore();
        break;
      }

      default: {
        this.drawTitle(ctx, this.lesson.title, 180);
      }
    }
  }

  drawTitle(ctx, text, y) {
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '700 22px "Fredoka", "Lexend", sans-serif';
    ctx.fillText(text, this.width / 2, y);
  }

  drawHighlightFormula(ctx, text, x, y, color, p) {
    ctx.save();
    ctx.globalAlpha = Math.max(0.25, p);
    ctx.font = '700 26px "JetBrains Mono", monospace';
    const w = Math.max(300, ctx.measureText(text).width + 56);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    roundRect(ctx, x - w / 2, y - 28, w, 56, 16);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = color;
    ctx.fillText(text, x, y + 1);
    ctx.restore();
  }

  drawBoxCard(ctx, x, y, w, h, multilineText, color) {
    ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    roundRect(ctx, x, y, w, h, 16);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 20px "Lexend", sans-serif';
    const lines = multilineText.split('\n');
    lines.forEach((line, i) => {
      const ly = y + h / 2 + (i - (lines.length - 1) / 2) * 28;
      ctx.fillText(line, x + w / 2, ly);
    });
  }

  drawArrow(ctx, x1, y1, x2, y2, label, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 10, y2 - 7);
    ctx.lineTo(x2 - 10, y2 + 7);
    ctx.closePath();
    ctx.fill();
    if (label) {
      ctx.font = '700 18px "JetBrains Mono", monospace';
      ctx.fillText(label, (x1 + x2) / 2, y1 - 18);
    }
  }

  drawArcJump(ctx, x1, x2, y, height, label, color, p) {
    const midX = (x1 + x2) / 2;
    ctx.save();
    ctx.globalAlpha = p;
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.quadraticCurveTo(midX, y - height * 1.6, x2, y);
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = '700 22px "JetBrains Mono", monospace';
    ctx.fillText(label, midX, y - height - 10);
    ctx.restore();
  }
}
