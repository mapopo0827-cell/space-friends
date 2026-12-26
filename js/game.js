const ACTS_PER_QUESTION = 3;
const MAX_AFF = 5, INVITE_AT = 3, FRIEND_AT = 3;
const NIGHTS = [3, 5, 7];
const KNOWN_AT = 6;
const PLANET_IDS = Object.keys(PLANETS);
const RES_IDS = Object.keys(RESIDENTS);

let S = null;
let scene = null;
let dlg = null;
let tick = 0, noticeX = 0;
const clears = store.get('clears') || {};

const newState = (master) => ({ master, ch: 0, acts: 0, notice: false, aff: {}, met: {}, home: [], talked: {}, played: {}, items: {}, picked: {}, score: { push: 0, care: 0, lean: 0 }, flags: {}, log: [], tired: false,
  flowers: 0, blooms: [], clock: 0, love: {}, dates: {}, dateCount: 0, spearLost: 0, answered: {}, naka: {}, recalled: {}, heard: false, lied: {},
  lost: null, helped: 0, tickets: 0,
  trip: Date.now(), dug: false, buried: null, napped: -1, dreams: 0, paired: -1, pairAgain: false, nakaDated: -1, ever: 0 });
const save = () => { if (S && !S.done) store.set('save', S); };
const aff = (id) => S.aff[id] || 0;
const master = () => MASTERS[S.master];
const sender = () => (S.ch >= KNOWN_AT ? 'あの人' : 'だれか');
const clearedAny = () => Object.keys(clears).length > 0;
let showAll = false;
const known = store.get('known') || {};
const told = store.get('told') || {};
const UNLOCK_OF = Object.fromEntries(Object.entries(UNLOCKS).flatMap(([k, ids]) => ids.map((id) => [id, k])));
function opened(id) {
  const k = UNLOCK_OF[id];
  return k === 'first' || (k === 'all' ? VOICES.every((v) => clears[v.id]) : !!clears[k]);
}
const present = (id) => showAll || opened(id) || !!(S && S.met[id]);
const fresh = (id) => !showAll && UNLOCK_OF[id] !== 'first' && opened(id) && !known[id];
const locals = (planet) => Object.keys(PLANETS[planet].who).filter(present);
function arrivals() {
  const lines = [];
  for (const p of PLANET_IDS) {
    const came = locals(p).filter((id) => fresh(id) && !told[id]);
    if (!came.length) continue;
    const isNew = came.length === locals(p).length;
    lines.push({ t: isNew ? `見たことのない 星が、光っている。……${PLANETS[p].name}だ。` : `${PLANETS[p].name}に 見慣れない子が いる。` });
    came.forEach((id) => { told[id] = 1; });
  }
  store.set('told', told);
  return lines;
}
const TIPS = {
  map: { t: 'どこかの 星に、おりて みよう。だれか いるかも しれない。' },
  notice: { who: 1, t: '「……だれかの 声だ。答えて あげよう。」' },
  invite: { t: 'なかよく なれた。わたしの星に『さそう』ことが できそうだ。' },
  flower: { who: 1, t: '「だれかに あげたら、よろこぶかな。」' },
};
const tipped = store.get('hint') || (clearedAny() || Object.keys(known).length || store.get('save') ? { map: 1, notice: 1, invite: 1, flower: 1 } : {});
function tip(k) {
  if (tipped[k]) return [];
  tipped[k] = 1; store.set('hint', tipped);
  return [{ ...TIPS[k] }];
}
const chapter = () => (S.ch === 3 && S.tired ? 2 : S.ch);
const isPolite = (id) => id === 'clara' && (chapter() === 3 || chapter() === 4);
const look = (id) => (isPolite(id) ? 'claraPolite' : id);
const A = COARSE ? 'A' : 'Z';
function go(next) { scene = next; setSong(next.song); if (next.enter) next.enter(); }

const VOICE_COLOR = { 緑: '#77e83b', 青: '#4ae8b8' };
function pagesOf(lines, who) {
  return [lines].flat(2).filter(Boolean).map((t) => VOICE_COLOR[t[0]] && t[1] === '「' ? { who, t, color: VOICE_COLOR[t[0]] } : (/^「/.test(t) && who ? { who, t: who + t } : { t }));
}
function say(pages, done) {
  if (!pages.length) return done && done();
  dlg = { pages, i: 0, n: 0, done };
  announce();
}
function announce() { live.textContent = dlg.pages[dlg.i].t; }
function advance(quiet) {
  const len = dlg.pages[dlg.i].t.length;
  if (dlg.n < len && !quiet) { dlg.n = len; return; }
  if (!quiet) beep(520);
  if (++dlg.i < dlg.pages.length) { dlg.n = 0; announce(); return; }
  const done = dlg.done;
  dlg = null;
  if (done) done();
}
const HOLD_AT = 24, HOLD_STEP = 5;
let holding = 0;
function fastForward() {
  if (!dlg || !(held.has('a') || held.has('b'))) { holding = 0; return; }
  if (++holding > HOLD_AT && holding % HOLD_STEP === 0) advance(true);
}
function drawDialog(y = 172) {
  const p = dlg.pages[dlg.i];
  const gap = TEXT_GAP[opt.text];
  if (!gap || holding > HOLD_AT) dlg.n = p.t.length;
  else if (tick % gap === 0 && dlg.n < p.t.length) { dlg.n++; if (dlg.n % (gap === 1 ? 6 : 3) === 0) beep(p.who ? 300 : 200, 0.02, 0.012); }
  box(8, y, 304, 60);
  let left = dlg.n;
  p.lines = p.lines || wrap(p.t, 262);
  p.lines.forEach((l, i) => { text(l.slice(0, Math.max(0, left)), 20, y + 10 + i * 16, p.color || (p.who ? '#fff' : YELLOW)); left -= l.length; });
  if (holding > HOLD_AT) { cursor(288, y + 47); cursor(293, y + 47); }
  else if (dlg.n >= p.t.length && (tick >> 4) & 1) { rect(294, y + 48, 7, 1, '#fff'); rect(295, y + 49, 5, 1, '#fff'); rect(296, y + 50, 3, 1, '#fff'); rect(297, y + 51, 1, 1, '#fff'); }
}

