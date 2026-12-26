const zukan = { like: {}, date: {}, spot: {}, play: {}, roof: {}, naka: {}, ...(store.get('zukan') || {}) };
function mark(kind, key) { if (zukan[kind][key]) return; zukan[kind][key] = 1; store.set('zukan', zukan); }
for (const id in bonds) mark('naka', id);
const decor = { own: {}, put: {}, ...(store.get('decor') || {}) };
const saveDecor = () => store.set('decor', decor);
const decorIds = () => RES_IDS.filter((id) => decor.own[id]);
const turn = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

function decorGift(id) {
  if (!S.home.includes(id) || decor.own[id] || isPolite(id)) return [];
  const first = !decorIds().length;
  decor.own[id] = 1; saveDecor();
  return [...pagesOf(split(DECOR[id].give), RESIDENTS[id].short), { t: `『${DECOR[id].name}』${DECOR_TEXT.got}` }, ...(first ? [{ t: DECOR_TEXT.how }] : [])];
}

const decorAt = (a) => decorIds().filter((id) => id in decor.put).sort((x, y) => turn(decor.put[x], a) - turn(decor.put[y], a)).find((id) => turn(decor.put[id], a) < 0.13);
function drawDecor(pos) { for (const id of decorIds()) if (id in decor.put) spriteRot('kazari_' + id, ...pos(decor.put[id]), decor.put[id]); }
const ROWS = 8;
function DecorScene() {
  const ids = decorIds();
  const leave = (t) => { go(HomeScene()); if (t) say([{ t }]); };
  const list = List(ids.map((id) => ({ t: DECOR[id].name, id })), ({ id }) => {
    const name = `『${DECOR[id].name}』`;
    if (id in decor.put) { delete decor.put[id]; saveDecor(); return leave(name + 'を しまった。'); }
    if (turn(homeAngle, 0) < 0.42) return say([{ t: '家の まえは あけて おこう。すこし 歩いてから、かざろう。' }]);
    if (turn(homeAngle, 329 * Math.PI / 180) < 0.2) return say([{ t: '船に ぶつかって しまう。すこし 歩いてから、かざろう。' }]);
    const other = decorAt(homeAngle);
    if (other) return say([{ t: `ここには もう『${DECOR[other].name}』が ある。すこし 歩いてから、かざろう。` }]);
    decor.put[id] = homeAngle; saveDecor(); beep(880, 0.12, 0.04);
    leave(name + 'を かざった！');
  }, () => leave());
  const near = decorAt(homeAngle);
  if (near) list.i = ids.indexOf(near);
  return {
    song: 'home',
    press(k) { list.press(k); }, tap: (x, y) => list.tap(x, y),
    draw() {
      stars(70, 4321);
      const top = Math.max(0, Math.min(list.i - 3, ids.length - ROWS)), id = ids[list.i];
      text('わたしの星の かざり', 12, 10, YELLOW); text(`${list.i + 1} / ${ids.length}`, 308, 10, GRAY, 'right');
      box(8, 28, 180, 142); list.rects = [];
      ids.slice(top, top + ROWS).forEach((r, n) => {
        const i = top + n, y = 36 + n * 16;
        list.rects[i] = [8, y - 2, 180, 16];
        text(DECOR[r].name, 32, y, list.i === i ? YELLOW : '#fff'); if (list.i === i) cursor(20, y + 3);
        if (r in decor.put) rect(174, y + 4, 5, 5, '#58c058');
      });
      box(194, 28, 118, 142); sprite('kazari_' + id, 253, 128, 5);
      text(id in decor.put ? A + '：しまう' : A + '：ここに かざる', 253, 146, '#fff', 'center');
      if (dlg) return;
      box(8, 174, 304, 60);
      text(S.met[id] ? `${RESIDENTS[id].short}に もらった。` : 'だれに もらったのか、思いだせない。', 20, 183, YELLOW);
      wrap(DECOR[id].look, 270).slice(0, 2).forEach((l, i) => text(l, 20, 200 + i * 15));
    },
  };
}

