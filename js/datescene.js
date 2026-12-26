const BLOOM_TICKS = 30 * 60 * 60;
const MAX_BLOOMS = 3;
const SPEAR_TICKS = 15 * 60;
const SPEAR_HP = 3;
const SPEAR_EASE = [[1, 0.45], [1.3, 0.38], [1.65, 0.3], [2.1, 0.22]];
const SPEAR_SOFT = '槍が、すこし 小降りに なって きた。';
const BLOCK_RATE = 0.4;
const MAX_LOVE = 6;

let toast = null, toastT = 0;
const toasts = [];
const notify = (t, icon) => toasts.push({ t, icon });
const love = (id) => S.love[id] || 0;
const split = (s) => s.split('|');
const scored = (s) => [+s[0], split(s.slice(1))];

const onlyOne = (o, score) => { const [keep, ...rest] = Object.keys(o).sort((a, b) => score(b) - score(a)); rest.forEach((k) => delete o[k]); return keep; };
const bonds = store.get('naka') || {};
onlyOne(bonds, (k) => bonds[k]);
const nakaList = () => RES_IDS.filter((id) => S.naka[id]);
const faint = (id) => !!bonds[id] && !S.naka[id];
function bond(id) {
  const again = faint(id), first = !Object.keys(bonds).length, r = RESIDENTS[id];
  for (const k in bonds) if (k !== id) delete bonds[k];
  S.naka = { [id]: 1 };
  bonds[id] = (bonds[id] || 0) + 1;
  store.set('naka', bonds); mark('naka', id);
  const moved = !S.home.includes(id);
  if (moved) S.home.push(id);
  return [
    { t: `${r.short}と ${again ? 'また、' : ''}ナカヨシに なった！` },
    ...(first ? [{ t: 'ナカヨシ。友達とも、恋人とも、すこし ちがう。' }, { t: '生まれかわっても、すこしだけ おぼえて いる。ひとりとだけの つながりだ。' }] : []),
    { t: moved ? `${r.short}が 引っこして きた。きょうから いっしょに 住む。` : `${r.short}と、おなじ 家で くらす ことに なった。` },
  ];
}
function recall(id) {
  if (!faint(id) || S.recalled[id] || isPolite(id)) return [];
  S.recalled[id] = 1;
  S.love[id] = Math.max(2, love(id));
  S.aff[id] = Math.min(MAX_AFF, aff(id) + 1);
  return [...pagesOf(split(RECALL[id]), RESIDENTS[id].short), { t: `${RESIDENTS[id].short}は、きみのことを すこしだけ おぼえて いる ようだ。` },
    ...(olderBox().length ? [{ t: 'そういえば、わたしの星に なにか うめた 気がする。……いっしょに 住んだら、さがして みよう。' }] : [])];
}
function rumor(id) {
  if (S.heard || !RUMOR[id] || isPolite(id) || Object.keys(bonds).length || Object.keys(S.met).length < 2) return [];
  S.heard = true;
  return pagesOf(split(RUMOR[id]), RESIDENTS[id].short);
}
function drawNaka(x, y) {
  for (const [a, c] of [[0, '#ff8ad8'], [5, '#70e0ff']]) { rect(x + a + 1, y, 5, 1, c); rect(x + a + 1, y + 6, 5, 1, c); rect(x + a, y + 1, 1, 5, c); rect(x + a + 6, y + 1, 1, 5, c); }
}
const companion = () => nakaList().sort((a, b) => love(b) - love(a))[0] || bestFriend();

