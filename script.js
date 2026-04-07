// ========================================
// BRAINGUARD DEMO — SCRIPT.JS
// Interactive state machine + animations
// ========================================

// ─── PARTICLES ───────────────────────────
function createParticles() {
  const container = document.getElementById('bgParticles');
  const colors = ['#00e676', '#00bcd4', '#ff5252', '#ffca28', '#2979ff'];
  for (let i = 0; i < 25; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 1;
    const color = colors[Math.floor(Math.random() * colors.length)];
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      left: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 15 + 10}s;
      animation-delay: ${Math.random() * 10}s;
    `;
    container.appendChild(p);
  }
}
createParticles();

// ─── NAV SCROLL ──────────────────────────
window.addEventListener('scroll', () => {
  const nav = document.getElementById('nav');
  if (window.scrollY > 50) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
});

// ─── HERO PHONE AUTO-CYCLE ───────────────
const heroStates = ['stateNormal', 'stateWarning', 'stateLimit', 'stateOverlay', 'stateCooldown'];
let heroIdx = 0;

function cycleHeroState() {
  document.getElementById(heroStates[heroIdx]).classList.remove('active');
  heroIdx = (heroIdx + 1) % heroStates.length;
  document.getElementById(heroStates[heroIdx]).classList.add('active');
}

setInterval(cycleHeroState, 3000);

// ─── RING ANIMATION (HERO) ───────────────
function animateHeroRing() {
  const ring = document.getElementById('ringProgress');
  const timeEl = document.getElementById('ringTime');
  const totalMs = 30 * 60 * 1000;
  let elapsed = 0;
  const circumference = 2 * Math.PI * 50; // ~314

  setInterval(() => {
    elapsed += 1000;
    if (elapsed > totalMs) elapsed = 0;
    const pct = elapsed / totalMs;
    const offset = circumference * (1 - pct);
    ring.style.strokeDashoffset = offset;

    const remaining = totalMs - elapsed;
    const mins = Math.floor(remaining / 60000);
    const secs = Math.floor((remaining % 60000) / 1000);
    timeEl.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

    if (pct < 0.8) {
      ring.className.baseVal = 'ring-progress ring-green';
    } else if (pct < 1) {
      ring.className.baseVal = 'ring-progress ring-yellow';
    } else {
      ring.className.baseVal = 'ring-progress ring-red';
    }
  }, 1000);
}
animateHeroRing();

// ─── INTERACTIVE DEMO STATE MACHINE ──────
const demoStates = {
  normal: {
    id: 'dsNormal',
    btn: 'btnNormal',
    title: '🟢 Normal State',
    body: 'User sedang menggunakan app dalam grup. Timer berjalan. Accessibility Service aktif di background. Ring hijau menunjukkan sisa waktu hari ini.',
  },
  warning: {
    id: 'dsWarning',
    btn: 'btnWarning',
    title: '🟡 Warning State (80%)',
    body: 'Sudah 24 menit terpakai (80% dari 30 menit). Popup warning muncul dengan timer real-time. Vibrate ringan. App masih bisa dipakai.',
  },
  limit: {
    id: 'dsLimit',
    btn: 'btnLimit',
    title: '🔴 Limit Reached (30 menit)',
    body: 'Limit harian tercapai! Accessibility Service force-close semua app dalam grup. Vibration + sound diputar. Cooldown timer mulai berjalan.',
  },
  overlay: {
    id: 'dsOverlay',
    btn: 'btnOverlay',
    title: '❌ Re-entry → Punishment Overlay',
    body: 'User mencoba buka TikTok/Instagram selagi cooldown. Overlay glass muncul LANGSUNG di atas app. Scroll freeze. Countdown real-time. Tidak nyaman — by design.',
  },
  done: {
    id: 'dsDone',
    btn: 'btnDone',
    title: '✅ Cooldown Selesai',
    body: 'Cooldown habis. Semua state direset. Usage counter kembali ke 0. User bisa pakai app lagi — hingga esok hari.',
  },
};

let currentState = 'normal';

function switchState(stateName) {
  const prev = demoStates[currentState];
  const next = demoStates[stateName];

  document.getElementById(prev.id).classList.remove('active');
  document.getElementById(prev.btn).classList.remove('active');

  document.getElementById(next.id).classList.add('active');
  document.getElementById(next.btn).classList.add('active');

  const desc = document.getElementById('demoDesc');
  desc.style.opacity = '0';
  desc.style.transform = 'translateY(8px)';
  setTimeout(() => {
    document.querySelector('.dd-title').textContent = next.title;
    document.querySelector('.dd-body').textContent = next.body;
    desc.style.opacity = '1';
    desc.style.transform = 'translateY(0)';
  }, 150);
  desc.style.transition = 'all 0.3s ease';

  currentState = stateName;

  // Start overlay countdown animation when entering overlay state
  if (stateName === 'overlay') startGlassCountdown();
}

// Glass countdown animation (demo overlay)
let glassInterval = null;
let glassSeconds = 14 * 60 + 59;

function startGlassCountdown() {
  if (glassInterval) clearInterval(glassInterval);
  glassSeconds = 14 * 60 + 59;
  const circumference = 2 * Math.PI * 30; // ~188

  glassInterval = setInterval(() => {
    if (currentState !== 'overlay') { clearInterval(glassInterval); return; }
    glassSeconds--;
    if (glassSeconds < 0) glassSeconds = 0;

    const mins = Math.floor(glassSeconds / 60);
    const secs = glassSeconds % 60;
    const timeStr = `${mins}:${secs.toString().padStart(2, '0')}`;
    document.getElementById('demoGlassTime').textContent = timeStr;

    const totalSec = 15 * 60;
    const pct = glassSeconds / totalSec;
    const offset = circumference * pct;
    document.getElementById('demoGlassRing').style.strokeDashoffset = offset;
  }, 1000);
}

// ─── COUNTDOWN SIMULATOR ─────────────────
let cdSimInterval = null;
let cdSimRunning = false;
let cdSimSec = 29 * 60 + 59;

function updateCdSimDisplay(secs) {
  const mins = Math.floor(secs / 60);
  const s = secs % 60;
  const el = document.getElementById('cdSimTime');
  const wrap = document.getElementById('cdSimDisplay');
  el.textContent = `${mins}:${s.toString().padStart(2, '0')}`;

  wrap.className = 'cd-sim-display';
  if (secs <= 6 * 60) wrap.classList.add('limit-time');
  else if (secs <= 6 * 60 + 10) wrap.classList.add('warning-time');

  // Auto-switch demo phone state
  const pct = 1 - secs / (30 * 60);
  if (pct >= 1) {
    switchState('limit');
    stopCdSim();
  } else if (pct >= 0.8) {
    if (currentState === 'normal') switchState('warning');
  }
}

function toggleCdSim() {
  const btn = document.getElementById('cdSimBtn');
  if (cdSimRunning) {
    stopCdSim();
  } else {
    cdSimRunning = true;
    btn.textContent = '■ Stop';
    btn.classList.add('running');
    switchState('normal');
    cdSimSec = 29 * 60 + 59;

    cdSimInterval = setInterval(() => {
      cdSimSec--;
      updateCdSimDisplay(cdSimSec);
      if (cdSimSec <= 0) {
        stopCdSim();
        switchState('limit');
        setTimeout(() => switchState('overlay'), 2000);
        setTimeout(() => switchState('done'), 6000);
      }
    }, 100); // 10x speed for demo
  }
}

function stopCdSim() {
  if (cdSimInterval) clearInterval(cdSimInterval);
  cdSimRunning = false;
  cdSimSec = 29 * 60 + 59;
  const btn = document.getElementById('cdSimBtn');
  btn.textContent = '▶ Jalankan Countdown';
  btn.classList.remove('running');
  document.getElementById('cdSimTime').textContent = '29:59';
  document.getElementById('cdSimDisplay').className = 'cd-sim-display';
}

// ─── TAB SWITCHER ─────────────────────────
function switchTab(tab) {
  const panels = { build: 'panelBuild', test: 'panelTest', adb: 'panelADB' };
  const tabs = { build: 'tabBuild', test: 'tabTest', adb: 'tabADB' };

  Object.values(panels).forEach(id => document.getElementById(id).classList.remove('active'));
  Object.values(tabs).forEach(id => document.getElementById(id).classList.remove('active'));

  document.getElementById(panels[tab]).classList.add('active');
  document.getElementById(tabs[tab]).classList.add('active');
}

// ─── SCROLL REVEAL ────────────────────────
const observerOpts = {
  threshold: 0.1,
  rootMargin: '0px 0px -50px 0px',
};

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
      revealObserver.unobserve(entry.target);
    }
  });
}, observerOpts);

document.querySelectorAll('.feature-card, .flow-step, .perm-card, .build-step').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
  revealObserver.observe(el);
});

// ─── SMOOTH ANCHOR SCROLL ────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', (e) => {
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ─── PHONE STATS ANIMATION ───────────────
function animateStat(el, target, suffix='') {
  let current = 0;
  const inc = target / 40;
  const timer = setInterval(() => {
    current = Math.min(current + inc, target);
    el.textContent = Math.round(current) + suffix;
    if (current >= target) clearInterval(timer);
  }, 30);
}

const statObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.stat-num').forEach(el => {
        const text = el.textContent;
        if (text === '30m') return;
        if (text === '5+') { animateStat(el, 5, '+'); }
        if (text === '0') { animateStat(el, 0); }
      });
      statObserver.disconnect();
    }
  });
}, { threshold: 0.5 });

const heroSection = document.querySelector('.hero-stats');
if (heroSection) statObserver.observe(heroSection);

// ─── INIT ─────────────────────────────────
console.log('%c🧠 BrainGuard Demo', 'font-size:20px;font-weight:bold;color:#00e676;');
console.log('%cTake back your focus.', 'font-size:13px;color:#888;');