function List(items, onPick, onBack) {
  return {
    i: 0, items, rects: [],
    press(k) {
      if (k === 'up' || k === 'down') { this.i = (this.i + (k === 'up' ? items.length - 1 : 1)) % items.length; beep(440); live.textContent = items[this.i].t; }
      if (k === 'a') { beep(660); onPick(items[this.i], this.i); }
      if (k === 'b' && onBack) onBack();
    },
    tap(x, y) {
      const i = this.rects.findIndex(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
      if (i >= 0) { this.i = i; this.press('a'); }
      return i >= 0;
    },
  };
}

function countAct() { S.acts++; checkNotice(); }
function checkNotice() {
  if (S.acts >= ACTS_PER_QUESTION && !S.notice && !S.tired) { S.notice = true; noticeX = 170; beep(880, 0.12, 0.04); live.textContent = 'しつもんが とどいた'; }
}
function drawNotice() {
  if (S.tired) { box(176, 8, 136, 24); text('わたしの星で 眠ろう', 185, 14, '#a8a0ff'); }
  if (!S.notice) return;
  noticeX = Math.max(0, noticeX - 8);
  const x = 152 + noticeX;
  rect(x, 8, 168, 46, YELLOW); rect(x + 3, 11, 165, 40, '#000');
  if ((tick >> 4) & 1 || noticeX) { rect(x + 10, 18, 12, 12, '#ff3c5a'); rect(x + 15, 20, 2, 5, '#fff'); rect(x + 15, 27, 2, 2, '#fff'); }
  text(sender() + 'から しつもん', x + 28, 17, YELLOW);
  text(COARSE ? 'ここを おす' : 'Q か ここを おす', x + 28, 33);
}
const tapNotice = (x, y) => S.notice && x >= 152 && y >= 4 && y < 58;
function openNotice() { if (S.notice) go(QuestionScene(scene)); }

function TitleScene() {
  const saved = store.get('save');
  let asked = false;
  const items = [];
  if (saved && MASTERS[saved.master]) items.push({ t: 'つづきから', id: 'load' });
  items.push({ t: clearedAny() ? 'つぎの 声を えらぶ' : 'はじめる', id: 'new' });
  if (clearedAny() || Object.keys(known).length) items.push({ t: 'ずかん', id: 'zukan' });
  items.push({ t: OPT_TEXT.title, id: 'option' });
  let ready = !!audio;
  const list = List(items, (it) => {
    if (it.id === 'zukan') return go(ZukanScene(TitleScene));
    if (it.id === 'option') return go(OptionScene(TitleScene));
    if (it.id === 'load') { S = { ...newState(saved.master), ...saved }; if (S.sweet) { bond(S.sweet); S.sweet = null; save(); } const k = onlyOne(S.naka, love); if (k) { const n = bonds[k] || 1; for (const o in bonds) delete bonds[o]; bonds[k] = n; store.set('naka', bonds); } go(MapScene()); }
    else if (saved && !asked) { asked = true; say([{ t: 'とちゅうの 旅が ある。新しく 始めると、その旅は きえる。' }, { t: 'それでも よければ、もういちど えらんでね。' }]); }
    else if (clearedAny()) go(VoiceScene());
    else startRun('kaisha');
  });
  return {
    song: 'title',
    press(k) {
      if (!ready) { ready = true; beep(660, 0.1); if (k === 'a') return; }
      list.press(k);
    },
    tap(x, y) { if (ready) list.tap(x, y); else this.press('a'); },
    draw() {
      stars(90, 4321);
      const line = RES_IDS.filter(present), loop = Math.max(400, line.length * 40);
      line.forEach((id, i) => { const x = (i * loop / line.length + tick * 0.25) % loop; sprite(id, x - 30, 128 - (((tick >> 4) + i) & 1) * 2); });
      rect(0, 128, W, 2, '#7a5cc0');
      ctx.drawImage(textImage('SpaceFriends', '#fff'), 160 - textWidth('SpaceFriends'), 42, (textWidth('SpaceFriends') + 2) * 2, 34);
      if (!ready) { if ((tick >> 5) & 1) text(A + 'を おしてね', 160, 172, YELLOW, 'center'); return; }
      items.forEach((it, i) => { const y = items.length > 3 ? 146 + i * 22 : 160 + i * 24; list.rects[i] = [90, y - 5, 140, 22]; text(it.t, 160, y, list.i === i ? YELLOW : '#fff', 'center'); if (list.i === i) cursor(148 - textWidth(it.t) / 2, y + 3); });
    },
  };
}
function startRun(id) {
  S = newState(id);
  save();
  go(BlackScene([
    'きがつくと、きみは 宇宙に いた。',
    '名前を 思い出そうと したが、そこだけ 空欄だった。',
    clearedAny() ? '……前にも、ここに いた気がする。' : '……まあ、いいか。',
    ...(Object.keys(bonds).length ? ['だれかの 顔が、すこしだけ うかんで、きえた。'] : []),
    '目の前に 船が ある。旅に 出よう。',
  ], () => go(MapScene())));
}
function BlackScene(lines, done) {
  return { song: null, enter() { say(lines.map((t) => ({ t })), done); }, press() {}, draw() { stars(60, 99); sprite('hero', 160, 130, 3); } };
}

function VoiceScene() {
  let note = '';
  const items = VOICES.map((v) => ({ t: v.text, v })), gap = stoneHeard() ? 34 : 40;
  if (stoneHeard()) items.push({ t: STONE_VOICE, v: { stone: true } });
  const list = List(items, (it) => {
    if (it.v.stone) go(StoneScene());
    else if (it.v.master) startRun(it.v.master);
    else note = 'この声は、まだ 遠くて 聞きとれない。';
  }, () => go(TitleScene()));
  return {
    song: null,
    press(k) { note = ''; list.press(k); }, tap: (x, y) => list.tap(x, y),
    draw() {
      stars(50, 3131);
      text('つぎは だれの 声に こたえよう？', 160, 14, '#fff', 'center');
      items.forEach((it, i) => {
        const y = 36 + i * gap, on = list.i === i, ok = it.v.master || it.v.stone;
        list.rects[i] = [20, y, 280, gap - 4];
        box(20, y, 280, gap - 4, on ? YELLOW : ok ? '#fff' : '#505050');
        if (on) cursor(34, y + gap / 2 - 5);
        text(it.t, 48, y + gap / 2 - 9, on ? YELLOW : ok ? '#fff' : '#808080');
      });
      const { id, master: m, stone } = items[list.i].v;
      text(note || (stone ? (stoneName() ? `${stoneName()}を よんだ 声だ。` : 'きみを よんで いない 声が、まざっている。') : !m ? '' : clears[id] ? `${MASTERS[m].title}　見た 結末 ${clears[id].length} / 4` : 'はじめて 聞く 声だ。'), 160, 212, GRAY, 'center');
    },
  };
}

function MapScene() {
  const spots = [...PLANET_IDS.filter((id) => locals(id).length).map((id) => ({ id, name: PLANETS[id].name, c: PLANETS[id].ground, e: PLANETS[id].edge })), { id: 'home', name: 'わたしの星', c: '#8a5a34', e: '#58c058' }];
  const gap = [0, 0, 100, 92, 74, 62, 50][spots.length];
  const at = spots.map((s, n) => [Math.round(160 + (n - (spots.length - 1) / 2) * gap), n % 2 ? 72 : 114]);
  let i = 0;
  const pick = () => { beep(660); S.at = spots[i].id; go(spots[i].id === 'home' ? HomeScene() : FieldScene(spots[i].id)); };
  return {
    song: null,
    roam: true,
    enter() { i = Math.max(0, spots.findIndex((s) => s.id === S.at)); save(); say([...arrivals(), ...tip('map')]); },
    press(k) {
      if (k === 'left' || k === 'right') { i = (i + (k === 'left' ? spots.length - 1 : 1)) % spots.length; beep(440); live.textContent = spots[i].name; }
      if (k === 'a') pick();
      if (k === 'b') { beep(440); go(ZukanScene(MapScene)); }
      if (k === 'up') { beep(440); go(OptionScene(MapScene)); }
      if (k === 'q') openNotice();
    },
    tap(x, y) {
      if (tapNotice(x, y)) return openNotice();
      if (x > 200 && y > 148 && y < 172) return this.press('up');
      const n = at.findIndex(([a, b]) => Math.hypot(x - a, y - b) < 28);
      if (n >= 0) { if (n === i) pick(); else i = n; }
    },
    draw() {
      stars(110, 4321);
      spots.forEach((s, n) => {
        const [x, y] = at[n];
        for (let a = -16; a < 16; a += 2) for (let b = -16; b < 16; b += 2) { const d = Math.hypot(a + 1, b + 1); if (d < 16) rect(x + a, y + b, 2, 2, d > 13 ? s.e : s.c); }
        if (s.id !== 'home' && locals(s.id).some((r) => fresh(r) && !S.home.includes(r))) { const b = y - 20 - ((tick >> 4) & 1); rect(x + 15, b, 3, 8, YELLOW); rect(x + 15, b + 10, 3, 3, YELLOW); }
        text(s.name, x, y + 22, n === i ? YELLOW : '#fff', 'center');
      });
      sprite('ship', at[i][0], at[i][1] - 18 - ((tick >> 4) & 1) * 2);
      if (S.blooms.length) { drawFlower(16, 24); text('どこかに 咲いている', 26, 12, '#ff8ad8'); }
      if (S.flowers && !toast) text(`デートの花 ${S.flowers}`, 26, S.blooms.length ? 28 : 12);
      const where = S.lost && at[spots.findIndex((s) => s.id === S.lost.p)];
      if (where) sprite('maigo', where[0], where[1] + 8 - ((tick >> 5) & 1));
      const id = spots[i].id;
      const who = id === 'home' ? S.home : locals(id).filter((r) => !S.home.includes(r));
      text('↑：' + OPT_TEXT.title, 308, 156, GRAY, 'right');
      box(8, 172, 304, 60);
      text(spots[i].name, 20, 182, YELLOW);
      text(who.length ? '住人：' + who.map((r) => (S.met[r] ? RESIDENTS[r].short : '？？？')).join('、') : 'だれも いない。', 20, 200);
      text(`← → で えらんで、${A} で おりる　${COARSE ? 'B' : 'X'}：ずかん`, 20, 214, GRAY);
      drawNotice();
    },
  };
}

const FW = 480, FH = 320, SKY = 60;
const grounds = {};
function ground(id) {
  if (grounds[id]) return grounds[id];
  const p = PLANETS[id], [c, g] = makeCanvas(FW, FH);
  const R = (x, y, w, h, col) => rect(x, y, w, h, col, g);
  R(0, 0, FW, FH, '#000');
  stars(90, 77, SKY, g, FW);
  R(0, SKY, FW, FH, p.ground); R(0, SKY, FW, 4, p.edge);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 30; i++) if ((i * 37 + j * 61 + i * j * 13) % 11 === 0) { const x = i * 16 + 5, y = SKY + 12 + j * 16; R(x, y, 3, 1, p.mark); R(x - 1, y + 1, 1, 1, p.mark); R(x + 3, y + 1, 1, 1, p.mark); }
  for (let x = 60; x < FW; x += 4) { const y = 128 + Math.round(Math.sin(x / 50) * 6 + x / 40) * 4; R(x, y, 4, 34, p.path); R(x, y, 4, 4, p.pathEdge); R(x, y + 30, 4, 4, p.pathEdge); }
  for (const [x, y, w] of p.craters) { R(x + 4, y, w - 8, 2, p.mark); R(x, y + 2, w, 8, p.mark); R(x + 4, y + 10, w - 8, 2, p.mark); R(x + 4, y + 3, w - 8, 6, '#14102c'); }
  if (p.stage) { const [x, y] = p.stage; R(x - 40, y - 4, 80, 8, '#f060b0'); R(x - 40, y + 4, 80, 5, '#802060'); }
  return (grounds[id] = c);
}
function drawTree(x, y, p) { rect(x - 2, y - 14, 4, 14, '#7a4a2a'); rect(x - 8, y - 34, 16, 20, p.leaf); rect(x - 12, y - 30, 24, 12, p.leaf); rect(x - 8, y - 32, 4, 4, p.leafHi); }