function drawFlower(x, y) {
  x = Math.round(x); y = Math.round(y);
  rect(x, y - 6, 1, 6, '#50c060'); rect(x + 1, y - 3, 2, 1, '#50c060');
  for (const [a, b] of [[-3, -9], [2, -9], [-3, -13], [2, -13], [-1, -15]]) rect(x + a, y + b, 3, 3, '#ff8ad8');
  rect(x - 1, y - 11, 3, 3, YELLOW);
}
function freeSpot(id) {
  const p = PLANETS[id];
  const far = (x, y, [a, b], dx, dy) => Math.abs(x - a) > dx || Math.abs(y - b) > dy;
  for (let n = 0; n < 300; n++) {
    const x = 30 + Math.floor(Math.random() * (FW - 60)), y = SKY + 40 + Math.floor(Math.random() * (FH - SKY - 60));
    const ok = far(x, y, p.ship, 40, 30)
      && Object.values(p.who).every((at) => far(x, y, at, 60, 24))
      && [...p.trees, ...p.items].every((at) => far(x, y, at, 22, 22))
      && p.craters.every(([a, b, w]) => far(x, y, [a + w / 2, b + 6], w / 2 + 16, 24))
      && [...S.blooms, ...(S.lost ? [S.lost] : [])].every((f) => f.p !== id || far(x, y, [f.x, f.y], 30, 30));
    if (ok) return [x, y];
  }
  return null;
}
function bloom() {
  if (S.blooms.length >= MAX_BLOOMS) return;
  const planets = PLANET_IDS.filter((p) => locals(p).length), id = planets[Math.floor(Math.random() * planets.length)], at = freeSpot(id);
  if (!at) return;
  S.blooms.push({ p: id, x: at[0], y: at[1] });
  notify('どこかの 星で、花が 咲いた。', 'flower');
}
function dateClock() {
  if (!S || S.done) return;
  S.clock++;
  if (!scene.roam || dlg) return;
  if (S.clock >= BLOOM_TICKS) { S.clock = 0; bloom(); save(); } else if (S.clock % 3600 === 0) save();
}
function drawToast() {
  if (!scene.roam || dlg) return;
  if (!toast) { if (!toasts.length) return; toast = toasts.shift(); toastT = 260; beep(700, 0.1); live.textContent = toast.t; }
  const w = textWidth(toast.t) + 38;
  const y = S.notice ? 62 : 34;
  box(160 - w / 2, y, w, 24); if (toast.icon === 'flower') drawFlower(160 - w / 2 + 14, y + 20); else sprite(toast.icon, 160 - w / 2 + 14, y + 20);
  text(toast.t, 160 - w / 2 + 26, y + 6, toast.icon === 'flower' ? '#ff8ad8' : '#d0c8b4');
  if (--toastT <= 0) toast = null;
}

let dateSong;
function startDate(id, back, free) {
  dateSong = song;
  const others = RES_IDS.filter((o) => present(o) && o !== id && !isPolite(o));
  const arrive = (late) => go(DateScene(id, late, back));
  go(SpearScene(id, back, () => {
    if (free) S.nakaDated = S.ch; else S.flowers = Math.max(0, S.flowers - 1);
    const first = !S.dateCount++;
    save();
    if (!first && others.length > 1 && Math.random() < BLOCK_RATE) {
      const who = others[Math.floor(Math.random() * others.length)];
      const names = others.filter((o) => o !== who);
      go(BlockScene(id, who, names[Math.floor(Math.random() * names.length)], arrive));
    } else arrive(false);
  }));
}

