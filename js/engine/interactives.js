/**
 * Laboratoires Interactifs CPA (Concret -> Imagé -> Abstrait)
 * Permet à l'élève de manipuler activement les maths (engagement actif — Dehaene).
 */
import { audioEngine } from './audio.js';

export const LABS = [
  { id: 'balance', label: '⚖️ Balance à Équations (4ème)', desc: 'Fais la même opération des deux côtés pour isoler x !' },
  { id: 'elevator', label: '🛗 Ascenseur des Relatifs (5ème/4ème)', desc: 'Monte et descends entre −10 et +10 pour maîtriser les signes.' },
  { id: 'fractions', label: '🍰 Atelier Fractions (CM1 → 4ème)', desc: 'Compare deux fractions visuellement avec les barres de Singapour.' },
  { id: 'pythagore', label: '📐 Labo Pythagore (4ème)', desc: 'Modifie les côtés a et b et observe les carrés a² + b² = c².' },
  { id: 'multiply', label: '⚡ Découpage Japonais (CE2/CM1)', desc: 'Découpe une multiplication difficile en deux rectangles faciles.' },
  { id: 'function', label: '🏭 Machine à Fonctions (3ème)', desc: 'Programme une machine f(x) = ax + b et teste des entrées !' }
];

export function renderLab(container, labId, onEarnXP) {
  switch (labId) {
    case 'balance': return renderBalanceLab(container, onEarnXP);
    case 'elevator': return renderElevatorLab(container);
    case 'fractions': return renderFractionsLab(container);
    case 'pythagore': return renderPythagoreLab(container);
    case 'multiply': return renderMultiplyLab(container);
    case 'function': return renderFunctionLab(container);
    default: return renderBalanceLab(container, onEarnXP);
  }
}

/* 1. BALANCE À ÉQUATIONS */
function renderBalanceLab(container, onEarnXP) {
  const puzzles = [
    { a: 2, b: 3, x: 4 },   // 2x + 3 = 11
    { a: 3, b: 2, x: 5 },   // 3x + 2 = 17
    { a: 4, b: 6, x: 3 },   // 4x + 6 = 18
    { a: 2, b: 8, x: 6 }    // 2x + 8 = 20
  ];
  let pIdx = 0;
  let state = { ...puzzles[0], rhs: puzzles[0].a * puzzles[0].x + puzzles[0].b, solved: false };

  const loadPuzzle = idx => {
    pIdx = idx % puzzles.length;
    const p = puzzles[pIdx];
    state = { a: p.a, b: p.b, x: p.x, rhs: p.a * p.x + p.b, solved: false };
    draw();
  };

  const draw = () => {
    const leftStr = `${state.a === 1 ? '' : state.a}x${state.b > 0 ? ` + ${state.b}` : ''}`;
    const isSolved = state.a === 1 && state.b === 0;
    container.innerHTML = `
      <h3>⚖️ La Balance à Équations (4ème)</h3>
      <p class="section-sub">Règle d’or : tout ce que tu fais à gauche, la balance le fait aussi à droite ! Ton but : arriver à <strong>x = ?</strong></p>

      <div class="balance-visual">
        <div class="math-display">${leftStr}  =  ${state.rhs}</div>
        <svg viewBox="0 0 520 190" width="100%" style="max-width:520px;margin-top:1rem;">
          <polygon points="260,120 232,175 288,175" fill="#64748b"/>
          <line x1="70" y1="120" x2="450" y2="120" stroke="#4f46e5" stroke-width="8" stroke-linecap="round"/>
          <rect x="65" y="45" width="165" height="65" rx="14" fill="#8b5cf6"/>
          <text x="147" y="85" text-anchor="middle" fill="#fff" font-size="24" font-weight="700" font-family="JetBrains Mono">${leftStr}</text>
          <rect x="290" y="45" width="165" height="65" rx="14" fill="#10b981"/>
          <text x="372" y="85" text-anchor="middle" fill="#fff" font-size="24" font-weight="700" font-family="JetBrains Mono">${state.rhs}</text>
        </svg>
      </div>

      ${isSolved ? `
        <div class="quiz-feedback good">
          🎉 Bravo ! Tu as isolé <strong>x = ${state.rhs}</strong> ! Vérification réussie.
          <button class="btn btn-primary btn-sm" id="bal-next" style="margin-left:1rem;">Défi suivant →</button>
        </div>
      ` : `
        <div class="lab-controls">
          ${state.b > 0 ? `<button class="btn btn-primary" id="bal-sub">➖ Enlever ${state.b} des deux côtés</button>` : ''}
          ${state.b === 0 && state.a > 1 ? `<button class="btn btn-success" id="bal-div">➗ Diviser par ${state.a} des deux côtés</button>` : ''}
          <button class="btn btn-secondary btn-sm" id="bal-reset">↺ Recommencer</button>
        </div>
      `}
    `;

    container.querySelector('#bal-sub')?.addEventListener('click', () => {
      state.rhs -= state.b;
      state.b = 0;
      audioEngine.playPop();
      draw();
    });
    container.querySelector('#bal-div')?.addEventListener('click', () => {
      state.rhs = state.rhs / state.a;
      state.a = 1;
      audioEngine.playSuccess();
      if (!state.solved) {
        state.solved = true;
        onEarnXP?.(20, 'Équation résolue au Labo !');
      }
      draw();
    });
    container.querySelector('#bal-reset')?.addEventListener('click', () => loadPuzzle(pIdx));
    container.querySelector('#bal-next')?.addEventListener('click', () => loadPuzzle(pIdx + 1));
  };

  draw();
}