const dropsOn = (id) => PLANETS[id].items.map((at, n) => ({ key: `${id}-${n}`, at, item: Object.keys(ITEMS)[(S.ch * 2 + n + PLANET_IDS.indexOf(id) * 2) % Object.keys(ITEMS).length] })).filter((d, n) => (n + S.ch) % 2 === 0 && !S.picked[d.key]);

function FieldScene(id) {
  const p = PLANETS[id];
  const hero = { x: p.ship[0] + 6, y: p.ship[1] + 22, step: 0 };
  let cam = [0, 0], near = null;
  let walk = 0;
  const people = () => Object.entries(p.who).filter(([r]) => present(r) && !S.home.includes(r)).map(([r, [x, y]]) => [r, [r === 'kurage' ? x + Math.sin(walk / 100) * 40 : x, y]]);
  const drops = () => dropsOn(id);
  const solid = [
    ...p.trees.map(([x, y]) => [x - 6, y - 8, 12, 8]),
    ...p.craters.map(([x, y, w]) => [x, y, w, 12]),
    [p.ship[0] - 14, p.ship[1] - 12, 28, 12],
  ];
  const blocked = (x, y) => x < 10 || x > FW - 10 || y < SKY + 20 || y > FH - 4
    || solid.some(([a, b, w, h]) => x + 6 > a && x - 6 < a + w && y > b && y - 5 < b + h)
    || people().some(([, [a, b]]) => Math.abs(x - a) < 16 && Math.abs(y - b) < 8);
  function findNear() {
    let best = null, bd = 34;
    const check = (o, x, y) => { const d = Math.hypot(hero.x - x, hero.y - y); if (d < bd) { bd = d; best = { ...o, x, y }; } };
    for (const [r, [x, y]] of people()) check({ type: 'res', id: r, h: IMG[r].height }, x, y);
    check({ type: 'ship', h: 34 }, ...p.ship);
    if (S.lost && S.lost.p === id) check({ type: 'lost', h: IMG.maigo.height }, S.lost.x, S.lost.y);
    for (const f of S.blooms) if (f.p === id) check({ type: 'flower', f, h: 16 }, f.x, f.y);
    for (const d of drops()) check({ type: 'item', d, h: 8 }, ...d.at);
    return best;
  }
  function act() {
    if (!near) return;
    beep(660);
    if (near.type === 'ship') return go(MapScene());
    if (near.type === 'res') return go(TalkScene(near.id, this));
    if (near.type === 'lost') return go(LostScene(this));
    if (near.type === 'flower') {
      S.blooms = S.blooms.filter((f) => f !== near.f); S.flowers++; save();
      return say([{ t: 'デートの花を つんだ。話しかけて『あげる』を えらぶと、だれかを デートに さそえる。' }, ...tip('flower')]);
    }
    const { key, item } = near.d;
    S.picked[key] = 1; S.items[item] = (S.items[item] || 0) + 1; save();
    say([{ t: `${ITEMS[item].name}を ひろった。だれかに あげてみよう。` }]);
  }
  return {
    song: id,
    roam: true,
    press(k) { if (k === 'a') act.call(this); if (k === 'q') openNotice(); },
    tap(x, y) {
      if (tapNotice(x, y)) return openNotice();
      if (near && Math.abs(x + cam[0] - near.x) < 24 && Math.abs(y + cam[1] - near.y + near.h / 2) < 28) act.call(this);
    },
    update() {
      const dx = held.has('right') - held.has('left'), dy = held.has('down') - held.has('up');
      const v = dx && dy ? 1.1 : 1.5;
      if (dx && !blocked(hero.x + dx * v, hero.y)) hero.x += dx * v;
      if (dy && !blocked(hero.x, hero.y + dy * v)) hero.y += dy * v;
      hero.step = dx || dy ? hero.step + 1 : 0;
      near = findNear();
      if (!near || near.id !== 'kurage') walk++;
    },
    draw() {
      cam = [Math.round(Math.min(FW - W, Math.max(0, hero.x - W / 2))), Math.round(Math.min(FH - H, Math.max(0, hero.y - H / 2)))];
      ctx.save(); ctx.translate(-cam[0], -cam[1]);
      ctx.drawImage(ground(id), 0, 0);
      const things = [[p.ship[1], () => sprite('ship', p.ship[0], p.ship[1], 2)]];
      for (const [x, y] of p.trees) things.push([y, () => drawTree(x, y, p)]);
      for (const d of drops()) things.push([d.at[1], () => { const [x, y] = d.at, u = (tick >> 4) & 1; rect(x - 3, y - 7 - u, 6, 6, ITEMS[d.item].color); rect(x - 2, y - 6 - u, 2, 2, '#fff'); }]);
      for (const f of S.blooms) if (f.p === id) things.push([f.y, () => { drawFlower(f.x, f.y); if ((tick >> 4) & 1) { rect(f.x - 7, f.y - 14, 1, 1, '#fff'); rect(f.x + 7, f.y - 7, 1, 1, '#fff'); } }]);
      if (S.lost && S.lost.p === id) things.push([S.lost.y, () => sprite('maigo', S.lost.x + ((tick >> 3) % 12 === 0 ? 1 : 0), S.lost.y)]);
      for (const [r, [x, y]] of people()) things.push([y, () => sprite(look(r), x, y - (r !== 'ishi' && (tick + x >> 5) & 1))]);
      things.push([hero.y, () => sprite('hero', hero.x, hero.y - ((hero.step >> 3) & 1))]);
      things.sort((a, b) => a[0] - b[0]).forEach((t) => t[1]());
      if (near && !dlg) { const y = near.y - near.h - 14 - ((tick >> 4) & 1); rect(near.x - 1, y, 3, 7, YELLOW); rect(near.x - 1, y + 9, 3, 3, YELLOW); }
      ctx.restore();
      const label = near && !dlg ? A + { ship: '：船に のる', res: '：話しかける', lost: '：話しかける', item: '：ひろう', flower: '：花を つむ' }[near.type] : '';
      const w = textWidth(p.name) + 22;
      box(8, 8, w, 24); text(p.name, 19, 14);
      if (label) { const lw = textWidth(label) + 22; box(160 - lw / 2, 210, lw, 24); text(label, 160, 216, '#fff', 'center'); }
      drawNotice();
    },
  };
}