function drawSpear(x, y) {
  rect(x - 1, y - 44, 2, 36, '#a87848');
  rect(x - 3, y - 10, 6, 2, '#ff3c5a');
  rect(x - 3, y - 8, 6, 3, '#e8f0ff'); rect(x - 2, y - 5, 4, 3, '#e8f0ff'); rect(x - 1, y - 2, 2, 2, '#ffffff');
}
function SpearScene(id, back, win) {
  const r = RESIDENTS[id], G = 190, level = Math.min(4, S.dates[id] || 0);
  const ease = () => SPEAR_EASE[Math.min(S.spearLost || 0, SPEAR_EASE.length - 1)];
  let x, t, hp, hurt, spears, next, list, running;
  const reset = () => { x = 160; t = 0; hp = SPEAR_HP; hurt = 0; spears = []; next = 30; list = null; running = true; held.clear(); };
  reset();
  running = false;
  const lose = () => {
    running = false;
    beep(110, 0.3, 0.05);
    const softer = (S.spearLost || 0) < SPEAR_EASE.length - 1;
    S.spearLost = (S.spearLost || 0) + 1; save();
    say([{ t: '槍だらけに なって しまった。……でも、花は ぶじだ。' }, ...(softer ? [{ t: SPEAR_SOFT }] : [])], () => {
      list = List([{ t: 'もういちど 走る' }, { t: '今日は やめる' }], (it, i) => (i ? go(back()) : reset()), () => go(back()));
    });
  };
  return {
    song: 'spear',
    enter() {
      say([
        ...(S.dateCount ? [] : [{ t: 'デートの 日。空が、きゅうに 暗くなった。' }, { t: '雨が ふっても、槍が ふっても、デートには 行く。' }]),
        { t: `槍が ふってきた！ ← → で よけて、${r.short}の ところまで 走ろう。${SPEAR_HP}回 あたると しっぱいだ。` },
      ], reset);
    },
    press(k) { if (list) list.press(k); }, tap: (a, b) => list && list.tap(a, b),
    update() {
      if (!running) return;
      t++;
      if (hurt) hurt--;
      x = Math.min(306, Math.max(14, x + (held.has('right') - held.has('left')) * 2.4));
      const done = t / SPEAR_TICKS;
      if (--next <= 0 && t < SPEAR_TICKS - 60) {
        const at = Math.random() < ease()[1] ? x + (Math.random() - 0.5) * 30 : 12 + Math.random() * 296;
        spears.push({ x: Math.min(308, Math.max(12, at)), y: -30, stuck: 0 });
        next = Math.max(13, 32 - level * 3 - done * 8) * ease()[0];
      }
      for (const s of spears) {
        if (s.stuck) { s.stuck++; continue; }
        s.y += 3 + level * 0.25;
        if (s.y > G - 26 && Math.abs(s.x - x) < 10 && !hurt) { hp--; hurt = 60; s.stuck = 99; beep(160, 0.15, 0.05); if (!hp) return lose(); }
        if (s.y >= G + 4) { s.y = G + 4; s.stuck = s.stuck || 1; }
      }
      spears = spears.filter((s) => s.stuck < 26);
      if (t >= SPEAR_TICKS) { running = false; S.spearLost = 0; beep(880, 0.15, 0.04); say([{ t: hp === SPEAR_HP ? 'ぜんぶ よけた！ 花は 1まいも ちって いない。' : `ふくに 槍が ${SPEAR_HP - hp}本 ささったまま、走りぬけた。` }], win); }
    },
    draw() {
      stars(60, 616, G);
      for (let i = 0; i < 6; i++) { const a = ((i * 70 - (t >> 2)) % 420 + 420) % 420 - 60; rect(a, 34 + (i % 2) * 8, 56, 10, '#40406a'); rect(a + 10, 28 + (i % 2) * 8, 30, 8, '#40406a'); }
      rect(0, G, W, H - G, '#4a3a6a'); rect(0, G, W, 3, '#a08ad0');
      for (let i = 0; i < 9; i++) rect(((i * 40 - t * 2) % 360 + 360) % 360 - 20, G + 14 + (i % 3) * 8, 14, 2, '#6a5a94');
      for (const s of spears) if (!s.stuck && (s.y >> 3) & 1) { rect(s.x - 5, G + 4, 11, 2, '#ff3c5a'); }
      if (!(hurt >> 2 & 1)) { sprite('hero', x, G + 2 - (running ? (t >> 2) & 1 : 0), 2); drawFlower(x + 15, G - 6); }
      for (const s of spears) drawSpear(s.x, s.y);
      box(8, 8, 304, 24); rect(60, 19, 210, 2, '#606060'); rect(60, 19, Math.round(210 * t / SPEAR_TICKS), 2, YELLOW);
      for (let i = 0; i < SPEAR_HP; i++) heart(18 + i * 8, 18, i < hp);
      rect(58 + 210 * t / SPEAR_TICKS, 15, 5, 9, '#4a80ff');
      sprite(look(id), 288, 29);
      if (list && !dlg) {
        box(100, 90, 120, 48);
        list.items.forEach((it, i) => { const y = 100 + i * 16; list.rects[i] = [100, y - 3, 120, 16]; text(it.t, 122, y, list.i === i ? YELLOW : '#fff'); if (list.i === i) cursor(110, y + 3); });
      }
    },
  };
}

function drawChoices(title, list) {
  const many = list.items.length > 3;
  box(8, many ? 152 : 160, 304, many ? 80 : 72);
  text(title, 20, many ? 158 : 168, GRAY);
  list.items.forEach((it, i) => { const y = many ? 173 + i * 14 : 184 + i * 15; list.rects[i] = [8, y - 2, 304, many ? 14 : 15]; text(it.t, 34, y, list.i === i ? YELLOW : '#fff'); if (list.i === i) cursor(22, y + 3); });
}

