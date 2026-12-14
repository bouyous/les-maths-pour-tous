/**
 * LES MATHS POUR TOUS — Application SPA principale
 */
import { GRADES, LESSONS } from './data/curriculum.js';
import { audioEngine } from './engine/audio.js';
import { AnimatedLessonPlayer } from './engine/videoPlayer.js';
import { LABS, renderLab } from './engine/interactives.js';
import { renderDiagnosticView } from './engine/diagnostic.js';
import {
  BADGES,
  loadState,
  saveState,
  getRank,
  showToast,
  unlockBadge,
  launchConfetti
} from './engine/gamification.js';

let state = loadState();
let currentView = 'home';
let selectedGrade = 'ALL';
let ulisMode = false;
let searchQuery = '';
let activeLab = 'balance';
let activePlayer = null;
let videoManifest = {};

async function refreshVideoManifest() {
  try {
    const res = await fetch('videos/manifest.json', { cache: 'no-store' });
    if (res.ok) {
      const data = await res.json();
      videoManifest = data.videos || {};
    }
  } catch (_) {
    // Manifest not generated yet
  }
}

const mainEl = document.getElementById('app-main');
const modalEl = document.getElementById('lesson-modal');
const modalTitleEl = document.getElementById('modal-lesson-title');
const modalLevelPillEl = document.getElementById('modal-level-pill');
const modalBodyEl = document.getElementById('modal-lesson-body');

async function init() {
  applyPrefs();
  updateTopbarStats();
  bindGlobalEvents();
  await refreshVideoManifest();
  renderView('home');
}

function applyPrefs() {
  document.documentElement.setAttribute('data-theme', state.prefs.theme);
  document.body.classList.toggle('dys-mode', state.prefs.dys);
  document.body.classList.toggle('focus-mode', state.prefs.focus);
  audioEngine.voiceEnabled = state.prefs.voice;
  audioEngine.setVoiceProfile(state.prefs.voiceProfile || 'remy');
  audioEngine.sfxEnabled = state.prefs.sfx;

  document.querySelectorAll('[data-theme-set]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.themeSet === state.prefs.theme);
  });
  document.querySelectorAll('[data-voice-set]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.voiceSet === (state.prefs.voiceProfile || 'remy'));
  });
  setPressed('toggle-dys-btn', state.prefs.dys);
  setPressed('toggle-voice-btn', state.prefs.voice, state.prefs.voice ? '🔊 Voix active' : '🔇 Voix coupée');
  setPressed('toggle-sfx-btn', state.prefs.sfx, state.prefs.sfx ? '🎵 Sons doux' : '🔕 Sons coupés');
  setPressed('toggle-focus-btn', state.prefs.focus);
}

function setPressed(id, val, label) {
  const el = document.getElementById(id);
  if (!el) return;
  el.setAttribute('aria-pressed', String(val));
  if (label) el.textContent = label;
}

function updateTopbarStats() {
  document.getElementById('xp-count').textContent = `⚡ ${state.xp} XP`;
  document.getElementById('streak-count').textContent = `🔥 ${state.streak}`;
}

function earnXP(amount, reason) {
  state.xp += amount;
  saveState(state);
  updateTopbarStats();
  if (reason) showToast(`+${amount} XP • ${reason}`);
  if (state.xp >= 250) unlockBadge(state, 'xp-250');
}

function getPriorityLessonIds() {
  if (state.diagnostic && Array.isArray(state.diagnostic.results)) {
    const gaps = state.diagnostic.results.filter(r => !r.solid).map(r => r.lessonId);
    if (gaps.length > 0) return gaps;
  }
  // Default curated starter pack for a 4ème ULIS student
  return ['5e-relatifs-addition', 'cm1-fractions-sens', '4e-equations-balance', '4e-pythagore'];
}

