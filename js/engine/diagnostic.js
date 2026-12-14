/**
 * Le Radar "Où est le blocage ?" (Diagnostic bienveillant CP -> 4ème)
 * Sans note ni jugement : identifie les briques solides et celles à débloquer en priorité.
 */
import { audioEngine } from './audio.js';

export const DIAGNOSTIC_QUESTIONS = [
  {
    brique: 'Calcul mental & bases',
    level: 'CP / CE1',
    lessonId: 'cp-amis-10',
    q: 'Combien fait 8 + 7 ?',
    options: ['14', '15', '16'],
    answer: 1
  },
  {
    brique: 'Multiplication & Division',
    level: 'CE2',
    lessonId: 'ce2-multiplication-paquets',
    q: 'Combien fait 7 × 8 ?',
    options: ['54', '56', '64'],
    answer: 1
  },
  {
    brique: 'Fractions & Décimaux',
    level: 'CM1 / 6ème',
    lessonId: 'cm1-decimaux',
    q: 'Quel nombre est le PLUS GRAND ?',
    options: ['2,5', '2,35', '2,09'],
    answer: 0
  },
  {
    brique: 'Proportionnalité & Pourcentages',
    level: 'CM2 / 3ème',
    lessonId: 'cm2-proportionnalite',
    q: '3 mangas coûtent 21 €. Combien coûtent 5 mangas ?',
    options: ['30 €', '35 €', '40 €'],
    answer: 1
  },
  {
    brique: 'Nombres Relatifs',
    level: '5ème / 4ème',
    lessonId: '5e-relatifs-addition',
    q: 'Calcule : −3 + 5 = ?',
    options: ['−8', '+2', '−2'],
    answer: 1
  },
  {
    brique: 'Calcul littéral & Priorités',
    level: '5ème / 4ème',
    lessonId: '5e-priorites-pemdas',
    q: 'Calcule : 2 + 3 × 4 = ?',
    options: ['20', '14', '24'],
    answer: 1
  },
  {
    brique: 'Équations & Algèbre',
    level: '4ème',
    lessonId: '4e-equations-balance',
    q: 'Si 2x + 3 = 11, combien vaut x ?',
    options: ['x = 4', 'x = 7', 'x = 5'],
    answer: 0
  },
  {
    brique: 'Géométrie visuelle',
    level: '4ème',
    lessonId: '4e-pythagore',
    q: 'Dans un triangle rectangle de petits côtés 3 et 4, combien vaut le grand côté ?',
    options: ['5', '7', '12'],
    answer: 0
  }
];