function BlockScene(id, who, name, arrive) {
  const b = BLOCKS[who], r = RESIDENTS[who], called = RESIDENTS[name].short;
  let list = null, late = false, gone = false;
  const used = {};
  const pages = (s) => pagesOf(split(s), r.short);
  const answer = (kind) => {
    used[kind] = 1; list = null;
    const [ok, lines] = scored(b[kind]);
    if (kind === 'lie' && ok) S.lied[who] = name;
    say(pages(lines.join('|')), () => {
      save();
      if (!ok) { late = true; return menu(); }
      gone = true;
      say([{ t: `${r.short}は 引き下がった。${late ? '……すこし おくれて しまった！ 急ごう。' : '先を 急ごう。'}` }], () => arrive(late));
    });
  };
  const gifts = () => {
    const have = Object.keys(ITEMS).filter((k) => S.items[k]);
    if (!have.length) return say([{ t: 'あげる物を もっていない！ ほかの 手を 考えよう。' }], menu);
    let page = 0;
    const show = () => {
      const part = have.slice(page, page + 2);
      list = List([...part.map((k) => ({ t: `${ITEMS[k].name}（${S.items[k]}）`, k })), { t: page + 2 < have.length ? 'ほかの物' : 'やっぱり やめる' }], (it) => {
        if (it.k) { if (!--S.items[it.k]) delete S.items[it.k]; return answer('gift'); }
        if (page + 2 < have.length) { page += 2; show(); } else menu();
      }, menu);
    };
    show();
  };
  function menu() {
    const all = [
      { kind: 'talk', t: 'うまいこと 言いくるめる', f: () => answer('talk') },
      { kind: 'gift', t: '物を あげる', f: gifts },
      { kind: 'lie', t: `「${called}が 呼んでたよ！」`, f: () => answer('lie') },
    ];
    list = List(all.filter((o) => !used[o.kind]), (it) => it.f());
  }
  return {
    song: dateSong,
    enter() { S.met[who] = 1; known[who] = 1; store.set('known', known); say([{ t: '待ち合わせ場所まで、あと すこし。……だれかが 道を ふさいでいる！' }, ...pages(b.say)], menu); },
    press(k) { if (list) list.press(k); }, tap: (x, y) => list && list.tap(x, y),
    draw() {
      stars(60, 616, 140);
      rect(0, 140, W, 100, '#4a3a6a'); rect(0, 140, W, 3, '#a08ad0');
      sprite('hero', 70, 144, 2); drawFlower(90, 134);
      if (!gone) sprite(look(who), 200, 144 - ((tick >> 5) & 1 && who !== 'ishi' ? 2 : 0), 3);
      box(8, 8, textWidth(`${r.short}が あらわれた！`) + 22, 24); text(`${r.short}が あらわれた！`, 19, 14, YELLOW);
      if (list && !dlg) drawChoices('どうする？', list);
    },
  };
}

