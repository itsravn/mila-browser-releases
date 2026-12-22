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
  scenes.forEach((s) => { s.dataset.eyes = on ? 'sleep' : 'wake'; });
  document.querySelectorAll('[data-game]').forEach((b) => {
    b.setAttribute('aria-pressed', String(on));
    b.dataset.off ??= b.textContent;
    b.textContent = on ? "Mila'yı uyandır" : b.dataset.off;
  });
  say(on ? 'Mila uyudu, oyun senin.' : 'Mila uyandı.');
}
document.querySelectorAll('[data-game]').forEach((b) => b.addEventListener('click', () => {
  setGame(!sleeping);
  // Aşağıdaki düğmeden basılınca Mila görünsün
  if (!b.closest('.hero')) document.getElementById('hero').scrollIntoView();
}));
addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.code === 'KeyG') {
    e.preventDefault();
    setGame(!sleeping);
  }
});

// Göz kırpma ve imleci izleme
scenes.forEach((scene) => {
  scene.addEventListener('animationend', (e) => {
    if (!sleeping && /^nt-up-(wake|blink|slow)$/.test(e.animationName)) scene.dataset.eyes = 'open';
  });
});
setInterval(() => {
  if (sleeping || still.matches || document.hidden) return;
  const state = Math.random() < 0.35 ? 'slow' : 'blink';
  scenes.forEach((s) => { s.dataset.eyes = state; });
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
