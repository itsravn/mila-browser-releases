const root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion: reduce)');
const scenes = [...document.querySelectorAll('.nt-scene')];
const toast = document.querySelector('.toast');
let sleeping = false;
let toastTimer;

function say(text) {
  toast.textContent = text;
  toast.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('on'), 2600);
}

function setTheme(name) {
  root.dataset.theme = name;
  document.querySelectorAll('[data-set-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.setTheme === name)));
  try { localStorage.setItem('tema', name); } catch { /* depolama kapalı olabilir */ }
}
document.querySelectorAll('[data-set-theme]').forEach((b) => b.addEventListener('click', () => setTheme(b.dataset.setTheme)));
try {
  const saved = localStorage.getItem('tema');
  if (['kor', 'gece', 'zehir', 'buz'].includes(saved)) setTheme(saved);
} catch { /* depolama kapalı olabilir */ }

// Oyun modu: Mila uyur, şehrin ışıkları kısılır
function setGame(on) {
  sleeping = on;
  scenes.forEach((s) => { s.dataset.eyes = on ? 'sleep' : 'open'; });
  moveLids(on ? 1 : 0, 650);
  document.querySelectorAll('[data-game]').forEach((b) => {
    b.setAttribute('aria-pressed', String(on));
    b.dataset.off ??= b.textContent;
    b.textContent = on ? "Mila'yı uyandır" : b.dataset.off;
  });
  say(on ? 'Mila uyudu, oyun senin.' : 'Mila uyandı.');
}
document.querySelectorAll('[data-game]').forEach((b) => b.addEventListener('click', () => {
  setGame(!sleeping);
  // Mila'nın gözleri ekranda değilse (telefon, aşağıdaki düğme) oraya kaydır
  const eye = document.querySelector('.hero .nt-up').getBoundingClientRect();
  if (eye.top < 70 || eye.bottom > innerHeight - 40) {
    scrollBy({ top: eye.top + eye.height / 2 - innerHeight / 2 });
  }
}));
addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.code === 'KeyG') {
    e.preventDefault();
    setGame(!sleeping);
  }
});

// Göz kapakları. CSS'teki "d" özelliği Safari'de çalışmadığı için yollar doğrudan yazılır.
const lids = scenes.map((s) => ({
  ap: s.querySelectorAll('.nt-ap'),
  cover: s.querySelectorAll('.nt-cv'),
  up: s.querySelectorAll('.nt-up'),
  low: s.querySelectorAll('.nt-lo'),
  glow: s.querySelectorAll('.nt-glow'),
}));
let closed = 0; // 0 açık, 1 kapalı
let lidFrame = 0;

function drawLids(k) {
  closed = k;
  const at = (from) => (from + (56 - from) * k).toFixed(1);
  const u = at(-132), w = at(132), u2 = at(-126), w2 = at(126);
  const put = (list, d) => list.forEach((el) => el.setAttribute('d', d));
  for (const l of lids) {
    put(l.ap, `M-93 0C-93 ${u} 93 ${u} 93 0C93 ${w} -93 ${w} -93 0Z`);
    put(l.cover, `M-93 0C-93 -132 93 -132 93 0C93 ${u} -93 ${u} -93 0Z`);
    put(l.up, `M-90 0C-90 ${u2} 90 ${u2} 90 0`);
    put(l.low, `M-90 0C-90 ${w2} 90 ${w2} 90 0`);
    l.glow.forEach((el) => el.setAttribute('opacity', (1 - k).toFixed(2)));
  }
}

function moveLids(target, ms, then) {
  cancelAnimationFrame(lidFrame);
  if (still.matches) {
    drawLids(target);
    then?.();
    return;
  }
  const from = closed;
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / ms));
    drawLids(from + (target - from) * (t * t * (3 - 2 * t)));
    if (t < 1) lidFrame = requestAnimationFrame(step);
    else then?.();
  };
  lidFrame = requestAnimationFrame(step);
}

setInterval(() => {
  if (sleeping || still.matches || document.hidden) return;
  const slow = Math.random() < 0.35;
  moveLids(1, slow ? 380 : 110, () => moveLids(0, slow ? 520 : 200));
}, 5200);

const pupils = scenes.map((s) => [s, [...s.querySelectorAll('.nt-pupil')]]);
let frame = 0;
addEventListener('pointermove', (e) => {
  if (frame || sleeping || still.matches) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    for (const [scene, eyes] of pupils) {
      const box = scene.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) continue;
      const clamp = (v) => Math.max(-1, Math.min(1, v));
      const x = clamp((e.clientX - box.left - box.width / 2) / (innerWidth / 2)) * 18;
      const y = clamp((e.clientY - box.top - box.height * 0.42) / (innerHeight / 2)) * 11;
      eyes.forEach((p) => p.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`));
    }
  });
}, { passive: true });

// Sekmeleri uyutup uyandırma
const awake = document.getElementById('awake');
const suffix = { 0: 'Hepsi uykuda.', 1: "1'i uyanık.", 2: "2'si uyanık.", 3: "3'ü uyanık.", 4: "4'ü uyanık.", 5: "5'i uyanık.", 6: "6'sı uyanık.", 7: "7'si uyanık.", 8: "8'i uyanık.", 9: "9'u uyanık.", 10: "10'u uyanık.", 11: "11'i uyanık.", 12: 'Hepsi uyanık.' };
const tabs = [...document.querySelectorAll('.tab')];
tabs.forEach((tab) => tab.addEventListener('click', () => {
  tab.setAttribute('aria-pressed', String(tab.getAttribute('aria-pressed') !== 'true'));
  awake.textContent = suffix[tabs.filter((t) => t.getAttribute('aria-pressed') === 'true').length];
}));