function bindGlobalEvents() {
  document.getElementById('nav-home-brand').addEventListener('click', () => renderView('home'));

  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => renderView(btn.dataset.view));
  });

  // Accessibility drawer toggle
  const a11yBtn = document.getElementById('open-a11y-btn');
  const a11yPanel = document.getElementById('a11y-panel');
  a11yBtn.addEventListener('click', () => {
    const isHidden = a11yPanel.classList.toggle('hidden');
    a11yBtn.setAttribute('aria-expanded', String(!isHidden));
  });

  document.querySelectorAll('[data-theme-set]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.prefs.theme = btn.dataset.themeSet;
      saveState(state);
      applyPrefs();
    });
  });

  document.querySelectorAll('[data-voice-set]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.prefs.voiceProfile = btn.dataset.voiceSet;
      saveState(state);
      applyPrefs();
      showToast(`🎙️ Voix sélectionnée : ${btn.textContent.trim()}`);
    });
  });

  document.getElementById('toggle-dys-btn').addEventListener('click', () => {
    state.prefs.dys = !state.prefs.dys;
    saveState(state);
    applyPrefs();
  });

  document.getElementById('toggle-voice-btn').addEventListener('click', () => {
    state.prefs.voice = !state.prefs.voice;
    if (!state.prefs.voice) audioEngine.stopSpeech();
    saveState(state);
    applyPrefs();
  });

  document.getElementById('toggle-sfx-btn').addEventListener('click', () => {
    state.prefs.sfx = !state.prefs.sfx;
    saveState(state);
    applyPrefs();
  });

  document.getElementById('toggle-focus-btn').addEventListener('click', () => {
    state.prefs.focus = !state.prefs.focus;
    saveState(state);
    applyPrefs();
  });

  // Modal close
  document.getElementById('close-modal-btn').addEventListener('click', closeLessonModal);
  modalEl.addEventListener('click', e => {
    if (e.target === modalEl) closeLessonModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !modalEl.classList.contains('hidden')) closeLessonModal();
  });
}

function renderView(view) {
  currentView = view;
  audioEngine.stopSpeech();
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (view === 'home') renderHome();
  else if (view === 'diagnostic') renderDiagnostic();
  else if (view === 'courses') renderCourses();
  else if (view === 'labs') renderLabs();
  else if (view === 'parent') renderParent();
}

/* ==========================================================================
   VIEW 1: HOME
   ========================================================================== */