/* 2. ASCENSEUR DES RELATIFS */
function renderElevatorLab(container) {
  let start = -3;
  let move = 5;

  const draw = () => {
    const end = Math.max(-10, Math.min(10, start + move));
    const floors = [];
    for (let f = -10; f <= 10; f++) {
      const cls = f < 0 ? 'neg' : f === 0 ? 'zero' : 'pos';
      floors.push(`<div class="floor-cell ${cls} ${f === end ? 'active' : ''}">${f > 0 ? '+' + f : f}</div>`);
    }
    const opStr = `${start} ${move >= 0 ? '+ ' + move : '− ' + Math.abs(move)} = ${end > 0 ? '+' + end : end}`;
    container.innerHTML = `
      <h3>🛗 L’Ascenseur des Nombres Relatifs</h3>
      <p class="section-sub">Déplace les curseurs : un <strong>+</strong> te fait monter à droite, un <strong>−</strong> te fait descendre à gauche.</p>
      <div class="lab-controls">
        <div class="lab-slider-group">
          <label>Étage de départ : <strong>${start}</strong></label>
          <input type="range" id="el-start" min="-8" max="8" value="${start}" />
        </div>
        <div class="lab-slider-group">
          <label>Déplacement : <strong>${move >= 0 ? '+' + move : move}</strong></label>
          <input type="range" id="el-move" min="-6" max="6" value="${move}" />
        </div>
        <div class="math-display">${opStr}</div>
      </div>
      <div class="elevator-track">${floors.join('')}</div>
      <p class="section-sub">💡 Explication : tu pars de <strong>${start}</strong>, puis tu ${move >= 0 ? `montes de <strong>${move}</strong>` : `descends de <strong>${Math.abs(move)}</strong>`} → tu arrives à <strong>${end}</strong>.</p>
    `;
    container.querySelector('#el-start').addEventListener('input', e => { start = Number(e.target.value); draw(); });
    container.querySelector('#el-move').addEventListener('input', e => { move = Number(e.target.value); draw(); });
  };
  draw();
}

