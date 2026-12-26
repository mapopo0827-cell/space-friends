const W = 320, H = 240, YELLOW = '#ffd83c', GRAY = '#909090';
const canvas = document.getElementById('screen');
const ctx = canvas.getContext('2d');
const CRISP = /Win/.test(navigator.userAgent);
const Z = CRISP ? 1 : 4;
canvas.width = W * Z; canvas.height = H * Z;
ctx.scale(Z, Z);
ctx.imageSmoothingEnabled = false;
const COARSE = matchMedia('(pointer: coarse)').matches;
const live = document.getElementById('live');

function fit() {
  const wide = COARSE && innerWidth > innerHeight;
  document.body.classList.toggle('wide', wide);
  const s = wide ? Math.min((innerWidth - 310) / W, innerHeight / H) : Math.min(innerWidth / W, (innerHeight - (COARSE ? 210 : 50)) / H);
  const z = s >= 2 && !COARSE ? Math.floor(s) : Math.max(0.8, s);
  canvas.style.width = Math.floor(W * z) + 'px';
  canvas.style.height = Math.floor(H * z) + 'px';
}
addEventListener('resize', fit);
fit();

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingEnabled = false;
  return [c, g];
}
const rect = (x, y, w, h, c, g = ctx) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

const IMG = {};
for (const id in SPRITES) {
  const { px, pal } = SPRITES[id];
  const [c, g] = makeCanvas(px[0].length, px.length);
  px.forEach((row, y) => [...row].forEach((k, x) => { if (k !== '.') rect(x, y, 1, 1, pal[k], g); }));
  IMG[id] = c;
}
function sprite(id, x, y, z = 1, g = ctx) {
  const c = IMG[id];
  g.drawImage(c, Math.round(x - c.width * z / 2), Math.round(y - c.height * z), c.width * z, c.height * z);
}
function spriteRot(id, x, y, a, z = 1) {
  const c = IMG[id];
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.rotate(a);
  ctx.drawImage(c, -c.width * z / 2, -c.height * z + 1, c.width * z, c.height * z);
  ctx.restore();
}