function renderHome() {
  const rank = getRank(state.xp);
  const priorityIds = getPriorityLessonIds();
  const recommendedLessons = priorityIds.map(id => LESSONS.find(l => l.id === id)).filter(Boolean);

  mainEl.innerHTML = `
    <section class="hero">
      <div>
        <div class="hero-eyebrow">🧠 Neurosciences • Singapour • Japon • Finlande</div>
        <h1>Les maths, ce n’est pas du par cœur. C’est <span>de la logique visuelle</span>.</h1>
        <p class="hero-lead">
          Des mini-cours animés de <strong>18 à 22 secondes</strong>, des laboratoires interactifs à manipuler et un Radar sans stress pour trouver exactement où tu bloques — du <strong>CP à la 3ème</strong>.
        </p>
        <div class="hero-actions">
          <button class="btn btn-primary" id="hero-radar-btn">🎯 Trouver où je bloque (2 min)</button>
          <button class="btn btn-secondary" id="hero-courses-btn">🎬 Voir tous les cours animés</button>
        </div>
      </div>

      <div class="hero-card">
        <div class="hero-rank-row">
          <span class="hero-rank-title">🏅 ${rank.title}</span>
          <span style="font-size:0.85rem;opacity:0.85;">${state.xp} / ${rank.next} XP</span>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width:${rank.pct}%"></div>
        </div>
        <div class="hero-stats">
          <div class="hero-stat">
            <strong>${state.completedLessons.length}/${LESSONS.length}</strong>
            <span>Cours validés</span>
          </div>
          <div class="hero-stat">
            <strong>${state.unlockedBadges.length}/${BADGES.length}</strong>
            <span>Badges</span>
          </div>
          <div class="hero-stat">
            <strong>🔥 ${state.streak}j</strong>
            <span>Série active</span>
          </div>
        </div>
      </div>
    </section>

    <section class="pedagogy-grid" aria-label="Méthodes pédagogiques">
      <div class="pedagogy-card">
        <div class="pedagogy-flag">🇸🇬</div>
        <h3>Méthode de Singapour (CPA)</h3>
        <p>Chaque notion passe par 3 étapes : <strong>Concret</strong> (objet réel) → <strong>Imagé</strong> (schéma en barres) → <strong>Abstrait</strong> (calcul).</p>
      </div>
      <div class="pedagogy-card">
        <div class="pedagogy-flag">🇯🇵</div>
        <h3>Logique Japonaise</h3>
        <p>Comprendre le <em>pourquoi</em> par le découpage visuel et les aires plutôt que subir des formules sans sens.</p>
      </div>
      <div class="pedagogy-card">
        <div class="pedagogy-flag">🇫🇮</div>
        <h3>Bienveillance Finlandaise</h3>
        <p>Zéro chrono stressant, zéro note sanction. Une erreur = un indice immédiat qui crée une nouvelle connexion.</p>
      </div>
      <div class="pedagogy-card">
        <div class="pedagogy-flag">🧠</div>
        <h3>Confort ULIS &amp; DYS</h3>
        <p>Capsules vidéo de 20s, voix off française intégrée, police Lexend, espacement DYS et code couleur constant.</p>
      </div>
    </section>

    <section style="margin-bottom:2.4rem;">
      <div class="section-header">
        <div>
          <h2>🚀 Recommandé pour toi maintenant</h2>
          <p class="section-sub">${state.diagnostic ? 'Basé sur ton Radar personnalisé :' : 'Les 4 super-pouvoirs clés pour débloquer la 4ème rapidement :'}</p>
        </div>
        <button class="btn btn-secondary btn-sm" id="home-all-courses">Tout le programme CP → 3ème →</button>
      </div>
      <div class="lessons-grid">
        ${recommendedLessons.map(l => renderLessonCardHTML(l, true)).join('')}
      </div>
    </section>

    <section class="hero-badges">
      <div class="section-header">
        <div>
          <h2>🏅 Tes Badges de Logique</h2>
          <p class="section-sub">Débloque-les en explorant les cours animés et les laboratoires.</p>
        </div>
      </div>
      <div class="badges-grid">
        ${BADGES.map(b => {
          const ok = state.unlockedBadges.includes(b.id);
          return `
            <div class="badge-card ${ok ? 'unlocked' : ''}">
              <div class="badge-icon">${b.icon}</div>
              <strong>${b.title}</strong>
              <small>${b.desc}</small>
            </div>
          `;
        }).join('')}
      </div>
    </section>
  `;

  document.getElementById('hero-radar-btn').addEventListener('click', () => renderView('diagnostic'));
  document.getElementById('hero-courses-btn').addEventListener('click', () => renderView('courses'));
  document.getElementById('home-all-courses').addEventListener('click', () => renderView('courses'));
  bindLessonCardClicks();
}

/* ==========================================================================
   VIEW 2: DIAGNOSTIC RADAR
   ========================================================================== */
function renderDiagnostic() {
  renderDiagnosticView(
    mainEl,
    state,
    results => {
      state.diagnostic = { date: new Date().toISOString(), results };
      saveState(state);
      earnXP(30, 'Radar terminé !');
      unlockBadge(state, 'radar-done');
    },
    lessonId => openLessonModal(lessonId)
  );
}

/* ==========================================================================
   VIEW 3: COURSES (CP -> 3ème)
   ========================================================================== */