/* 3. ATELIER FRACTIONS SINGAPOUR */
function renderFractionsLab(container) {
  let n1 = 1, d1 = 2, n2 = 2, d2 = 4;

  const barHTML = (n, d, fillClass) => {
    let html = '<div class="fraction-bar-wrap">';
    for (let i = 0; i < d; i++) {
      html += `<div class="fraction-slice ${i < n ? fillClass : 'empty'}">${i < n ? `1/${d}` : ''}</div>`;
    }
    return html + '</div>';
  };

  const draw = () => {
    n1 = Math.min(n1, d1);
    n2 = Math.min(n2, d2);
    const v1 = n1 / d1, v2 = n2 / d2;
    const cmp = Math.abs(v1 - v2) < 0.0001 ? '=  (Équivalentes !)' : v1 > v2 ? '>  (La 1ère est plus grande)' : '<  (La 2ème est plus grande)';

    container.innerHTML = `
      <h3>🍰 Atelier Fractions & Barres de Singapour</h3>
      <p class="section-sub">Compare visuellement deux fractions. Regarde comme 1/2 = 2/4 = 3/6 = 4/8 !</p>
      <div class="lab-controls">
        <div class="lab-slider-group">
          <label>Fraction A (Bleu) : <strong>${n1} / ${d1}</strong></label>
          <input type="range" id="f-n1" min="0" max="${d1}" value="${n1}" />
          <input type="range" id="f-d1" min="1" max="10" value="${d1}" />
        </div>
        <div class="lab-slider-group">
          <label>Fraction B (Vert) : <strong>${n2} / ${d2}</strong></label>
          <input type="range" id="f-n2" min="0" max="${d2}" value="${n2}" />
          <input type="range" id="f-d2" min="1" max="10" value="${d2}" />
        </div>
        <div class="math-display">${n1}/${d1}  ${cmp.split(' ')[0]}  ${n2}/${d2}</div>
      </div>
      <strong>Fraction A : ${n1}/${d1} (${Math.round(v1 * 100)} %)</strong>
      ${barHTML(n1, d1, 'filled')}
      <strong>Fraction B : ${n2}/${d2} (${Math.round(v2 * 100)} %)</strong>
      ${barHTML(n2, d2, 'filled-b')}
      <p class="section-sub" style="margin-top:0.8rem;">🎯 Verdict : <strong>${n1}/${d1} ${cmp} ${n2}/${d2}</strong></p>
    `;
    container.querySelector('#f-n1').addEventListener('input', e => { n1 = Number(e.target.value); draw(); });
    container.querySelector('#f-d1').addEventListener('input', e => { d1 = Number(e.target.value); draw(); });
    container.querySelector('#f-n2').addEventListener('input', e => { n2 = Number(e.target.value); draw(); });
    container.querySelector('#f-d2').addEventListener('input', e => { d2 = Number(e.target.value); draw(); });
  };
  draw();
}

/* 4. LABO PYTHAGORE */
function renderPythagoreLab(container) {
  let a = 3, b = 4;
  const draw = () => {
    const a2 = a * a, b2 = b * b, c2 = a2 + b2, c = Math.sqrt(c2);
    const scale = 18;
    const wA = a * scale, wB = b * scale;
    const ox = 180, oy = 180;

    container.innerHTML = `
      <h3>📐 Le Labo Pythagore (a² + b² = c²)</h3>
      <p class="section-sub">Fais bouger les côtés a et b. Teste <strong>a = 3, b = 4</strong> ou <strong>a = 6, b = 8</strong> pour voir tomber des nombres entiers !</p>
      <div class="lab-controls">
        <div class="lab-slider-group">
          <label>Côté a (bleu) : <strong>${a}</strong> (a² = ${a2})</label>
          <input type="range" id="py-a" min="2" max="8" value="${a}" />
        </div>
        <div class="lab-slider-group">
          <label>Côté b (vert) : <strong>${b}</strong> (b² = ${b2})</label>
          <input type="range" id="py-b" min="2" max="8" value="${b}" />
        </div>
        <div class="math-display">${a2} + ${b2} = ${c2}  →  c = ${Number.isInteger(c) ? c : c.toFixed(2)}</div>
      </div>
      <div style="display:flex;justify-content:center;">
        <svg viewBox="0 0 460 340" width="100%" style="max-width:460px;">
          <rect x="${ox - wA}" y="${oy - wA}" width="${wA}" height="${wA}" fill="rgba(56,189,248,0.28)" stroke="#0ea5e9" stroke-width="2.5"/>
          <text x="${ox - wA / 2}" y="${oy - wA / 2 + 5}" text-anchor="middle" font-weight="700" fill="#0284c7">a² = ${a2}</text>
          <rect x="${ox}" y="${oy}" width="${wB}" height="${wB}" fill="rgba(16,185,129,0.28)" stroke="#10b981" stroke-width="2.5"/>
          <text x="${ox + wB / 2}" y="${oy + wB / 2 + 5}" text-anchor="middle" font-weight="700" fill="#059669">b² = ${b2}</text>
          <polygon points="${ox},${oy} ${ox},${oy - wA} ${ox + wB},${oy}" fill="rgba(245,158,11,0.25)" stroke="#f59e0b" stroke-width="3"/>
          <rect x="${ox}" y="${oy - 14}" width="14" height="14" fill="none" stroke="#f59e0b" stroke-width="2"/>
          <text x="${ox + wB / 2 + 25}" y="${oy - wA / 2 - 10}" font-weight="700" fill="#4f46e5" font-size="16">c = ${Number.isInteger(c) ? c : c.toFixed(2)}</text>
        </svg>
      </div>
    `;
    container.querySelector('#py-a').addEventListener('input', e => { a = Number(e.target.value); draw(); });
    container.querySelector('#py-b').addEventListener('input', e => { b = Number(e.target.value); draw(); });
  };
  draw();
}

