const OPT_TEXT = {
  title: 'オプション', off: 'なし', back: 'もどる',
  rows: [['music', '曲の 大きさ'], ['se', '効果音'], ['text', '文字の 速さ']],
  speeds: ['ゆっくり', 'ふつう', 'はやい', 'すぐ'],
  sample: 'これくらいの 速さで、みんなが 話すよ。',
  hold: '会話は、{A}を 押しっぱなしで 早送り。',
  muted: 'いまは Mキーで 音を 消している。',
};
function OptionScene(back) {
  const rows = OPT_TEXT.rows, max = (k) => (k === 'text' ? OPT_TEXT.speeds.length - 1 : OPT_MAX);
  const list = List([...rows.map(([k, t]) => ({ k, t })), { t: MOVE_TEXT.title, f: openMove }, { t: OPT_TEXT.back, f: () => go(back()) }], (it) => { if (it.k) change(it.k, 1, true); else it.f(); }, () => go(back()));
  let from = tick;
  const valueOf = (k) => (k === 'text' ? OPT_TEXT.speeds[opt.text] : opt[k] || OPT_TEXT.off);
  function change(k, d, loop) {
    const n = max(k) + 1, v = loop ? (opt[k] + d + n) % n : Math.min(max(k), Math.max(0, opt[k] + d));
    opt[k] = v;
    if (k !== 'text') opt.mute = false; else from = tick;
    saveOpt(); beep(520, 0.06);
    live.textContent = `${rows.find((r) => r[0] === k)[1]} ${valueOf(k)}`;
  }
  return {
    song: song || 'home',
    press(k) {
      const it = list.items[list.i];
      if ((k === 'left' || k === 'right') && it.k) return change(it.k, k === 'left' ? -1 : 1);
      list.press(k);
    },
    tap(x, y) {
      const i = list.rects.findIndex(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
      if (i < 0) return;
      list.i = i;
      if (!list.items[i].k) return list.press('a');
      if (x >= 146) change(list.items[i].k, x < 212 ? -1 : 1); else beep(440);
    },
    draw() {
      stars(90, 909);
      text(OPT_TEXT.title, 160, 14, YELLOW, 'center');
      list.items.forEach((it, i) => {
        const y = 34 + i * 27, on = list.i === i, c = on ? YELLOW : '#fff';
        list.rects[i] = [20, y, 280, 26]; box(20, y, 280, 25, c);
        if (on) cursor(32, y + 9);
        text(it.t, 46, y + 6, c);
        if (!it.k) return;
        const v = opt[it.k];
        text('←', 152, y + 6, v > 0 ? c : '#505050'); text('→', 272, y + 6, v < max(it.k) ? c : '#505050');
        if (it.k === 'text' || !v) return text(String(valueOf(it.k)), 218, y + 6, c, 'center');
        for (let n = 0; n < OPT_MAX; n++) rect(177 + n * 17, y + 7, 14, 11, n < v ? c : '#34345c');
      });
      box(8, 172, 304, 60);
      const s = OPT_TEXT.sample, gap = TEXT_GAP[opt.text], n = gap ? Math.floor((tick - from) / gap) : s.length;
      if (n > s.length + 90 && gap) from = tick;
      text(s.slice(0, n), 20, 182);
      text(OPT_TEXT.hold.replace('{A}', A), 20, 196, GRAY);
      text(opt.mute ? OPT_TEXT.muted : `← → で かえる　${COARSE ? 'B' : 'X'}：もどる`, 20, 210, GRAY);
    },
  };
}