let homeAngle = 0.5;
const homeSlot = (i) => 30 + i * 272 / (RES_IDS.filter(present).length - 1);
function HomeScene() {
  const X = 170, Y = 122, R = 62, slots = RES_IDS.map((_, i) => homeSlot(i)), SHIP = 329;
  const rad = (d) => d * Math.PI / 180;
  const pos = (a) => [X + Math.sin(a) * (R - 1), Y - Math.cos(a) * (R - 1)];
  const gap = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  let near = null, step = 0;
  function act() {
    if (!near) return;
    beep(660);
    if (near === 'house') return go(roofNight() ? RoofScene() : S.tired ? DreamScene() : NakaDreamScene(nakaList()[0]));
    if (near === 'decor') return go(DecorScene());
    go(near === 'ship' ? MapScene() : TalkScene(near, this));
  }
  return {
    song: 'home',
    roam: true,
    press(k) { if (k === 'up' && decorIds().length) { beep(660); return go(DecorScene()); } if (k === 'a') act.call(this); if (k === 'b') go(MapScene()); if (k === 'q') openNotice(); },
    tap(x, y) { if (tapNotice(x, y)) openNotice(); else if (Math.hypot(x - X, y - Y) < 100) act.call(this); },
    update() {
      const d = held.has('right') - held.has('left');
      homeAngle += d * 0.028; step = d ? step + 1 : 0;
      near = null;
      let best = 0.3;
      S.home.forEach((r, i) => { const g = gap(homeAngle, rad(slots[i])); if (g < best) { best = g; near = r; } });
      if (gap(homeAngle, rad(SHIP)) < best) { best = gap(homeAngle, rad(SHIP)); near = 'ship'; }
      if ((S.tired || canNap()) && gap(homeAngle, 0) < best) near = 'house';
      if (!near && decorIds().length && !S.tired) near = 'decor';
    },
    draw() {
      stars(110, 4321);
      for (let y = -R; y < R; y += 2) for (let x = -R; x < R; x += 2) { const d = Math.hypot(x + 1, y + 1); if (d < R) rect(X + x, Y + y, 2, 2, d > R - 5 ? '#58c058' : '#8a5a34'); }
      for (const [x, y, w] of [[-26, -14, 12], [8, 6, 16], [-14, 24, 8], [14, -26, 8]]) { rect(X + x + 2, Y + y, w - 4, 2, '#6a4024'); rect(X + x, Y + y + 2, w, 4, '#6a4024'); rect(X + x + 2, Y + y + 6, w - 4, 2, '#6a4024'); }
      sprite('house', X, Y - R + 2, 2);
      spriteRot('ship', ...pos(rad(SHIP)), rad(SHIP));
      drawDecor(pos);
      S.home.forEach((r, i) => {
        const a = rad(slots[i]), up = R + IMG[look(r)].height + 6;
        spriteRot(look(r), ...pos(a), a);
        if (S.naka[r]) drawNaka(X + Math.sin(a) * up - 6, Y - Math.cos(a) * up - 3);
      });
      const [hx, hy] = pos(homeAngle), up = (step >> 3) & 1;
      spriteRot('hero', hx + Math.sin(homeAngle) * up, hy - Math.cos(homeAngle) * up, homeAngle);
      box(8, 8, 92, decorIds().length ? 57 : 42); if (decorIds().length) text('↑ かざる', 18, 46, GRAY); text('わたしの星', 18, 16); text(`住人 ${S.home.length}人`, 18, 31);
      const label = near === 'house' ? A + (S.tired ? '：家で 眠る' : '：ひるねする') : near === 'ship' ? A + '：船に のる' : near === 'decor' ? A + '：かざりつけ' : near ? `${A}：${RESIDENTS[near].short}と 話す` : S.tired ? '← → で 家の 前へ' : S.home.length ? '← → で ぐるっと 歩く' : 'まだ だれも 住んでいない';
      const w = textWidth(label) + 22; box(160 - w / 2, 212, w, 24); text(label, 160, 218, '#fff', 'center');
      drawNotice();
    },
  };
}