function renderCourses() {
  const priorityIds = getPriorityLessonIds();
  const filtered = LESSONS.filter(l => {
    const matchGrade = selectedGrade === 'ALL' || l.grade === selectedGrade;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      l.title.toLowerCase().includes(q) ||
      l.hook.toLowerCase().includes(q) ||
      l.brique.toLowerCase().includes(q) ||
      l.grade.toLowerCase().includes(q);
    return matchGrade && matchSearch;
  });

  mainEl.innerHTML = `
    <div class="section-header">
      <div>
        <h2>🎬 Programme Officiel &amp; Mini-Cours Animés (CP → 3ème)</h2>
        <p class="section-sub">Sélectionne un niveau ci-dessous. Coche la case <strong>ULIS</strong> à droite pour basculer sur les cours simplifiés et guidés de ce niveau.</p>
      </div>
    </div>

    <div class="filter-bar">
      <input type="search" id="course-search" class="search-input" placeholder="🔎 Chercher une notion (ex: Pythagore, Thalès, fractions, trigonométrie, équation...)" value="${searchQuery}" />
    </div>

    <div class="grade-toolbar">
      <div class="grade-pills">
        ${GRADES.map(g => `
          <button class="grade-pill ${selectedGrade === g.id ? 'active' : ''}" data-grade="${g.id}">${g.label}</button>
        `).join('')}
      </div>

      <label class="ulis-checkbox-card ${ulisMode ? 'checked' : ''}" title="Afficher les versions simplifiées et guidées ULIS pour ce niveau">
        <input type="checkbox" id="ulis-mode-checkbox" ${ulisMode ? 'checked' : ''} />
        <span>♿ ULIS (Cours simplifiés)</span>
      </label>
    </div>

    ${ulisMode ? `
      <div class="ulis-banner">
        <span><strong>♿ Mode ULIS activé</strong> — Tu vois les versions simplifiées, découpées étape par étape et les quiz guidés pour ${selectedGrade === 'ALL' ? 'chaque niveau (CP → 3ème)' : `la classe de <strong>${selectedGrade}</strong>`}.</span>
        <button class="btn btn-secondary btn-sm" id="ulis-banner-off">Revenir au programme standard</button>
      </div>
    ` : ''}

    ${filtered.length === 0
      ? `<div class="card"><p>Aucun cours trouvé pour « ${searchQuery} ». Essaie un autre mot ou clique sur <strong>Tout (CP → 3ème)</strong>.</p></div>`
      : `<div class="lessons-grid">${filtered.map(l => renderLessonCardHTML(l, priorityIds.includes(l.id))).join('')}</div>`
    }
  `;

  document.getElementById('course-search').addEventListener('input', e => {
    searchQuery = e.target.value;
    renderCourses();
    const inp = document.getElementById('course-search');
    inp.focus();
    inp.setSelectionRange(inp.value.length, inp.value.length);
  });

  document.querySelectorAll('.grade-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      selectedGrade = btn.dataset.grade;
      renderCourses();
    });
  });

  document.getElementById('ulis-mode-checkbox').addEventListener('change', e => {
    ulisMode = e.target.checked;
    audioEngine.playPop();
    renderCourses();
  });

  document.getElementById('ulis-banner-off')?.addEventListener('click', () => {
    ulisMode = false;
    renderCourses();
  });

  bindLessonCardClicks();
}

function renderLessonCardHTML(lesson, isPriority = false) {
  const isDone = state.completedLessons.includes(lesson.id);
  const mp4 = videoManifest[lesson.id];
  const displayHook = ulisMode && lesson.ulis?.hook ? lesson.ulis.hook : lesson.hook;
  return `
    <article class="lesson-card ${isDone ? 'completed' : ''} ${isPriority && !isDone ? 'recommended' : ''}" data-lesson-id="${lesson.id}" tabindex="0" role="button">
      <div class="lesson-top">
        <span class="level-tag" style="background:${ulisMode ? '#8b5cf6' : lesson.color}">${lesson.grade}${ulisMode ? ' • ULIS' : ''} • ${lesson.brique}</span>
        <span class="duration-tag">${mp4 ? `🎥 MP4 HD • ${Math.round(mp4.duration)}s` : `🎬 ${lesson.durationSec}s`}</span>
      </div>
      <div class="lesson-title-row">
        <div class="lesson-emoji">${lesson.emoji}</div>
        <div>
          <h3>${lesson.title}</h3>
          <p class="lesson-hook">${displayHook}</p>
        </div>
      </div>
      <div class="lesson-method-pill">${lesson.method}</div>
      <div class="lesson-footer">
        <span class="status-badge ${isDone ? 'done' : isPriority ? 'priority' : ''}">
          ${isDone ? '✅ Maîtrisé (+25 XP)' : isPriority ? '⭐ Prioritaire pour toi' : '▶ Lancer le cours'}
        </span>
        <span class="btn btn-primary btn-sm">Ouvrir →</span>
      </div>
    </article>
  `;
}