const DATE_BG = {
  oka() { stars(120, 31); for (let i = 0; i < 4; i++) { const p = (tick * 2 + i * 137) % 480, a = 340 - p + i * 20, b = p / 2 - 30; for (let n = 0; n < 7; n++) rect(a + n * 4, b - n * 2, 3, 2, n ? '#7a78b0' : '#fff'); } for (let x = 0; x < W; x += 4) rect(x, 138 - Math.sin(x / 100) * 10, 4, 110, '#2a5a48'); },
  onsen() { stars(80, 32, 100); rect(0, 126, W, 114, '#5a4a5a'); rect(16, 134, 288, 30, '#3a90b0'); rect(24, 132, 272, 4, '#70c8e0'); for (let i = 0; i < 9; i++) { const y = 126 - ((tick >> 1) + i * 23) % 80; rect(30 + i * 32 + Math.sin(y / 9) * 4, y, 4, 6, '#606078'); } },
  cafe() { rect(0, 0, W, H, '#30203a'); stars(40, 33, 90); for (let i = 0; i < 6; i++) { const x = 20 + i * 54, y = 46 + Math.sin(tick / 40 + i * 2) * 12 + (i % 2) * 22; rect(x, y, 10, 8, '#f0e8d8'); rect(x + 10, y + 2, 3, 4, '#f0e8d8'); rect(x + 2, y, 6, 2, '#8a5030'); } rect(0, 144, W, 96, '#6a4030'); rect(0, 144, W, 3, '#b07850'); },
  ichi() { stars(60, 34, 60); rect(0, 144, W, 96, '#6a5a3a'); for (let i = 0; i < 4; i++) { const x = 6 + i * 80; rect(x, 84, 68, 60, '#4a3428'); for (let n = 0; n < 6; n++) rect(x - 2 + n * 12, 72, 12, 14, n % 2 ? '#f0f0f0' : ['#e05050', '#50a0e0', '#e0a030', '#60b860'][i]); for (let n = 0; n < 4; n++) rect(x + 8 + n * 14, 110, 8, 8, ['#ffd83c', '#ff8ad8', '#70e0ff', '#fff'][(n + i) % 4]); } },
  eiga() { rect(0, 0, W, H, '#100c18'); rect(50, 40, 220, 66, '#c8d0e8'); rect(54, 44, 212, 58, (tick >> 5) & 1 ? '#8098d0' : '#7088c8'); sprite('ship', 80 + (tick % 160), 94, 1); for (let i = 0; i < 14; i++) rect(4 + i * 23, 136, 18, 20, '#702038'); rect(0, 150, W, 90, '#280c18'); },
  yuenchi() {
    rect(0, 0, W, H, '#141036'); stars(80, 35, 130);
    const cx = 159, cy = 66, R = 52;
    for (let y = cy; y < 144; y += 2) { const d = (y - cy) * 0.42; rect(cx - d - 2, y, 4, 2, '#5a5a90'); rect(cx + d - 2, y, 4, 2, '#5a5a90'); }
    for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24; rect(Math.round(cx + Math.cos(a) * R) - 1, Math.round(cy + Math.sin(a) * R) - 1, 3, 3, (i + (tick >> 4)) % 4 ? '#7070b8' : '#ffe070'); }
    for (let i = 0; i < 8; i++) { const a = tick / 400 + i * Math.PI / 4, x = Math.round(cx + Math.cos(a) * R), y = Math.round(cy + Math.sin(a) * R); for (let n = 8; n < R; n += 6) rect(Math.round(cx + Math.cos(a) * n), Math.round(cy + Math.sin(a) * n), 2, 2, '#5a5a90'); rect(x - 5, y, 11, 9, ['#ff6080', '#ffb040', '#60d0a0', '#60a0ff'][i % 4]); rect(x - 3, y + 2, 7, 3, '#fff4c0'); }
    rect(cx - 4, cy - 4, 9, 9, '#ffe070');
    for (let n = 0; n < 8; n++) for (let y = 0; y < 18; y += 2) if (Math.abs(n * 8 + 4 - 32) <= y * 1.8 + 6) rect(12 + n * 8, 76 + y, 8, 2, n % 2 ? '#f0f0f0' : '#e04868');
    rect(18, 94, 52, 50, '#a83858'); rect(36, 112, 16, 32, '#301028'); rect(42, 68, 2, 8, '#fff'); rect(44, 68, 8, 4, '#ffe070');
    for (let i = 0; i < 20; i++) rect(i * 16 + 4, 40 + Math.round(Math.sin(i / 19 * Math.PI * 3) * 4) - 14, 3, 3, ['#ff8ad8', '#70e0ff', '#ffe070'][(i + (tick >> 5)) % 3]);
    rect(0, 144, W, 96, '#3a2c58'); rect(0, 144, W, 3, '#8a70c0');
  },
  umi() {
    rect(0, 0, W, H, '#0a1430'); stars(50, 36, 140);
    for (let x = 0; x < W; x += 4) { const h = 78 + Math.sin(x / 22 + tick / 40) * 5; rect(x, 0, 4, h, '#1a5a98'); rect(x, h - 4, 4, 4, '#9ae0f0'); rect(x, 0, 4, 26, '#123f78'); }
    for (let i = 0; i < 9; i++) { const p = (i * 83 + tick * (0.4 + i % 3 * 0.2)) % 370 - 25, y = 24 + (i * 29) % 40, c = ['#ffb060', '#c8e8f0', '#ff88a0'][i % 3]; rect(Math.round(p), y, 12, 6, c); rect(Math.round(p) + 2, y - 2, 7, 10, c); rect(Math.round(p) - 5, y - 1, 4, 8, c); rect(Math.round(p) + 8, y + 2, 2, 2, '#101010'); }
    for (let i = 0; i < 5; i++) { const x = 24 + i * 66; for (let n = 0; n < 5; n++) rect(x + Math.round(Math.sin(tick / 30 + n + i) * 2), n * 5, 4, 5, '#2f8a68'); }
    for (let i = 0; i < 7; i++) { const y = 84 + ((tick >> 1) + i * 31) % 56; rect(22 + i * 44, y, 2, 4, '#70b8e0'); }
    rect(0, 144, W, 96, '#c8b078'); rect(0, 144, W, 3, '#f0dca0'); rect(30, 160, 6, 3, '#f0dca0'); rect(284, 154, 6, 3, '#a08850');
  },
  konbini() {
    rect(0, 0, W, H, '#060814'); stars(110, 37, 140);
    rect(28, 44, 264, 100, '#d8dce8'); rect(28, 44, 264, 6, '#f8f8ff'); rect(28, 50, 264, 5, '#40b080'); rect(28, 55, 264, 5, '#f0f0f0'); rect(28, 60, 264, 5, '#f09040');
    rect(120, 47, 80, 18, '#f8f8ff'); text('24じかん', 160 - textWidth('24じかん') / 2, 50, '#2a7a58');
    rect(36, 70, 248, 74, '#fff6d0');
    for (let s = 0; s < 3; s++) { rect(40, 88 + s * 18, 70, 3, '#b0a890'); rect(212, 88 + s * 18, 68, 3, '#b0a890'); for (let n = 0; n < 8; n++) { const c = ['#e05858', '#58a0e0', '#e8b840', '#60b868', '#b070d0'][(n * 3 + s) % 5]; rect(42 + n * 8, 79 + s * 18, 6, 9, c); rect(214 + n * 8, 79 + s * 18, 6, 9, c); } }
    rect(158, 70, 4, 74, '#9098a8'); rect(118, 70, 3, 74, '#9098a8'); rect(200, 70, 3, 74, '#9098a8');
    if ((tick >> 6) % 7 === 0) rect(36, 70, 248, 4, '#d8cc98');
    rect(0, 144, W, 96, '#2a2c3c'); rect(0, 144, W, 3, '#707890'); rect(36, 147, 248, 6, '#6a6650'); rect(60, 153, 200, 5, '#484838');
  },
};
function DateScene(id, late, back) {
  const r = RESIDENTS[id], d = DATES[id];
  let list = null, title = '', place = null, total = 0, puff = 0;
  const pages = (lines) => pagesOf(lines, r.short);
  const pick3 = (lines) => {
    const all = lines.map((_, i) => i).sort(() => Math.random() - 0.5), best = all.find((i) => lines[i][0] === '2');
    return [best, ...all.filter((i) => i !== best).slice(0, 2)].sort((a, b) => a - b);
  };
  const react = (raw, next, open) => {
    const [n, lines] = scored(raw);
    list = null; total += n;
    say([...(open ? [{ t: open }] : []), ...pages(lines)], () => {
      puff = n ? 60 : 0;
      if (n) beep(660 + n * 220, 0.12, 0.04);
      say([{ t: ['……すこし、ちがった かもしれない。', `${r.short}は まんざらでも なさそうだ。`, `${r.short}は とても うれしそうだ！`][n] }], next);
    });
  };
  const goTo = (p, raw) => { place = p.id; mark('spot', p.id); react(raw, askTopic, p.open); };
  const askSpot = () => {
    title = 'どこへ 行く？';
    list = List([...NAKA_PLACES.map((p, i) => ({ t: p.name, f: () => goTo(p, NAKA_SPOTS[id][i]) })), { t: NAKA_USUAL, f: askPlace }], (it) => it.f());
  };
  const askPlace = () => {
    title = 'どこへ 行く？';
    list = List(pick3(d.places).map((i) => ({ t: DATE_PLACES[i].name, i })), (it) => { place = DATE_PLACES[it.i].id; mark('date', place); react(d.places[it.i], askTopic); });
  };
  const askTopic = () => {
    title = 'なにを する？';
    list = List(pick3(d.topics).map((i) => ({ t: DATE_TOPICS[i], i })), (it) => react(d.topics[it.i], finish));
  };
  const finish = () => {
    S.dates[id] = (S.dates[id] || 0) + 1;
    S.love[id] = Math.min(MAX_LOVE, love(id) + Math.max(0, total - (late ? 1 : 0)));
    S.aff[id] = Math.min(MAX_AFF, aff(id) + (total >> 1));
    save();
    if (S.naka[id]) return say([{ t: EVER_OPEN }, ...pages(split(EVER[id].wish[(S.ever + bonds[id] - 1) % 3]))], askEver);
    if (love(id) >= MAX_LOVE && !S.answered[id]) return say([{ t: '帰り道。きゅうに 足音が 止まった。' }, ...pages(split(d.ask))], askHeart);
    say([{ t: `${r.short}との デートが おわった。${total >= 3 ? 'いい 1日だった。' : total ? 'また さそって みよう。' : '……つぎは、がんばろう。'}` }], leave);
  };
  const askEver = () => {
    title = 'なんて 答える？';
    list = List(EVER_ANSWERS.map((t, i) => ({ t, s: i ? EVER[id].find : EVER[id].vow })), (it) => {
      list = null; S.ever++; puff = 200; beep(880, 0.15, 0.04); save();
      say([...pages(split(it.s)), { t: `${r.short}と ならんで、おなじ 家に 帰った。` }], leave);
    });
  };
  const askHeart = () => {
    title = 'なんて 答える？';
    const swap = (old) => {
      const name = RESIDENTS[old].short;
      list = null;
      say([{ t: `……ふと、${name}の 顔が うかんだ。` }, { t: `ナカヨシは、ひとりだけ。${name}は、きみのことを わすれて しまう。` }], () => {
        title = 'それでも、ナカヨシに なる？';
        list = List([{ t: `${r.short}と ナカヨシに なる。`, f: () => done('yes', pages(split(d.yes))) }, { t: 'もうすこし 考える。', f: askHeart }], (it) => it.f(), askHeart);
      });
    };
    const done = (key, lines) => { list = null; if (key !== 'wait') S.answered[id] = key; if (key === 'yes') { lines = [...lines, ...bond(id)]; puff = 200; } save(); say(lines, leave); };
    list = List([
      nakaList().length ? { t: 'ごめん。ナカヨシは、もう いるんだ。', f: () => done('friend', pages(split(d.friend))) }
        : { t: 'ナカヨシに なりたい。', f: () => { const old = Object.keys(bonds).find((k) => k !== id); if (old) swap(old); else done('yes', pages(split(d.yes))); } },
      { t: 'いい 友達だよ。', f: () => done('friend', pages(split(d.friend))) },
      { t: 'まだ、わからない。', f: () => done('wait', pages(split(d.wait))) },
    ], (it) => it.f());
  };
  const leave = () => { countAct(); save(); go(back()); };
  return {
    song: 'date',
    get duet() { return !!S.naka[id]; },
    enter() { say([{ t: late ? `${r.short}が 待っていた。すこし 待たせて しまった ようだ。` : `${r.short}が 待っていた。` }, { t: 'デートの 始まりだ。' }], S.naka[id] ? askSpot : askPlace); },
    press(k) { if (list) list.press(k); }, tap: (x, y) => list && list.tap(x, y),
    draw() {
      if (place) DATE_BG[place](); else { stars(90, 616, 140); rect(0, 140, W, 100, '#4a3a6a'); rect(0, 140, W, 3, '#a08ad0'); }
      const bob = (tick >> 5) & 1, y = place === 'cafe' ? 142 + Math.sin(tick / 30) * 4 : 148;
      sprite('hero', 104, y - bob, 3); sprite(look(id), 214, y - (id === 'ishi' ? 0 : 1 - bob), 3);
      if (puff) { puff--; for (let i = 0; i < 5; i++) heart(146 + i * 9, 70 + Math.sin(i * 2) * 12 + (puff % 60) / 2, true); }
      const label = place ? [...DATE_PLACES, ...NAKA_PLACES].find((p) => p.id === place).name : '待ち合わせ';
      box(8, 8, textWidth(label) + 22, 24); text(label, 19, 14);
      if (list && !dlg) drawChoices(title, list);
    },
  };
}