const FONT = CRISP ? '12px "MS Gothic", monospace' : '12px "DotGothic16", "Hiragino Sans", sans-serif';
const [, mg] = makeCanvas(1, 1);
mg.font = FONT;
const textWidth = (s) => Math.ceil(mg.measureText(s).width);
const textCache = new Map();
function textImage(str, color) {
  const key = color + str;
  let c = textCache.get(key);
  if (c) return c;
  let g;
  [c, g] = makeCanvas((textWidth(str) + 2) * Z, 17 * Z);
  g.scale(Z, Z);
  g.font = FONT; g.textBaseline = 'top'; g.fillStyle = color;
  g.fillText(str, 0, 3);
  if (CRISP) {
    const d = g.getImageData(0, 0, c.width, c.height);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0;
    g.putImageData(d, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillRect(0, 0, c.width, c.height);
  }
  if (textCache.size > 600) textCache.clear();
  textCache.set(key, c);
  return c;
}
function text(str, x, y, color = '#fff', align) {
  if (!str) return;
  const w = textWidth(str);
  if (align === 'center') x -= w / 2;
  if (align === 'right') x -= w;
  ctx.drawImage(textImage(str, color), Math.round(x), Math.round(y) - 3, w + 2, 17);
}
function wrap(str, width) {
  const lines = [];
  let line = '';
  for (const ch of str) {
    if (textWidth(line + ch) > width && !'、。」』！？…ー）'.includes(ch)) {
      const cut = line.lastIndexOf(' ');
      if (ch !== ' ' && cut > line.length * 0.5) { lines.push(line.slice(0, cut)); line = line.slice(cut + 1) + ch; }
      else { lines.push(line); line = ch === ' ' ? '' : ch; }
    } else line += ch;
  }
  if (line) lines.push(line);
  return lines;
}

function box(x, y, w, h, color = '#fff') { rect(x, y, w, h, color); rect(x + 3, y + 3, w - 6, h - 6, '#000'); }
function cursor(x, y) { for (let i = 0; i < 4; i++) rect(x + i, y + i, 1, 7 - i * 2, YELLOW); }
function heart(x, y, on) {
  const c = on ? '#ff3c5a' : '#505050';
  rect(x + 1, y, 1, 1, c); rect(x + 3, y, 1, 1, c); rect(x, y + 1, 5, 2, c); rect(x + 1, y + 3, 3, 1, c); rect(x + 2, y + 4, 1, 1, c);
}
function randomFrom(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const starSets = {};
function stars(n, seed, y1 = H, g = ctx, w = W) {
  const key = [n, seed, y1, w].join();
  if (!starSets[key]) { const r = randomFrom(seed); starSets[key] = Array.from({ length: n }, () => [r() * w | 0, r() * y1 | 0, r() > 0.6 ? '#fff' : '#777']); }
  for (const [x, y, c] of starSets[key]) rect(x, y, 1, 1, c, g);
}

const held = new Set();
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', z: 'a', Enter: 'a', ' ': 'a', x: 'b', Escape: 'b', q: 'q', m: 'm' };
let onPress = () => {}, onTap = () => {};
const keyOf = (e) => KEYS[e.key] || KEYS[e.key.toLowerCase()];
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const k = keyOf(e);
  if (!k) return;
  e.preventDefault();
  held.add(k);
  if (!e.repeat) onPress(k);
});
addEventListener('keyup', (e) => held.delete(keyOf(e)));
addEventListener('blur', () => held.clear());
for (const b of document.querySelectorAll('#pad button')) {
  const k = b.dataset.key;
  b.addEventListener('pointerdown', (e) => { e.preventDefault(); b.setPointerCapture(e.pointerId); b.classList.add('on'); held.add(k); onPress(k); });
  for (const n of ['pointerup', 'pointercancel']) b.addEventListener(n, () => { b.classList.remove('on'); held.delete(k); });
}
canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  onTap((e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height);
});

let audio = null;
const wake = () => { if (audio && audio.state !== 'running') audio.resume().catch(() => {}); };
for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, wake, true);
function beep(freq, len = 0.04, vol = 0.03) {
  if (opt.mute) return;
  try {
    audio = audio || new AudioContext();
    if (!opt.se) return;
    vol *= OPT_VOL[opt.se];
    const o = audio.createOscillator(), v = audio.createGain(), t = audio.currentTime;
    o.type = 'square'; o.frequency.value = freq;
    v.gain.setValueAtTime(vol, t); v.gain.linearRampToValueAtTime(0, t + len);
    o.connect(v).connect(audio.destination);
    o.start(t); o.stop(t + len);
  } catch { /* 音が 出せない環境でも 遊べるようにする */ }
}

const store = {
  get(key) { try { return JSON.parse(localStorage.getItem('spacefriends.' + key)); } catch { return null; } },
  set(key, v) { try { localStorage.setItem('spacefriends.' + key, JSON.stringify(v)); } catch { /* 保存できない環境でも遊べるようにする */ } },
  del(key) { try { localStorage.removeItem('spacefriends.' + key); } catch { /* 同上 */ } },
};

const OPT_MAX = 5, OPT_VOL = [0, 0.35, 0.65, 1, 1.35, 1.7];
const TEXT_GAP = [4, 2, 1, 0];
const opt = { music: 3, se: 3, text: 1, mute: false };
{
  const o = store.get('option') || {}, ok = (v, max) => Number.isInteger(v) && v >= 0 && v <= max;
  for (const [k, max] of [['music', OPT_MAX], ['se', OPT_MAX], ['text', TEXT_GAP.length - 1]]) if (ok(o[k], max)) opt[k] = o[k];
  opt.mute = o.mute === true;
}
const saveOpt = () => store.set('option', opt);