function bindLessonCardClicks() {
  document.querySelectorAll('.lesson-card').forEach(card => {
    const open = () => openLessonModal(card.dataset.lessonId);
    card.addEventListener('click', open);
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });
}

/* ==========================================================================
   LESSON MODAL (ANIMATED VIDEO + CPA + NEURO TIP + MICRO-QUIZ)
   ========================================================================== */
async function openLessonModal(lessonId) {
  const lesson = LESSONS.find(l => l.id === lessonId);
  if (!lesson) return;

  await refreshVideoManifest();
  if (activePlayer) activePlayer.destroy();
  audioEngine.stopSpeech();

  const mp4 = videoManifest[lesson.id];
  const activeContent = ulisMode && lesson.ulis ? {
    cpa: lesson.ulis.cpa || lesson.cpa,
    neuroTip: lesson.ulis.neuroTip || lesson.neuroTip,
    quiz: lesson.ulis.quiz || lesson.quiz
  } : {
    cpa: lesson.cpa,
    neuroTip: lesson.neuroTip,
    quiz: lesson.quiz
  };

  modalLevelPillEl.textContent = `${lesson.grade}${ulisMode ? ' • ♿ ULIS Simplifié' : ' • Programme BO'}`;
  modalLevelPillEl.style.background = ulisMode ? '#8b5cf6' : lesson.color;
  modalTitleEl.textContent = `${lesson.emoji} ${lesson.title}`;

  modalBodyEl.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.6rem;">
      <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">
        ${mp4 ? `
          <button class="chip-btn active" id="mode-mp4-btn">🎥 Vidéo MP4 HD (Voix FR • ${Math.round(mp4.duration)}s)</button>
          <button class="chip-btn" id="mode-canvas-btn">⚡ Animation Interactive</button>
        ` : `<span class="duration-tag">⚡ Animation Interactive + Voix FR</span>`}
      </div>
      <label class="ulis-checkbox-card ${ulisMode ? 'checked' : ''}" style="padding:0.35rem 0.8rem;font-size:0.84rem;">
        <input type="checkbox" id="modal-ulis-toggle" ${ulisMode ? 'checked' : ''} />
        <span>♿ Version ULIS simplifiée</span>
      </label>
    </div>
    <div id="lesson-video-mount"></div>

    <div>
      <h3 style="margin-bottom:0.75rem;">🇸🇬 Comprendre en 3 étapes (${ulisMode ? 'Version ULIS guidée' : 'Programme officiel'})</h3>
      <div class="cpa-grid">
        <div class="cpa-step concrete">
          <div class="cpa-step-label">1. Concret (Dans la vraie vie)</div>
          <p>${activeContent.cpa.concrete}</p>
        </div>
        <div class="cpa-step pictorial">
          <div class="cpa-step-label">2. Imagé (Dans ta tête)</div>
          <p>${activeContent.cpa.pictorial}</p>
        </div>
        <div class="cpa-step abstract">
          <div class="cpa-step-label">3. Abstrait (En maths)</div>
          <p><strong>${activeContent.cpa.abstract}</strong></p>
        </div>
      </div>
    </div>

    <div class="neuro-tip-box">
      <div class="neuro-tip-icon">🧠</div>
      <div>
        <strong>Astuce Neurosciences &amp; Orthophonie :</strong>
        <p style="margin:0.2rem 0 0;">${activeContent.neuroTip}</p>
      </div>
    </div>

    ${lesson.labLink ? `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.8rem;padding:0.9rem 1.1rem;border-radius:14px;background:var(--primary-soft);">
        <span>🧪 <strong>Envie de manipuler en direct ?</strong> Teste cette notion dans le Labo Interactif !</span>
        <button class="btn btn-primary btn-sm" id="modal-open-lab-btn">Ouvrir le Labo →</button>
      </div>
    ` : ''}

    <div class="quiz-box" id="lesson-quiz-box"></div>
  `;

  document.getElementById('modal-ulis-toggle').addEventListener('change', e => {
    ulisMode = e.target.checked;
    openLessonModal(lessonId);
  });

  // Mount MP4 video if available, otherwise Animated Canvas Player
  const videoMount = document.getElementById('lesson-video-mount');
  const mountMP4 = () => {
    if (activePlayer) { activePlayer.destroy(); activePlayer = null; }
    videoMount.innerHTML = `
      <div class="video-studio">
        <video id="lesson-mp4-el" controls playsinline preload="auto" style="width:100%;display:block;aspect-ratio:16/9;background:#0b1120;" src="${mp4.file}?v=2">
          Votre navigateur ne supporte pas la lecture vidéo MP4.
        </video>
        <div class="video-controls" style="flex-direction:row;align-items:center;justify-content:space-between;flex-wrap:wrap;">
          <button class="v-btn primary" id="mp4-play-sound-btn">🔊 Lire avec le son (100 %)</button>
          <span style="font-size:0.8rem;color:#cbd5e1;">💡 Astuce son : vérifiez que l’onglet n’est pas muet (ou ouvrez <strong>http://localhost:8080</strong> dans Chrome/Edge).</span>
        </div>
      </div>
    `;
    const vid = document.getElementById('lesson-mp4-el');
    vid.muted = false;
    vid.volume = 1.0;
    document.getElementById('mp4-play-sound-btn').addEventListener('click', () => {
      vid.muted = false;
      vid.volume = 1.0;
      vid.play().catch(() => {});
    });
  };
  const mountCanvas = () => {
    if (activePlayer) { activePlayer.destroy(); activePlayer = null; }
    activePlayer = new AnimatedLessonPlayer(videoMount, lesson);
  };

  if (mp4) {
    mountMP4();
    const mp4Btn = document.getElementById('mode-mp4-btn');
    const canvasBtn = document.getElementById('mode-canvas-btn');
    mp4Btn.addEventListener('click', () => {
      mp4Btn.classList.add('active');
      canvasBtn.classList.remove('active');
      mountMP4();
    });
    canvasBtn.addEventListener('click', () => {
      canvasBtn.classList.add('active');
      mp4Btn.classList.remove('active');
      mountCanvas();
    });
  } else {
    mountCanvas();
  }

  // Read aloud full explanation button using natural neural MP3 (Remy or Vivienne)
  document.getElementById('modal-read-aloud-btn').onclick = () => {
    audioEngine.playLessonAudio(lesson.id, `${lesson.title}. ${activeContent.cpa.concrete}`);
  };

  // Lab jump
  document.getElementById('modal-open-lab-btn')?.addEventListener('click', () => {
    activeLab = lesson.labLink;
    closeLessonModal();
    renderView('labs');
  });

  // Render interactive micro-quiz (adapted to Standard or ULIS)
  renderLessonQuiz(document.getElementById('lesson-quiz-box'), { ...lesson, quiz: activeContent.quiz });

  modalEl.classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function renderLessonQuiz(container, lesson) {
  let qIndex = 0;
  let solvedCount = 0;

  const drawQ = () => {
    if (qIndex >= lesson.quiz.length) {
      const firstTime = !state.completedLessons.includes(lesson.id);
      if (firstTime) {
        state.completedLessons.push(lesson.id);
        saveState(state);
        earnXP(25, `Leçon « ${lesson.grade} » validée !`);
        launchConfetti();
        if (state.completedLessons.length >= 1) unlockBadge(state, 'first-lesson');
        if (state.completedLessons.length >= 5) unlockBadge(state, 'five-lessons');
        const count4e = state.completedLessons.filter(id => id.startsWith('4e-')).length;
        if (count4e >= 3) unlockBadge(state, 'grade-4e');
      } else {
        audioEngine.playSuccess();
      }
      container.innerHTML = `
        <div class="quiz-feedback good" style="margin:0;">
          🎉 <strong>Déclic réussi !</strong> Ton cerveau a verrouillé cette logique (${solvedCount}/${lesson.quiz.length}).
          ${firstTime ? ' <strong>+25 XP gagnés !</strong>' : ''}
          <div style="margin-top:0.8rem;display:flex;gap:0.6rem;flex-wrap:wrap;">
            <button class="btn btn-primary btn-sm" id="quiz-close-done">Continuer mon parcours →</button>
          </div>
        </div>
      `;
      container.querySelector('#quiz-close-done').addEventListener('click', () => {
        closeLessonModal();
        renderView(currentView);
      });
      return;
    }

    const q = lesson.quiz[qIndex];
    container.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.6rem;">
        <strong>⚡ Mini-Défi de Validation (${qIndex + 1}/${lesson.quiz.length})</strong>
        <button class="icon-btn" id="quiz-speak">🔊 Lire</button>
      </div>
      <div class="quiz-question">${q.q}</div>
      <div class="quiz-options">
        ${q.options.map((o, i) => `<button class="quiz-opt-btn" data-idx="${i}">${o}</button>`).join('')}
      </div>
      <div id="quiz-fb"></div>
    `;

    container.querySelector('#quiz-speak').addEventListener('click', () => audioEngine.speak(q.q));
    container.querySelectorAll('.quiz-opt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const fb = container.querySelector('#quiz-fb');
        if (idx === q.answer) {
          btn.classList.add('correct');
          container.querySelectorAll('.quiz-opt-btn').forEach(b => (b.disabled = true));
          solvedCount++;
          audioEngine.playSuccess();
          fb.innerHTML = `
            <div class="quiz-feedback good">
              ✅ Exactement ! Super logique !
              <button class="btn btn-success btn-sm" id="quiz-next-q" style="margin-left:0.8rem;">Question suivante →</button>
            </div>
          `;
          fb.querySelector('#quiz-next-q').addEventListener('click', () => {
            qIndex++;
            drawQ();
          });
        } else {
          btn.classList.add('wrong');
          btn.disabled = true;
          audioEngine.playHint();
          fb.innerHTML = `
            <div class="quiz-feedback hint">
              💡 <strong>Indice bienveillant :</strong> ${q.hint} Essaie encore, tu vas trouver !
            </div>
          `;
        }
      });
    });
  };

  drawQ();
}

