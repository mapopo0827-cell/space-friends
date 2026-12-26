const MOVE_KEYS = ['save', 'clears', 'known', 'told', 'naka', 'box', 'pair', 'stone', 'zukan', 'decor', 'hint'];
const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);
const crc = (s) => { let c = -1; for (let i = 0; i < s.length; i++) { c ^= s.charCodeAt(i); for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); } return ((c ^ -1) >>> 0).toString(16).padStart(8, '0'); };
const squeeze = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

async function packMove() {
  save();
  const data = {};
  for (const k of MOVE_KEYS) { const v = store.get(k); if (v !== null) data[k] = v; }
  let bytes = new TextEncoder().encode(JSON.stringify(data)), kind = 'p';
  if (window.CompressionStream) try { bytes = await squeeze(bytes, new CompressionStream('deflate-raw')); kind = 'z'; } catch { /* ちぢめられない ブラウザでは、そのまま */ }
  let bin = ''; for (const b of bytes) bin += String.fromCharCode(b);
  const body = btoa(bin).replace(/\+/g, '_').replace(/\//g, '.').replace(/=+$/, '');
  return `SF1${kind}-${crc(body)}-${body}-END`;
}
async function unpackMove(str) {
  const m = str.replace(/\s+/g, '').match(/SF1([zp])-([0-9a-f]{8})-([\w.]+)-END/);
  if (!m) return { error: /SF1/.test(str) ? MOVE_TEXT.cut : MOVE_TEXT.none };
  if (crc(m[3]) !== m[2]) return { error: MOVE_TEXT.cut };
  if (m[1] === 'z' && !window.DecompressionStream) return { error: MOVE_TEXT.old };
  try {
    let bytes = Uint8Array.from(atob(m[3].replace(/_/g, '+').replace(/\./g, '/')), (c) => c.charCodeAt(0));
    if (m[1] === 'z') bytes = await squeeze(bytes, new DecompressionStream('deflate-raw'));
    const data = cleanMove(JSON.parse(new TextDecoder().decode(bytes)));
    return Object.keys(data).length ? { data } : { error: MOVE_TEXT.empty };
  } catch { return { error: MOVE_TEXT.cut }; }
}
function cleanMove(raw) {
  const out = {}, pick = (o, ok) => (isObj(o) ? Object.fromEntries(Object.entries(o).filter(([k, v]) => ok(k, v))) : {});
  const res = (k) => RES_IDS.includes(k), num = Number.isFinite;
  if (!isObj(raw)) return out;
  if (isObj(raw.save) && Object.hasOwn(MASTERS, raw.save.master)) {
    const base = newState(raw.save.master), s = pick(raw.save, (k, v) => k in base && (base[k] === null || (Array.isArray(base[k]) ? Array.isArray(v) : typeof v === typeof base[k] && isObj(v) === isObj(base[k]))));
    if (s.home) s.home = s.home.filter(res);
    if (num(s.ch) && s.ch >= 0 && s.ch < MASTERS[s.master].questions.length) out.save = s;
  }
  const clears = pick(raw.clears, (k, v) => Object.hasOwn(MASTERS, k) && Array.isArray(v) && v.length);
  if (Object.keys(clears).length) out.clears = clears;
  for (const k of ['known', 'told']) if (isObj(raw[k])) out[k] = pick(raw[k], res);
  if (isObj(raw.hint)) out.hint = pick(raw.hint, (k) => k in TIPS);
  for (const k of ['naka', 'pair']) if (isObj(raw[k])) out[k] = pick(raw[k], (id, v) => res(id) && num(v));
  if (Array.isArray(raw.box)) out.box = raw.box.filter((e) => isObj(e) && res(e.who) && num(e.trip) && (e.item == null || Object.hasOwn(ITEMS, e.item)));
  if (typeof raw.stone === 'string' && raw.stone.length <= 10) out.stone = raw.stone;
  for (const [k, subs] of [['zukan', ['like', 'date', 'spot', 'play', 'roof', 'naka']], ['decor', ['own', 'put']]]) {
    if (isObj(raw[k])) out[k] = Object.fromEntries(subs.filter((s) => isObj(raw[k][s])).map((s) => [s, k === 'decor' ? pick(raw[k][s], (id, v) => res(id) && num(+v)) : raw[k][s]]));
  }
  return out;
}
function describeMove(d) {
  const ends = Object.values(d.clears || {}).reduce((n, l) => n + l.length, 0), naka = Object.keys(d.naka || {})[0];
  return [`会った子 ${Object.keys(d.known || {}).length}人`, `見た結末 ${ends}`, naka && `ナカヨシ ${RESIDENTS[naka].short}`, d.save && `とちゅうの旅 あり`].filter(Boolean).join('、');
}
function applyMove(data) {
  if (S) S.done = true;
  for (const k of MOVE_KEYS) { if (k in data) store.set(k, data[k]); else store.del(k); }
  return MOVE_KEYS.every((k) => JSON.stringify(store.get(k)) === JSON.stringify(k in data ? data[k] : null));
}

const MOVE_TEXT = {
  title: '記録の ひっこし', close: 'とじる',
  lead: 'べつの スマホや パソコンで、つづきから 遊べます。',
  out: '1. この端末の 記録を もっていく', copy: 'あいことばを コピー', copied: 'コピーしました！', manual: '文字を えらびました。コピーして ください。',
  outNote: '自分あての メールや メモで、新しい端末に 送ってください。このあと 遊んだ分は 入りません。',
  in: '2. べつの端末の 記録を うけとる', paste: 'ここに あいことばを はりつける', read: 'うけとる',
  ask: 'この記録に 入れかえます。いまの端末の 記録は 消えます。', yes: '入れかえる', no: 'やめる', done: '入れかえました。はじめから 開きなおします……',
  none: 'あいことばが 見つかりません。「SF1」から「END」まで、ぜんぶ はりつけて ください。',
  cut: 'あいことばが とちゅうで 切れているか、変わっています。もういちど コピーして ください。',
  empty: 'この あいことばには、記録が 入って いません。', old: 'この ブラウザは 古くて 読みこめません。新しい ブラウザで 開いて ください。',
  fail: 'この ブラウザには 記録を のこせません。ふつうの 画面（シークレットでは ない）で 開いて ください。',
};
let moveBox = null;
function openMove() {
  if (moveBox) return;
  const T = MOVE_TEXT, d = moveBox = document.createElement('dialog'), born = performance.now();
  const el = (tag, props, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const note = (id) => el('p', { className: 'note', id }), say2 = (p, t, bad) => { p.textContent = t; p.classList.toggle('bad', !!bad); };
  const head = el('h2', { textContent: T.title, id: 'move-title', tabIndex: -1 });
  const code = el('textarea', { readOnly: true, rows: 3 }), pasted = el('textarea', { rows: 3, placeholder: T.paste, spellcheck: false, autocapitalize: 'off' });
  code.setAttribute('aria-label', T.out); pasted.setAttribute('aria-label', T.paste); d.setAttribute('aria-labelledby', 'move-title');
  const msgOut = note(), msgIn = note(); msgOut.setAttribute('role', 'status'); msgIn.setAttribute('role', 'status');
  const copy = el('button', { type: 'button', textContent: T.copy, disabled: true }), read = el('button', { type: 'button', textContent: T.read });
  const yes = el('button', { type: 'button', textContent: T.yes }), no = el('button', { type: 'button', textContent: T.no }), sure = el('div', { className: 'row', hidden: true }, yes, no);
  const close = el('button', { type: 'button', textContent: T.close });
  let got = null;
  const calm = () => { got = null; sure.hidden = true; read.hidden = false; say2(msgIn, ''); };
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(code.value); say2(msgOut, T.copied); } catch { code.focus(); code.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* 自分で コピーして もらう */ } say2(msgOut, ok ? T.copied : T.manual); }
  };
  read.onclick = async () => {
    const r = await unpackMove(pasted.value);
    if (r.error) { calm(); return say2(msgIn, r.error, true); }
    got = r.data; say2(msgIn, `${describeMove(got)}\n${T.ask}`); sure.hidden = false; read.hidden = true; no.focus();
  };
  pasted.oninput = calm; no.onclick = () => { calm(); pasted.focus(); };
  yes.onclick = () => {
    if (!got) return;
    if (!applyMove(got)) return say2(msgIn, T.fail, true);
    sure.hidden = true; say2(msgIn, T.done); setTimeout(() => location.reload(), 900);
  };
  close.onclick = () => d.close();
  d.append(head, el('p', { textContent: T.lead }), el('h3', { textContent: T.out }), code, copy, msgOut, el('p', { textContent: T.outNote, className: 'small' }), el('h3', { textContent: T.in }), pasted, read, msgIn, sure, close);
  d.addEventListener('click', (e) => { if (performance.now() - born < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
  for (const n of ['keydown', 'keyup']) d.addEventListener(n, (e) => e.stopPropagation());
  d.addEventListener('close', () => { d.remove(); moveBox = null; });
  document.body.append(d);
  held.clear(); for (const b of document.querySelectorAll('#pad .on')) b.classList.remove('on');
  d.showModal(); head.focus();
  packMove().then((c) => { code.value = c; copy.disabled = false; });
}