function TalkScene(id, back) {
  const r = RESIDENTS[id];
  const pages = (lines) => pagesOf(lines, r.short);
  const idles = [isPolite(id) ? r.politeIdle : r.idle].flat(), idle = idles[Math.floor(Math.random() * idles.length)];
  const like = (n) => { S.aff[id] = Math.min(MAX_AFF, aff(id) + n); };
  const leave = () => { save(); go(back); };
  let list = null;
  const menu = () => {
    save();
    const items = [{ t: 'はなす', f: talk }, { t: id === 'ishi' ? 'すわる' : 'あそぶ', f: play }, { t: 'あげる', f: gifts }];
    if (!S.home.includes(id) && (aff(id) >= INVITE_AT || faint(id))) items.push({ t: 'さそう', f: invite });
    if (S.home.includes(id) && (S.tickets || showAll) && !isPolite(id)) items.push({ t: 'おでかけ', f: () => go(PlayMenuScene(id, () => TalkScene(id, back))) });
    if (canPair(id)) items.splice(1, 0, { t: 'ないしょ話', f: () => go(PairScene(id, () => TalkScene(id, back))) });
    if (canNakaDate(id)) items.splice(2, 0, { t: 'デート', f: nakaDate });
    if (boxReady(id)) items.push({ t: 'たからばこ', f: () => go(BoxScene(id, () => TalkScene(id, back))) });
    items.push({ t: 'またね', f: leave });
    list = List(items, (it) => it.f(), leave);
    if (items.some((it) => it.f === invite)) say(tip('invite'));
  };
  function talk() {
    const first = !S.talked[id];
    if (first) { S.talked[id] = 1; like(1); }
    say([...pages(r.talk[Math.min(chapter(), r.talk.length - 1)]), ...rumor(id), ...decorGift(id)], () => { if (first) countAct(); menu(); });
  }
  function nakaDate() {
    if (S.nakaDated === S.ch && !showAll) return say([{ t: 'きょうは もう デートを した。つぎの 質問に 答えたら、また 行こう。' }, { t: '（デートの花を わたせば、いつでも 行ける。）' }], menu);
    say([{ t: 'わたしの星に 咲いた 花を、1本 もって いこう。' }, { t: `${r.short}と、デートの 約束を した！` }], () => startDate(id, () => TalkScene(id, back), true));
  }
  function play() {
    if (S.played[id]) return say([{ t: '今日は もう じゅうぶん あそんだ。' }], menu);
    S.played[id] = 1; like(1);
    say(pages(isPolite(id) ? r.politePlay : r.play), () => { countAct(); menu(); });
  }
  function gifts() {
    const have = Object.keys(ITEMS).filter((k) => S.items[k]);
    const flowers = S.flowers || (showAll ? 1 : 0);
    if (!have.length && !flowers) return say([{ t: 'あげる物が ない。星を 歩くと 落ちている。' }], menu);
    const items = [...have.map((k) => ({ t: `${ITEMS[k].name} ${S.items[k]}`, k })), ...(flowers ? [{ t: `デートの花 ${flowers}`, date: 1 }] : []), { t: 'やめる' }];
    list = List(items, (it) => {
      if (it.date) {
        if (isPolite(id)) return say(pages(['「おそれいりますが、デートの ご案内は できません。」', '花は、そっと 返された。']), menu);
        return say([{ t: `${r.short}は、花を 見て 目を まるくした。` }, { t: 'デートの 約束を した！' }], () => startDate(id, () => TalkScene(id, back)));
      }
      if (!it.k) return menu();
      if (!--S.items[it.k]) delete S.items[it.k];
      const love = r.likes === it.k && !isPolite(id);
      like(love ? 2 : 1); if (love) mark('like', id);
      say(pages([isPolite(id) ? r.politeGift : love ? r.love : r.gift]), () => { countAct(); menu(); });
    }, menu);
  }
  function invite() {
    S.home.push(id);
    say([...pages([r.invite]), { t: `${r.short}が きみの星に 引っこした！` }], () => { back = HomeScene(); homeAngle = (homeSlot(S.home.length - 1) - 6) * Math.PI / 180; S.at = 'home'; menu(); });
  }
  return {
    song: back.song,
    enter() {
      S.met[id] = 1; known[id] = 1; store.set('known', known);
      const lied = S.lied[id];
      if (!lied) {
        const memory = recall(id);
        if (memory.length) return say(memory, menu);
        if (!list) menu();
        return;
      }
      delete S.lied[id];
      say([{ t: `${r.short}は まだ すこし うたがって いる。${RESIDENTS[lied].short}は 呼んで いなかった らしい。` }], menu);
    },
    press(k) { if (list) list.press(k); }, tap: (x, y) => list && list.tap(x, y),
    draw() {
      stars(40, 1234, 130);
      sprite(look(id), !dlg && list && list.items.length > 7 ? 146 : 160, 134 - ((tick >> 5) & 1 && id !== 'ishi' ? 2 : 0), 4);
      text(r.name, 12, 10);
      for (let i = 0; i < MAX_AFF; i++) heart(13 + i * 8, 28, i < aff(id));
      if (S.dates[id] || faint(id)) { text('ナカヨシ度', 12, 40, '#ff8ad8'); for (let i = 0; i < MAX_LOVE / 2; i++) heart(78 + i * 8, 44, i < Math.floor(love(id) / 2)); }
      if (S.naka[id]) { drawNaka(13, 60); text('ナカヨシ', 30, 57, '#ff8ad8'); } else if (faint(id)) text('……なつかしい', 12, 57, GRAY);
      if (dlg || !list) return;
      box(8, 140, 196, 92);
      wrap(idle, 172).forEach((l, i) => text(l, 20, 152 + i * 18, YELLOW));
      const step = Math.max(15, Math.min(19, Math.floor(80 / list.items.length)));
      const top = Math.min(140, 220 - list.items.length * step);
      box(210, top, 102, 232 - top);
      list.items.forEach((it, i) => { const y = top + 8 + i * step; list.rects[i] = [210, y - 2, 102, step]; text(it.t, 232, y, list.i === i ? YELLOW : '#fff'); if (list.i === i) cursor(220, y + 3); });
    },
  };
}