function closeLessonModal() {
  if (activePlayer) {
    activePlayer.destroy();
    activePlayer = null;
  }
  audioEngine.stopSpeech();
  modalEl.classList.add('hidden');
  document.body.style.overflow = '';
}

/* ==========================================================================
   VIEW 4: INTERACTIVE LABS
   ========================================================================== */
function renderLabs() {
  mainEl.innerHTML = `
    <div class="section-header">
      <div>
        <h2>🧪 Laboratoires Interactifs (Manipulation CPA)</h2>
        <p class="section-sub">Toucher, déplacer, tester : c’est comme ça que le cerveau retient pour toujours.</p>
      </div>
    </div>

    <div class="labs-tabs">
      ${LABS.map(l => `
        <button class="grade-pill ${activeLab === l.id ? 'active' : ''}" data-lab="${l.id}">${l.label}</button>
      `).join('')}
    </div>

    <div class="lab-stage" id="lab-stage-mount"></div>
  `;

  document.querySelectorAll('[data-lab]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeLab = btn.dataset.lab;
      renderLabs();
    });
  });

  renderLab(document.getElementById('lab-stage-mount'), activeLab, (xp, msg) => {
    earnXP(xp, msg);
    unlockBadge(state, 'lab-master');
  });
}

/* ==========================================================================
   VIEW 5: ESPACE PARENT / ACCOMPAGNANT (ULIS & NEUROSCIENCES)
   ========================================================================== */