const shade = {};
function shadow(id, x, y) {
  if (!shade[id]) { const [c, g] = makeCanvas(IMG[id].width, IMG[id].height); g.drawImage(IMG[id], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#34345c'; g.fillRect(0, 0, c.width, c.height); shade[id] = c; }
  const c = shade[id]; ctx.drawImage(c, Math.round(x - c.width / 2), y - c.height);
}
const PLACES = [['デート', DATE_PLACES, 'date'], ['ナカヨシと', NAKA_PLACES, 'spot'], ['おでかけ', PLAYS, 'play']];
const KINDS = ['push', 'care', 'lean', 'free'];
const countOf = {
  friends: () => [RES_IDS.filter((id) => known[id]).length, RES_IDS.length],
  ends: () => [VOICES.reduce((n, v) => n + (clears[v.master] || []).length, 0), VOICES.length * KINDS.length],
  places: () => [PLACES.reduce((n, [, l, k]) => n + l.filter((p) => zukan[k][p.id]).length, 0), PLACES.reduce((n, p) => n + p[1].length, 0)],
  decor: () => [decorIds().length, RES_IDS.length],
};
const planetOf = (id) => Object.values(PLANETS).find((p) => id in p.who);

function ZukanScene(back, at = 0) {
  const again = (i) => () => ZukanScene(back, i);
  const items = [['友達', 'friends', () => GridScene('友達', (id) => known[id], (id, x, y) => sprite(id, x, y), (id) => id, friendNote, again(0), FriendScene)],
    ['見た 結末', 'ends', () => EndsScene(again(1))], ['行った ところ', 'places', () => PlacesScene(again(2))],
    ['かざり', 'decor', () => GridScene('かざり', (id) => decor.own[id], (id, x, y) => sprite('kazari_' + id, x, y - 4, 2), (id) => 'kazari_' + id, decorNote, again(3))]];
  const list = List(items.map(([t, k, f]) => ({ t, k, f })), (it) => go(it.f()), () => go(back()));
  list.i = at;
  const sum = Object.values(countOf).map((f) => f()).reduce(([a, b], [c, d]) => [a + c, b + d]);
  return {
    press(k) { list.press(k); }, tap(x, y) { if (!list.tap(x, y) && y > 212) go(back()); },
    draw() {
      stars(90, 909);
      text('ずかん', 160, 18, YELLOW, 'center');
      rect(60, 40, 200, 6, '#34345c'); rect(60, 40, Math.round(200 * sum[0] / sum[1]), 6, YELLOW);
      text(`${sum[0]} / ${sum[1]}`, 160, 52, sum[0] === sum[1] ? YELLOW : GRAY, 'center');
      list.items.forEach((it, i) => {
        const y = 74 + i * 33, [n, all] = countOf[it.k](), on = list.i === i;
        list.rects[i] = [40, y, 240, 29]; box(40, y, 240, 29, on ? YELLOW : '#fff');
        if (on) cursor(52, y + 11);
        text(it.t, 66, y + 8, on ? YELLOW : '#fff'); text(`${n} / ${all}`, 266, y + 8, n === all ? YELLOW : GRAY, 'right');
      });
      text((COARSE ? 'B' : 'X') + '：もどる', 160, 216, GRAY, 'center');
    },
  };
}
const HIDDEN = '？？？';
function friendNote(id) {
  if (known[id]) return [RESIDENTS[id].name, `${planetOf(id).name}に いる。`, A + ' で くわしく'];
  return [HIDDEN, opened(id) || showAll ? `${planetOf(id).name}に いるらしい。` : 'まだ、どこにも いない。', opened(id) || showAll ? '' : '声に こたえると、会えるかも しれない。'];
}
const decorNote = (id) => (decor.own[id] ? [DECOR[id].name, ...wrap(DECOR[id].look, 270)] : known[id] ? [HIDDEN, `${RESIDENTS[id].short}が もっている らしい。`, 'わたしの星に さそって、話して みよう。'] : [HIDDEN, 'まだ 会っていない だれかが もっている。']);
function GridScene(title, have, paint, img, note, back, open) {
  const C = 7, CW = 44, CH = 46; let i = 0;
  const pick = () => { if (open && have(RES_IDS[i])) { beep(660); go(open(RES_IDS[i], () => { const g = GridScene(title, have, paint, img, note, back, open); g.at(i); return g; })); } };
  return {
    at(n) { i = n; },
    press(k) {
      const n = RES_IDS.length, was = i;
      if (k === 'left') i = (i + n - 1) % n; if (k === 'right') i = (i + 1) % n;
      if (k === 'up' && i >= C) i -= C; if (k === 'down') i = i + C < n ? i + C : Math.floor(i / C) < Math.floor((n - 1) / C) ? n - 1 : i;
      if (i !== was) { beep(440); live.textContent = note(RES_IDS[i])[0]; }
      if (k === 'a') pick(); if (k === 'b') go(back());
    },
    tap(x, y) { const c = Math.floor((x - 6) / CW), r = Math.floor((y - 26) / CH), n = r * C + c; if (c < 0 || c >= C || r < 0 || n >= RES_IDS.length || y > 164) return; if (n === i) pick(); else { i = n; beep(440); } },
    draw() {
      text(title, 12, 8, YELLOW); text(`${RES_IDS.filter(have).length} / ${RES_IDS.length}`, 308, 8, GRAY, 'right');
      RES_IDS.forEach((id, n) => {
        const x = 6 + (n % C) * CW, y = 26 + Math.floor(n / C) * CH;
        if (n === i) box(x, y, CW, CH, YELLOW); else rect(x + 2, y + 2, CW - 4, CH - 4, '#12122a');
        if (have(id)) paint(id, x + CW / 2, y + CH - 6); else shadow(img(id), x + CW / 2, y + CH - 10);
      });
      box(8, 172, 304, 62); note(RES_IDS[i]).slice(0, 3).forEach((l, n) => text(l, 20, 180 + n * 16, n ? '#fff' : YELLOW));
    },
  };
}
function FriendScene(id, back) {
  const r = RESIDENTS[id], idle = [r.idle].flat()[0];
  const rows = [['会える星', planetOf(id).name], ['好物', !ITEMS[r.likes] ? 'とくに ない' : zukan.like[id] ? ITEMS[r.likes].name : HIDDEN], ['かざり', decor.own[id] ? DECOR[id].name : HIDDEN], ['屋根の 夜', zukan.roof[id] ? 'いっしょに 見た' : 'まだ'], ['ナカヨシ', bonds[id] ? 'いまも、ずっと' : zukan.naka[id] ? 'まえの 旅で' : 'まだ']];
  return {
    press(k) { if (k === 'a' || k === 'b') { beep(440); go(back()); } }, tap() { this.press('a'); },
    draw() {
      stars(50, 1234, 160);
      text(r.name, 12, 10, YELLOW);
      sprite(id, 74, 152 - ((tick >> 5) & 1 && id !== 'ishi' ? 2 : 0), 4);
      rows.forEach(([a, b], i) => { text(a, 146, 34 + i * 26, GRAY); text(b, 156, 47 + i * 26); });
      if (bonds[id]) drawNaka(214, 141);
      box(8, 172, 304, 60); wrap(idle, 270).slice(0, 3).forEach((l, i) => text(l, 20, 180 + i * 16));
    },
  };
}
function EndsScene(back) {
  let v = 0, list;
  const seen = (k) => (clears[VOICES[v].master] || []).includes(k);
  const make = () => { const m = MASTERS[VOICES[v].master]; list = List(KINDS.map((k) => ({ k, t: seen(k) ? m.endings[k].title : HIDDEN })), ({ k }) => { if (seen(k)) say(m.endings[k].pages.map((t) => (/^「/.test(t) ? { who: 1, t } : { t }))); }, () => go(back())); };
  make();
  const move = (d) => { v = (v + d + VOICES.length) % VOICES.length; beep(440); make(); };
  return {
    press(k) { if (k === 'left') move(-1); else if (k === 'right') move(1); else list.press(k); },
    tap(x, y) { if (list.tap(x, y)) return; if (y < 60) move(x < 160 ? -1 : 1); },
    draw() {
      stars(90, 808);
      const m = MASTERS[VOICES[v].master], any = clears[VOICES[v].master];
      text('見た 結末', 12, 10, YELLOW);
      text(`←　${any ? m.title : HIDDEN}　→`, 160, 36, '#fff', 'center');
      list.items.forEach((it, i) => { const y = 60 + i * 27, on = list.i === i; list.rects[i] = [40, y, 240, 24]; box(40, y, 240, 24, on ? YELLOW : '#fff'); text(it.t, 160, y + 6, it.t === HIDDEN ? GRAY : on ? YELLOW : '#fff', 'center'); });
      if (dlg) return;
      box(8, 172, 304, 60);
      text(it0() ? A + ' で もういちど 読む' : any ? 'ちがう 返事を えらぶと、見られるかも しれない。' : 'まだ、この 声には こたえていない。', 20, 194);
    },
  };
  function it0() { return seen(KINDS[list.i]); }
}
function PlacesScene(back) {
  return {
    press(k) { if (k === 'a' || k === 'b') { beep(440); go(back()); } }, tap() { this.press('b'); },
    draw() {
      stars(90, 717);
      text('行った ところ', 12, 10, YELLOW);
      PLACES.forEach(([t, l, k], i) => {
        const x = 8 + i * 102; box(x, 32, 100, 134); text(t, x + 50, 40, YELLOW, 'center');
        l.forEach((p, n) => text(zukan[k][p.id] ? p.name : HIDDEN, x + 50, 62 + n * 19, zukan[k][p.id] ? '#fff' : GRAY, 'center'));
      });
      box(8, 172, 304, 60); const n = Object.keys(zukan.roof).length;
      text(n ? `最後の 夜を、${n}人の 子と すごした。` : '最後の 夜を、まだ だれとも すごしていない。', 20, 194);
    },
  };
}