function QuestionScene(back) {
  const q = master().questions[S.ch];
  const opts = q.opts.map((o) => (o.alt && aff(o.alt.who) >= FRIEND_AT ? { ...o, ...o.alt, learned: o.alt.who } : o));
  let reply = null;
  const list = List(opts, (o, n) => {
    (S.log = S.log || [])[S.ch] = { n, learned: !!o.learned };
    S.score[o.k]++;
    if (o.flag) S.flags[o.flag] = 1;
    reply = o;
    say([{ who: 1, t: o.r }], () => {
      S.ch++; S.acts = 0; S.notice = false; S.talked = {}; S.played = {}; S.picked = {};
      if (S.ch < master().questions.length) bloom();
      if (LOST_AT.includes(S.ch)) getLost();
      save();
      if (S.ch >= master().questions.length) return go(EndingScene());
      if (NIGHTS.includes(S.ch)) {
        S.tired = true; save();
        return say([{ who: 1, t: '「つかれてきた。そろそろ 家に 帰って 眠ろうかな。」' }], () => go(back));
      }
      say([{ t: '通知が きえた。旅を つづけよう。' }], () => go(back));
    });
  }, () => go(back));
  return {
    enter() { live.textContent = q.q; },
    press(k) { if (!reply) list.press(k); }, tap: (x, y) => !reply && list.tap(x, y),
    draw() {
      box(8, 8, 304, 58);
      text(sender() + 'からの しつもん', 20, 17, YELLOW);
      wrap(q.q, 262).forEach((l, i) => text(l, 20, 34 + i * 14));
      sprite('hero', 44, 128, 3);
      wrap(reply ? '「' + reply.t + '」' : '（なんて 返そう……）', 210).forEach((l, i) => text(l, 78, 86 + i * 16, reply ? '#fff' : GRAY));
      if (dlg || reply) return;
      if (opts[list.i].learned) text(`★ ${RESIDENTS[opts[list.i].learned].short}に 習った 言葉`, 78, 110, '#70e0ff');
      opts.forEach((o, i) => {
        const y = 136 + i * 33, on = list.i === i;
        list.rects[i] = [8, y, 304, 29];
        box(8, y, 304, 29, on ? YELLOW : '#fff');
        if (on) cursor(20, y + 11);
        text((o.learned ? '★' : '') + o.t, 32, y + 8, on ? YELLOW : '#fff');
      });
    },
  };
}