export function renderDiagnosticView(container, state, onComplete, onOpenLesson) {
  let step = -1; // -1 = intro, 0..N-1 = questions, N = results
  let answers = [];

  const draw = () => {
    if (step === -1) {
      const hasPrev = state.diagnostic && state.diagnostic.results;
      container.innerHTML = `
        <div class="card radar-card">
          <div style="text-align:center;padding:0.5rem 0 1rem;">
            <div style="font-size:3rem;margin-bottom:0.4rem;">🎯</div>
            <h2>Le Radar « Où est le blocage ? »</h2>
            <p class="section-sub" style="max-width:54ch;margin:0.5rem auto 1.2rem;">
              En <strong>8 questions rapides</strong> (sans chrono et sans note !), on repère exactement quelles briques sont déjà solides dans ton cerveau et lesquelles on va débloquer ensemble en 20 secondes.
            </p>
            <div style="display:flex;gap:0.8rem;justify-content:center;flex-wrap:wrap;">
              <button class="btn btn-primary" id="start-radar-btn">🚀 Lancer le Radar (2 min)</button>
              ${hasPrev ? `<button class="btn btn-secondary" id="view-prev-radar-btn">📊 Voir mon dernier bilan</button>` : ''}
            </div>
          </div>
        </div>
      `;
      container.querySelector('#start-radar-btn').addEventListener('click', () => {
        step = 0;
        answers = [];
        audioEngine.playPop();
        draw();
      });
      container.querySelector('#view-prev-radar-btn')?.addEventListener('click', () => {
        answers = state.diagnostic.results;
        step = DIAGNOSTIC_QUESTIONS.length;
        draw();
      });
      return;
    }

    if (step < DIAGNOSTIC_QUESTIONS.length) {
      const item = DIAGNOSTIC_QUESTIONS[step];
      const dots = DIAGNOSTIC_QUESTIONS.map((_, i) =>
        `<div class="radar-dot ${i < step ? 'done' : i === step ? 'current' : ''}"></div>`
      ).join('');

      container.innerHTML = `
        <div class="card radar-card">
          <div class="radar-progress">${dots}</div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.8rem;">
            <span class="duration-tag">Question ${step + 1} / ${DIAGNOSTIC_QUESTIONS.length} • ${item.brique}</span>
            <button class="icon-btn" id="radar-speak-btn">🔊 Écouter</button>
          </div>
          <div class="quiz-question" style="font-size:1.35rem;margin-bottom:1.3rem;">${item.q}</div>
          <div class="quiz-options">
            ${item.options.map((opt, idx) => `<button class="quiz-opt-btn" data-idx="${idx}">${opt}</button>`).join('')}
          </div>
          <div style="margin-top:1rem;text-align:right;">
            <button class="btn btn-secondary btn-sm" id="radar-idk-btn">🤷 Je ne sais pas encore (c’est OK !)</button>
          </div>
        </div>
      `;

      container.querySelector('#radar-speak-btn').addEventListener('click', () => audioEngine.speak(item.q));
      const submit = isCorrect => {
        answers.push({ brique: item.brique, level: item.level, lessonId: item.lessonId, solid: isCorrect });
        audioEngine.playPop();
        step++;
        if (step === DIAGNOSTIC_QUESTIONS.length) {
          onComplete(answers);
        }
        draw();
      };

      container.querySelectorAll('.quiz-opt-btn').forEach(btn => {
        btn.addEventListener('click', () => submit(Number(btn.dataset.idx) === item.answer));
      });
      container.querySelector('#radar-idk-btn').addEventListener('click', () => submit(false));
      return;
    }

    // Results screen
    const solidCount = answers.filter(a => a.solid).length;
    const gaps = answers.filter(a => !a.solid);

    container.innerHTML = `
      <div class="card radar-card">
        <h2>🧭 Ton Plan de Déblocage Personnalisé</h2>
        <p class="section-sub">
          Tu as déjà <strong>${solidCount} briques solides sur ${answers.length}</strong> !
          ${gaps.length === 0
            ? 'Incroyable, toutes tes bases sont au vert ! Tu peux passer au Mode Boss (4ème & 3ème).'
            : `On a repéré <strong>${gaps.length} brique(s)</strong> à débloquer en priorité. Clique sur une brique orange pour voir son mini-cours animé de 20 secondes !`}
        </p>

        <div class="briques-grid">
          ${answers.map(a => `
            <div class="brique-item ${a.solid ? 'solid' : 'gap'}">
              <div style="font-weight:700;margin-bottom:0.25rem;">${a.solid ? '✅ Solide' : '🔓 À débloquer'} • ${a.level}</div>
              <div style="font-size:0.95rem;font-weight:600;margin-bottom:0.5rem;">${a.brique}</div>
              ${!a.solid ? `<button class="btn btn-primary btn-sm" data-open-lesson="${a.lessonId}">🎬 Voir le cours (20s)</button>` : `<small>Bien joué, cette base est acquise !</small>`}
            </div>
          `).join('')}
        </div>

        <div style="margin-top:1.2rem;display:flex;gap:0.8rem;flex-wrap:wrap;">
          <button class="btn btn-secondary" id="redo-radar-btn">↺ Refaire le Radar</button>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-open-lesson]').forEach(btn => {
      btn.addEventListener('click', () => onOpenLesson(btn.dataset.openLesson));
    });
    container.querySelector('#redo-radar-btn').addEventListener('click', () => {
      step = 0;
      answers = [];
      draw();
    });
  };

  draw();
}