function renderParent() {
  const diag = state.diagnostic?.results || null;
  const doneCount = state.completedLessons.length;

  mainEl.innerHTML = `
    <div class="section-header">
      <div>
        <h2>👨‍👩‍👦 Espace Parent &amp; Accompagnant (Spécial 4ème ULIS)</h2>
        <p class="section-sub">Comprendre les blocages de votre fils sans cahier de classe, et l’accompagner en 10 min/jour sans conflit.</p>
      </div>
    </div>

    <div class="cpa-grid" style="margin-bottom:1.5rem;">
      <div class="card">
        <h3>📊 Suivi en direct</h3>
        <p><strong>${doneCount} / ${LESSONS.length}</strong> mini-cours validés</p>
        <p><strong>${state.xp} XP</strong> accumulés • Série de <strong>${state.streak} jour(s)</strong></p>
        <p style="font-size:0.88rem;color:var(--text-muted);margin:0;">Toutes les données restent 100 % privées sur cet appareil.</p>
      </div>

      <div class="card">
        <h3>🎯 Bilan du Radar de blocages</h3>
        ${diag ? `
          <p><strong>${diag.filter(d => d.solid).length}/${diag.length}</strong> briques solides détectées.</p>
          <p style="font-size:0.9rem;">À renforcer : <strong>${diag.filter(d => !d.solid).map(d => d.brique).join(', ') || 'Aucune lacune majeure !'}</strong></p>
        ` : `
          <p>Le Radar n’a pas encore été fait. Lancez-le ensemble (2 min) pour voir instantanément où se situent les blocages CP → 4ème !</p>
          <button class="btn btn-primary btn-sm" id="parent-go-radar">Lancer le Radar →</button>
        `}
      </div>

      <div class="card">
        <h3>🧠 Pourquoi ça fonctionne (ULIS)</h3>
        <p style="font-size:0.9rem;margin:0;">
          Un élève brillant ailleurs mais bloqué en maths souffre presque toujours d’une <strong>brique manquante plus ancienne</strong> (souvent fractions, décimaux ou relatifs) et d’une <strong>anxiété mathématique</strong>. Ici : 0 jugement, capsules de 20s, double codage visuel + audio.
        </p>
      </div>
    </div>

    <div class="card" style="margin-bottom:1.5rem;">
      <h3>⏱️ Protocole « 10 minutes par jour sans conflit » (Neurosciences)</h3>
      <ol style="padding-left:1.3rem;margin:0.6rem 0 0;">
        <li style="margin-bottom:0.5rem;"><strong>Minute 0 à 2 :</strong> Activez son confort préféré (bouton <em>✨ Confort</em> en haut : mode Crème, Espacement DYS, Voix active).</li>
        <li style="margin-bottom:0.5rem;"><strong>Minute 2 à 5 :</strong> Regardez 1 ou 2 mini-cours animés de 20 secondes sur une brique repérée par le Radar. Demandez-lui de vous <em>ré-expliquer l’image</em> avec ses mots (effet protégé : enseigner = retenir à 90 %).</li>
        <li style="margin-bottom:0.5rem;"><strong>Minute 5 à 9 :</strong> Manipulez ensemble le Labo Interactif associé (Balance, Ascenseur, Fractions ou Pythagore).</li>
        <li><strong>Minute 9 à 10 :</strong> Validez le mini-quiz pour déclencher la récompense XP/confettis et arrêtez-vous <strong>sur une réussite</strong> !</li>
      </ol>
    </div>

    <div class="card" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;">
      <div>
        <strong>Réinitialiser la progression sur cet appareil</strong>
        <p style="margin:0;font-size:0.86rem;color:var(--text-muted);">Utile si vous voulez recommencer un nouveau profil à zéro.</p>
      </div>
      <button class="btn btn-secondary btn-sm" id="reset-progress-btn">🗑️ Réinitialiser</button>
    </div>
  `;

  document.getElementById('parent-go-radar')?.addEventListener('click', () => renderView('diagnostic'));
  document.getElementById('reset-progress-btn').addEventListener('click', () => {
    if (confirm('Voulez-vous vraiment remettre les XP, badges et le Radar à zéro ?')) {
      localStorage.removeItem('les_maths_pour_tous_v1');
      state = loadState();
      applyPrefs();
      updateTopbarStats();
      showToast('Progression remise à zéro.');
      renderParent();
    }
  });
}

init();