/* 5. MULTIPLICATION JAPONAISE / DÉCOUPAGE */
function renderMultiplyLab(container) {
  let a = 7, b = 8;
  const draw = () => {
    const part1 = a >= 5 ? 5 : Math.floor(a / 2);
    const part2 = a - part1;
    container.innerHTML = `
      <h3>⚡ Découpage Visuel de la Multiplication</h3>
      <p class="section-sub">Tu oublies une table ? Coupe le premier nombre en <strong>5 + le reste</strong> !</p>
      <div class="lab-controls">
        <div class="lab-slider-group">
          <label>Nombre A : <strong>${a}</strong></label>
          <input type="range" id="m-a" min="3" max="12" value="${a}" />
        </div>
        <div class="lab-slider-group">
          <label>Nombre B : <strong>${b}</strong></label>
          <input type="range" id="m-b" min="2" max="12" value="${b}" />
        </div>
        <div class="math-display">${a} × ${b} = ${a * b}</div>
      </div>
      <div class="cpa-grid">
        <div class="cpa-step concrete">
          <div class="cpa-step-label">Morceau facile 1</div>
          <h4>${part1} × ${b} = ${part1 * b}</h4>
          <p>La table de ${part1} est super simple !</p>
        </div>
        <div class="cpa-step pictorial">
          <div class="cpa-step-label">Morceau facile 2</div>
          <h4>${part2} × ${b} = ${part2 * b}</h4>
          <p>Il ne reste que ${part2} fois ${b}.</p>
        </div>
        <div class="cpa-step abstract">
          <div class="cpa-step-label">On recolle !</div>
          <h4>${part1 * b} + ${part2 * b} = ${a * b}</h4>
          <p>Zéro stress, résultat garanti !</p>
        </div>
      </div>
    `;
    container.querySelector('#m-a').addEventListener('input', e => { a = Number(e.target.value); draw(); });
    container.querySelector('#m-b').addEventListener('input', e => { b = Number(e.target.value); draw(); });
  };
  draw();
}

/* 6. MACHINE À FONCTIONS */
function renderFunctionLab(container) {
  let a = 2, b = 3, x = 4;
  const draw = () => {
    const y = a * x + b;
    container.innerHTML = `
      <h3>🏭 La Machine à Fonctions f(x) = ax + b</h3>
      <p class="section-sub">Choisis la recette de la machine et le nombre x que tu fais entrer.</p>
      <div class="lab-controls">
        <div class="lab-slider-group">
          <label>Multiplicateur a : <strong>×${a}</strong></label>
          <input type="range" id="fn-a" min="-3" max="5" value="${a}" />
        </div>
        <div class="lab-slider-group">
          <label>Ajout b : <strong>${b >= 0 ? '+' + b : b}</strong></label>
          <input type="range" id="fn-b" min="-5" max="8" value="${b}" />
        </div>
        <div class="lab-slider-group">
          <label>Entrée x : <strong>${x}</strong></label>
          <input type="range" id="fn-x" min="-5" max="10" value="${x}" />
        </div>
      </div>
      <div class="cpa-grid" style="align-items:center;text-align:center;">
        <div class="cpa-step concrete">
          <div class="cpa-step-label">1. Entrée (Antécédent)</div>
          <h4>x = ${x}</h4>
        </div>
        <div class="cpa-step pictorial">
          <div class="cpa-step-label">2. Recette Machine</div>
          <h4>${a} × (${x}) ${b >= 0 ? '+ ' + b : '− ' + Math.abs(b)}</h4>
        </div>
        <div class="cpa-step abstract">
          <div class="cpa-step-label">3. Sortie (Image)</div>
          <h4>f(${x}) = ${y}</h4>
        </div>
      </div>
    `;
    container.querySelector('#fn-a').addEventListener('input', e => { a = Number(e.target.value); draw(); });
    container.querySelector('#fn-b').addEventListener('input', e => { b = Number(e.target.value); draw(); });
    container.querySelector('#fn-x').addEventListener('input', e => { x = Number(e.target.value); draw(); });
  };
  draw();
}
