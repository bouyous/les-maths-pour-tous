/**
 * Gamification & Persistent State Engine (Dopamine positive, sans pression)
 */
import { audioEngine } from './audio.js';

const STORAGE_KEY = 'les_maths_pour_tous_v1';

export const BADGES = [
  { id: 'first-lesson', icon: '🌟', title: 'Premier Déclic', desc: 'Valider ta 1ère leçon animée' },
  { id: 'radar-done', icon: '🎯', title: 'Explorateur Radar', desc: 'Terminer le Radar de blocages' },
  { id: 'five-lessons', icon: '🔥', title: 'Cerveau en Feu', desc: 'Valider 5 leçons au choix' },
  { id: 'grade-4e', icon: '⚡', title: 'Boss de 4ème', desc: 'Valider 3 leçons de 4ème' },
  { id: 'lab-master', icon: '🧪', title: 'Scientifique CPA', desc: 'Résoudre un défi au Labo' },
  { id: 'xp-250', icon: '🏆', title: 'Architecte Logique', desc: 'Atteindre 250 XP' }
];

export const RANKS = [
  { minXP: 0, title: 'Apprenti Logique', next: 100 },
  { minXP: 100, title: 'Explorateur CPA', next: 250 },
  { minXP: 250, title: 'Architecte des Nombres', next: 500 },
  { minXP: 500, title: 'Maître de la 4ème', next: 800 },
  { minXP: 800, title: 'Boss des Maths', next: 1200 }
];

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return normalizeState(parsed);
    }
  } catch (_) {
    // Fallback to default
  }
  return normalizeState({});
}

function normalizeState(s) {
  const today = new Date().toISOString().slice(0, 10);
  let streak = s.streak || 1;
  if (s.lastVisit && s.lastVisit !== today) {
    const diff = (new Date(today) - new Date(s.lastVisit)) / (1000 * 60 * 60 * 24);
    streak = diff <= 1.5 ? streak + 1 : 1;
  }
  return {
    xp: s.xp || 0,
    streak,
    lastVisit: today,
    completedLessons: Array.isArray(s.completedLessons) ? s.completedLessons : [],
    unlockedBadges: Array.isArray(s.unlockedBadges) ? s.unlockedBadges : [],
    diagnostic: s.diagnostic || null,
    prefs: {
      theme: s.prefs?.theme || 'light',
      voiceProfile: s.prefs?.voiceProfile || 'remy',
      dys: Boolean(s.prefs?.dys),
      voice: s.prefs?.voice !== false,
      sfx: s.prefs?.sfx !== false,
      focus: Boolean(s.prefs?.focus)
    }
  };
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

export function getRank(xp) {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXP) current = r;
  }
  const span = Math.max(1, current.next - current.minXP);
  const pct = Math.min(100, Math.round(((xp - current.minXP) / span) * 100));
  return { ...current, pct };
}

export function showToast(message) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(30px)';
    el.style.transition = 'all 0.25s';
    setTimeout(() => el.remove(), 260);
  }, 3200);
}

export function unlockBadge(state, badgeId) {
  if (state.unlockedBadges.includes(badgeId)) return false;
  const badge = BADGES.find(b => b.id === badgeId);
  if (!badge) return false;
  state.unlockedBadges.push(badgeId);
  saveState(state);
  audioEngine.playFanfare();
  showToast(`🏅 Badge débloqué : ${badge.icon} ${badge.title} !`);
  launchConfetti();
  return true;
}

export function launchConfetti() {
  const canvas = document.getElementById('confetti-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const colors = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];
  const pieces = Array.from({ length: 70 }, () => ({
    x: canvas.width * (0.2 + Math.random() * 0.6),
    y: canvas.height * 0.35,
    vx: (Math.random() - 0.5) * 12,
    vy: -Math.random() * 11 - 4,
    size: 6 + Math.random() * 6,
    color: colors[Math.floor(Math.random() * colors.length)],
    rot: Math.random() * 360,
    vrot: (Math.random() - 0.5) * 12
  }));

  let frames = 0;
  const step = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.35;
      p.rot += p.vrot;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rot * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });
    frames++;
    if (frames < 75) requestAnimationFrame(step);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  requestAnimationFrame(step);
}