function DreamScene() {
  const night = NIGHTS.indexOf(S.ch), d = DREAMS.night[night];
  const line = ([w, t]) => ({ who: w, t: (w === 'y' ? '山田' : '田中') + '「' + t + '」' });
  const review = [];
  for (let c = NIGHTS[night - 1] || 0; c < S.ch; c++) {
    const e = (S.log || [])[c];
    if (!e) continue;
    const o = master().questions[c].opts[e.n], used = e.learned ? o.alt : o;
    review.push({ t: `きみは こう 答えた。「${used.t}」` }, line(['y', used.d[0]]), line(['n', used.d[1]]));
  }
  const sum = night === NIGHTS.length - 1 ? DREAMS.sum[{ free: 'even' }[endingFor(S.score)] || endingFor(S.score)] : [];
  let awake = false;
  return {
    song: null,
    enter() {
      const naka = nakaList();
      say([...(naka.length ? [{ t: `となりの ふとんでは、${RESIDENTS[naka[0]].short}が もう ねている。` }] : []), { t: '家に 帰って、ふとんに 入った。……すぐに 夢を 見た。' }, ...(clearedAny() && d.again || d.before).map(line), ...review, ...sum.map(line), ...d.after.map(line)], () => {
        if (naka.length) return go(NakaDreamScene(naka[0], d.wake));
        awake = true; S.tired = false; homeAngle = 0.3; S.at = 'home';
        say([{ t: d.wake }], () => { save(); go(HomeScene()); checkNotice(); });
      });
    },
    press() {},
    draw() {
      if (awake) { stars(110, 4321); sprite('house', 160, 140, 4); rect(40, 140, 240, 2, '#58c058'); return; }
      rect(0, 0, W, H, '#1c1440');
      stars(60, 555, 120);
      for (let i = 0; i < 9; i++) { const x = ((i * 44 + (tick >> 3)) % 396) - 50, y = 146 + (i % 3) * 5; rect(x, y, 48, 14, '#54489a'); rect(x + 8, y - 6, 28, 6, '#54489a'); rect(x + 14, y - 6, 10, 2, '#8a7cd0'); }
      const who = dlg && dlg.i > 0 ? dlg.pages[dlg.i].who : 0;
      if (!dlg || dlg.i > 0) for (const [w, id, x] of [['y', 'yamada', 74], ['n', 'tanaka', 246]]) sprite(id, x, 112 + Math.round(Math.sin(tick / 30 + x) * 3) - (who === w ? 6 : 0), 3);
      spriteRot('hero', 134, 148, Math.PI / 2, 2);
      text('ｚ', 178, 118 - ((tick >> 4) % 4) * 3, '#a8a0ff');
    },
  };
}

const bestFriend = () => RES_IDS.filter((r) => r !== 'ishi').reduce((a, b) => (aff(b) > aff(a) ? b : a));

function EndingScene() {
  const m = master(), kind = endingFor(S.score), e = m.endings[kind], id = companion(), r = RESIDENTS[id];
  const after = Object.keys(S.flags).map((f) => m.after[f]).filter(Boolean);
  let over = false;
  return {
    song: 'ending',
    enter() {
      say([...e.pages, ...after].map((t) => (/^「/.test(t) ? { who: 1, t } : { t })).concat([{ t: `${r.short}が となりに 座った。ふたりで、長いこと 星を 見ていた。` }, ...(S.naka[id] ? [{ t: 'つぎの 旅でも、きっと どこかで 会える。ナカヨシだから。' }] : [])]), () => {
        over = true;
        clears[S.master] = [...new Set([...(clears[S.master] || []), kind])];
        store.set('clears', clears); store.del('save'); S.done = true;
      });
    },
    press(k) { if (over && k === 'a') { S = null; go(VoiceScene()); } },
    tap() { if (over) this.press('a'); },
    draw() {
      stars(110, 808);
      text(`結末：${e.title}`, 160, 24, YELLOW, 'center');
      sprite('hero', 130, 140, 2); sprite(id, 190, 140, 2); rect(60, 140, 200, 2, '#58c058');
      if (over) { text(`${m.title}の 旅　おわり`, 160, 172, '#fff', 'center'); text('こたえた人が ふえると、声も ふえる。', 160, 194, GRAY, 'center'); if ((tick >> 5) & 1) text(A + ' で つぎへ', 160, 216, YELLOW, 'center'); }
    },
  };
}

onPress = (k) => {
  if (k === 'm') { opt.mute = !opt.mute; saveOpt(); return; }
  if (dlg) { if (k === 'a' || k === 'b') advance(); return; }
  scene.press(k);
};
onTap = (x, y) => { if (dlg) advance(); else if (scene.tap) scene.tap(x, y); };

const STEP = 1000 / 60;
let last = performance.now(), rest = 0;
function frame(now) {
  rest = Math.min(rest + now - last, 100);
  last = now;
  let ran = false;
  while (rest >= STEP) { rest -= STEP; tick++; if (scene.update && !dlg) scene.update(); if (S && S.notice && !noticeX && !dlg && scene.roam) say(tip('notice')); fastForward(); dateClock(); ran = true; }
  musicTick();
  if (ran) { rect(0, 0, W, H, '#000'); scene.draw(); if (dlg) drawDialog(); else drawToast(); }
  requestAnimationFrame(frame);
}
function boot() { stoneMark(); go(TitleScene()); last = performance.now(); requestAnimationFrame(frame); }
const UI_TEXT = '緑…←→↑★　、。「」『』あいうえおかがきぎくぐけげこさしじすぜそただちっつづてでとどなにねのはばひふぶへほまみめもやゅよらりるれろわをん中主人今会住作入出前名員声夜夢始宇宙家山帰座引思急新旅日星末来欄歩気物田目眠知社空答結習聞船落葉見言話赤返通遠長青！（）：？ｚ慣子光確認用全槍度生ナカヨシなつかしい恋顔考見分迷子遊楽行足出成功失敗焼岩回残第一二三古箱底手紙入掘当同顔夢続土花咲待合場所走本先物道約束事友達大暗雨足音止終手開始0123456789AZQabcdefghijklmnopqrstuvwxyzSF ';
function start() {
  if (CRISP) return boot();
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=DotGothic16&display=swap';
  const all = [...new Set(JSON.stringify([OPT_TEXT, TIPS, SPEAR_SOFT, MOVE_TEXT.title, RESIDENTS, PLANETS, ITEMS, MASTERS, VOICES, DREAMS, DATE_PLACES, DATE_TOPICS, DATES, BLOCKS, RECALL, RUMOR, LOST, PLAYS, PLAY_LINES, BOX_LINES, NAKA_DREAMS, STONE_VOICE, STONE, PAIR, PAIR_DONE, EVER, EVER_ANSWERS, EVER_OPEN, NAKA_PLACES, NAKA_SPOTS, NAKA_USUAL, '24じかん', ROOF, ROOF_TEXT, DECOR, DECOR_TEXT, String(DecorScene) + ZukanScene + friendNote + decorNote + FriendScene + EndsScene + PlacesScene]))].join('');
  const ready = new Promise((ok) => { link.onload = () => document.fonts.load(FONT, all + UI_TEXT).then(ok, ok); link.onerror = ok; });
  document.head.append(link);
  Promise.race([ready, new Promise((ok) => setTimeout(ok, 3000))]).then(boot);
  ready.then(() => textCache.clear());
}
