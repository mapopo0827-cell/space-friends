const LOST_AT = [1, 3, 5, 7];

const LOST = {
  hello: [
    ['「あの……。まいごです。」', '「さっきから いたんですけど。……よく 気づかれないんです、わたし。」'],
    ['「あ、また お会いしました。……はじめまして？ いえ、前にも いました。」', '「また まいごです。」'],
    ['「すみません。みんなの うしろを 歩いていたら、だれも いなくなって いました。」'],
    ['「まいごに なるの、だんだん うまく なってきました。」'],
  ],
  want: {
    kutsu: '「足が つめたいんです。……足に かぶせる、あったかい 物が ほしくて。」',
    anko: '「おなかが すいて。……あまくて、つぶつぶした 物が 食べたいです。」',
    hana: '「さびしくて。……ピンクで、小さくて、いい においの 物が あれば……。」',
    light: '「暗いのが こわくて。……ふると 光る 物、もって いませんか。」',
    koori: '「歩きすぎて、あついんです。……ひんやりした 物が ほしいです。」',
    banana: '「力が 出なくて。……黄色くて、皮を むいて 食べる 物、ありませんか。」',
  },
  thanks: {
    kutsu: '「あったかい……。右と 左で 色が ちがうの、うれしいです。」',
    anko: '「あまい……。つぶが ぜんぶ、べつの 味が します。……気のせいでした。」',
    hana: '「いい におい。……もって いると、だれかに 気づいて もらえそうです。」',
    light: '「わあ、光った。……わたし、いま ちょっと 目立って います？」',
    koori: '「ひんやり……。生きかえりました。まだ 生きて いましたけど。」',
    banana: '「むけました。……はじめて、主役の 気分です。」',
  },
  wrong: '「うれしいです。でも、これじゃ なくて……。すみません、お返しします。」',
  bye: ['「あ。あそこ、うちの 星です。……となりでした。」', '「おれいに、これを どうぞ。ふたりで つかう きっぷです。」'],
};

const PLAYS = [
  { id: 'tsuri', name: '星つり', how: `流れてくる 星が、まん中の 輪に 入ったら ${COARSE ? '画面を タップ' : 'Z'}！ 9こ つれたら 大成功だ。` },
  { id: 'kakure', name: 'かくれんぼ', how: `岩の うしろから、ときどき 頭が 見える。見つける チャンスは 3回だ。` },
  { id: 'yaki', name: 'マシュマロ焼き', how: `こんがり きつね色に なったら ${COARSE ? '画面を タップ' : 'Z'}！ 3こ 焼いて、2こ うまく 焼けたら 大成功だ。` },
];
const PLAY_LINES = {
  tako: { good: '「……え、俺 いま 楽しんでた？ うわ、だるくない。」', bad: '「まあ、こんなもんだろ。……もう 1回 やる？」' },
  bancho: { good: '「やったッス！！ ……あ、いまの 声、ないしょで お願いするッス。」', bad: '「ま、負けたんじゃ ねえッス。ゆずって やったッス。」' },
  ishi: { good: '「……」|石が、いつもより 1ミリ 高い ところに いる。', bad: '「……」|石は 気に していない ようだ。' },
  lovely: { good: '「うまいじゃない。……条件、1つ へらして あげる。」', bad: '「いいのよ。できない人の ほうが、かわいいもの。」' },
  gorilla: { good: '「ウホーッ！ 今夜は 楽しくて ねむれない ウホ。」', bad: '「どこで まちがえた ウホ……。3日 考えて、また いどむ ウホ。」' },
  kurage: { good: '「……うれしいです。その場で 100歩 歩いて います。」', bad: '「……ころんでも、1歩は 1歩です。」' },
  hanhan: { good: '緑「Perfect！！」|青「おれたちの 勝利だ！！」', bad: '緑「Oh……Nice try。」|青「つぎは 勝つ！ 修行だ！」' },
  santa: { good: '「ほっほ。わしが プレゼントを もらった 気分じゃ。」', bad: '「よいよい。ざんねん賞は、わしの 笑顔じゃ。」' },
  kao: { good: '「いまの わたし、すごく いい 顔 していませんでしたか？」', bad: '「くやしい 顔も……わるく ないですね。」' },
  maou: { good: '「フハハハ！ 見たか！ ……見たよな？ ちゃんと 見てたよな？」', bad: '「ぬう……。魔王が 負けるのは、なれておる。」' },
  remi: { good: '「♪♪♪！ ……いまの 気もち、歌詞に します♪」', bad: '「ざんねん♪ ……ざんねんも、いい 言葉です♪」' },
  sabakan: { good: '「やるやん！ 今日は なんも 考えんと 笑ったわ。」', bad: '「ええて、ええて。けが してへんか？ それだけや。」' },
  radio: { good: '「お見事！ これぞ 本日の 大トリで ございやす。」', bad: '「しくじりも、語れば 笑い話。もうけもんです。」' },
  ebi: { good: '「やりました！ ……あ、すみません、大声を。……いえ、あやまりません。」', bad: '「申し訳 ございません。……でも、楽しかったです。」' },
  nobbo: { good: '「……ナイス。いまの、リプレイで 見たい。」', bad: '「……ドンマイ。初見なら、うまいほう。」' },
  implant: { good: '「たのしい〜！ ……うん、ほんとに 楽しい。」', bad: '「わかる〜、むずかしいよね。……わたしも できなかったし。」' },
  mimiko: { good: '「さいこーー！！ アンコール！！ アンコール！！」', bad: '「失敗しても 笑顔！！ アイドルだもん！！」' },
  clara: { good: '「すごぉい……。3人に 見えるきみが、3人とも かっこいい。」', bad: '「しっぱい しちゃったぁ。……床に なぐさめて もらお。」' },
  ufo: { good: '「まあ、大成功！ 『大西洋』って 出たけど、大成功よ！」', bad: '「ざんねん、『残念』。……こういう ときだけ、ちゃんと 出るのよねえ。」' },
  kame: { good: '「できた……！ 外って、たまに いいね。……もう 5分 いる？」', bad: '「つかれた。……でも、こたつが いつもより あったかいや。」' },
};

function canGet() {
  const kinds = new Set(Object.keys(S.items));
  for (const p of PLANET_IDS) if (locals(p).length) for (const d of dropsOn(p)) kinds.add(d.item);
  return [...kinds];
}
function getLost() {
  if (S.lost) return;
  const planets = PLANET_IDS.filter((p) => locals(p).length), p = planets[Math.floor(Math.random() * planets.length)];
  const at = freeSpot(p);
  if (!at) return;
  S.lost = { p, x: at[0], y: at[1], want: null, met: false };
  notify('どこかの 星に、まいごの 子が いる。', 'maigo');
}
function LostScene(back) {
  const l = S.lost, who = 'まいご';
  let list = null, done = false;
  const leave = () => { save(); go(back); };
  const choices = canGet();
  if (!l.want || (choices.length && !choices.includes(l.want))) l.want = (choices.length ? choices : Object.keys(ITEMS))[Math.floor(Math.random() * (choices.length || Object.keys(ITEMS).length))];
  const menu = () => { list = List([{ t: 'あげる', f: gifts }, { t: 'もう1回 聞く', f: () => say(pagesOf([LOST.want[l.want]], who), menu) }, { t: 'またね', f: leave }], (it) => it.f(), leave); };
  const gifts = () => {
    const have = Object.keys(ITEMS).filter((k) => S.items[k]);
    if (!have.length) return say([{ t: 'あげる物が ない。星を 歩くと 落ちている。' }], menu);
    list = List([...have.map((k) => ({ t: `${ITEMS[k].name} ${S.items[k]}`, k })), { t: 'やめる' }], (it) => {
      if (!it.k) return menu();
      if (it.k !== l.want) return say(pagesOf([LOST.wrong], who), menu);
      if (!--S.items[it.k]) delete S.items[it.k];
      list = null; done = true;
      const first = !S.helped;
      S.helped++; S.tickets++; S.lost = null;
      countAct(); save();
      say([...pagesOf([LOST.thanks[it.k], ...LOST.bye], who), { t: '『おでかけきっぷ』を もらった！' },
        ...(first ? [{ t: 'わたしの星に 住んでいる子に 話しかけて『おでかけ』を えらぶと、いっしょに 遊びに 行ける。' }] : []),
        ...(S.home.length ? [] : [{ t: '……まだ、だれも 住んでいない。なかよくなった子を さそって みよう。' }])], leave);
    }, menu);
  };
  return {
    enter() {
      const lines = l.met ? [LOST.want[l.want]] : [...LOST.hello[Math.min(S.helped, LOST.hello.length - 1)], LOST.want[l.want]];
      l.met = true; save();
      say(pagesOf(lines, who), menu);
    },
    press(k) { if (list) list.press(k); }, tap: (x, y) => list && list.tap(x, y),
    draw() {
      stars(70, 515); text('まいごの子', 12, 12);
      sprite('maigo', 160, 128 - ((tick >> 5) & 1), 4);
      if (!done && (tick % 80) < 40) rect(178, 88 + (tick % 80) / 3, 4, 4, '#70c0ff');
      if (dlg || !list) return;
      box(8, 140, 180, 92); text('まいごの子が、すこし', 20, 150, YELLOW); text('ふるえている。', 20, 166, YELLOW);
      box(196, 140, 116, 92);
      const n = list.items.length, gap = n > 5 ? 12 : 16;
      list.items.forEach((it, i) => { const y = 148 + i * gap; list.rects[i] = [196, y - 2, 116, gap]; text(it.t, 216, y, list.i === i ? YELLOW : '#fff'); if (list.i === i) cursor(205, y + 3); });
    },
  };
}

function PlayMenuScene(id, back) {
  const r = RESIDENTS[id];
  let list = null;
  return {
    enter() {
      say([{ t: `${r.short}と どこかへ 遊びに 行こう。` }], () => {
        list = List([...PLAYS.map((p) => ({ t: p.name, p })), { t: 'やっぱり やめる' }], (it) => {
          if (!it.p) return go(back());
          S.tickets = Math.max(0, S.tickets - 1); save(); mark('play', it.p.id);
          go({ tsuri: FishScene, kakure: HideScene, yaki: RoastScene }[it.p.id](id, it.p, back));
        }, () => go(back()));
      });
    },
    press(k) { if (list) list.press(k); }, tap: (x, y) => list && list.tap(x, y),
    draw() {
      stars(90, 717, 140); rect(0, 140, W, 100, '#2a5a48'); rect(0, 140, W, 3, '#58c058');
      sprite('hero', 120, 144, 2); sprite(look(id), 200, 144 - (id === 'ishi' ? 0 : (tick >> 5) & 1), 2);
      if (!list || dlg) return;
      box(8, 150, 304, 82); text('なにを して 遊ぶ？', 20, 158, GRAY);
      list.items.forEach((it, i) => { const y = 173 + i * 14; list.rects[i] = [8, y - 2, 304, 14]; text(it.t, 34, y, list.i === i ? YELLOW : '#fff'); if (list.i === i) cursor(22, y + 3); });
    },
  };
}
function playEnd(id, good, result, back) {
  const r = RESIDENTS[id];
  S.aff[id] = Math.min(MAX_AFF, aff(id) + (good ? 2 : 1));
  countAct(); save();
  beep(good ? 990 : 330, 0.15, 0.04);
  say([{ t: result }, ...pagesOf(split(PLAY_LINES[id][good ? 'good' : 'bad']), r.short),
    { t: S.naka[id] ? 'なぜだろう。ずっと 前にも、こうして 遊んだ 気がする。' : `${r.short}と、もっと なかよく なった！` }], () => go(back()));
}

function FishScene(id, play, back) {
  const TIME = 20 * 60;
  let t = 0, got = 0, wait = 0, flash = 0, next = 20, fish = [], running = false;
  const pull = () => {
    if (!running || wait) return;
    const hit = fish.find((f) => Math.abs(f.x - 160) < 12);
    if (hit) { fish = fish.filter((f) => f !== hit); got++; flash = 20; wait = 8; beep(700 + got * 30, 0.08); } else { wait = 45; beep(180, 0.08); }
  };
  return {
    enter() { say([{ t: play.how }], () => { running = true; }); },
    press(k) { if (k === 'a') pull(); }, tap: pull,
    update() {
      if (!running) return;
      t++; if (wait) wait--; if (flash) flash--;
      if (--next <= 0) { const d = Math.random() < 0.5 ? 1 : -1; fish.push({ x: 160 - d * 175, v: d * (1.5 + Math.random() * 1.6) }); next = 45 + Math.random() * 25; }
      fish.forEach((f) => { f.x += f.v; }); fish = fish.filter((f) => Math.abs(f.x - 160) < 180);
      if (t >= TIME) { running = false; playEnd(id, got >= 9, got ? `星が ${got}こ つれた！${got >= 9 ? ' 大成功だ！' : ''}` : '1こも つれなかった。', back); }
    },
    draw() {
      stars(110, 818, 170); rect(0, 176, W, 64, '#3a2a68'); rect(0, 176, W, 3, '#7a5cc0');
      sprite('hero', 120, 180, 2); sprite(look(id), 210, 180, 2);
      rect(134, 150, 2, 14, '#a87848'); for (let i = 0; i < 13; i++) rect(135 + i * 2, 150 - i * 3, 2, 4, '#a87848');
      const c = flash ? '#fff' : wait ? '#606060' : YELLOW; rect(160, 88, 1, 24, '#c0c0c0');
      for (const [a, b, w, h] of [[-9, -13, 18, 2], [-9, 11, 18, 2], [-13, -9, 2, 18], [11, -9, 2, 18]]) rect(160 + a, 76 + b, w, h, c);
      for (const f of fish) { rect(f.x - 1, 71, 3, 11, YELLOW); rect(f.x - 5, 75, 11, 3, YELLOW); rect(f.x - 3, 73, 7, 7, YELLOW); for (let i = 1; i < 5; i++) rect(f.x - Math.sign(f.v) * (6 + i * 5), 76, 3, 1, '#8a7a30'); }
      box(8, 8, 90, 24); text(`星 ${got} / 9`, 19, 14); box(214, 8, 98, 24); rect(224, 18, 78, 4, '#404040'); rect(224, 18, 78 * (1 - t / TIME), 4, YELLOW);
    },
  };
}

function HideScene(id, play, back) {
  const xs = [36, 98, 160, 222, 284], G = 168;
  let at = Math.floor(Math.random() * 5), pick = 2, tries = 3, t = 0, running = false, found = false, wrong = {};
  const guess = () => {
    if (!running || wrong[pick]) return;
    if (pick === at) { running = false; found = true; beep(880, 0.15); return playEnd(id, true, `見つけた！ ${RESIDENTS[id].short}だ！ 大成功！`, back); }
    wrong[pick] = 40; tries--; beep(180, 0.1);
    if (!tries) { running = false; found = true; playEnd(id, false, `${RESIDENTS[id].short}は、べつの 岩から 出てきた。`, back); }
  };
  return {
    enter() { say([{ t: play.how }], () => { running = true; }); },
    press(k) { if (k === 'left' || k === 'right') { pick = (pick + (k === 'left' ? 4 : 1)) % 5; beep(440); } if (k === 'a') guess(); },
    tap(x, y) { const n = xs.findIndex((a) => Math.abs(a - x) < 30); if (n >= 0 && y > 90 && y < 200) { if (n === pick) guess(); else pick = n; } },
    update() {
      if (!running) return;
      for (const k in wrong) if (!--wrong[k]) delete wrong[k];
      if (++t % 110 === 0) { const n = at + [-1, 0, 1][Math.floor(Math.random() * 3)]; at = Math.min(4, Math.max(0, n)); }
    },
    draw() {
      stars(80, 919, 120); rect(0, 130, W, 110, '#2a5a48'); rect(0, 130, W, 3, '#58c058');
      const p = t % 110, up = found ? 1 : running && p > 50 && p < 84 ? Math.min(1, (p - 50) / 6, (84 - p) / 6) : 0, h = IMG[look(id)].height;
      if (up) sprite(look(id), xs[at], G - 24 + Math.max(0, h - 11 * up) - (found ? h - 11 : 0));
      xs.forEach((x, n) => {
        if (found && n === at) return;
        rect(x - 22, G - 20, 44, 20, '#7a7a8a'); rect(x - 18, G - 24, 36, 4, '#7a7a8a'); rect(x - 14, G - 22, 12, 4, '#a0a0b0'); rect(x - 22, G - 3, 44, 3, '#50505e');
        if (wrong[n]) text('いない', x, G - 40, GRAY, 'center');
      });
      if (running) cursorDown(xs[pick], G - 44 - ((tick >> 4) & 1));
      sprite('hero', 160, 222, 2);
      box(8, 8, 104, 24); text(`のこり ${tries}回`, 19, 14);
    },
  };
}
function cursorDown(x, y) { for (let i = 0; i < 5; i++) rect(x - 5 + i, y + i * 2, 11 - i * 2, 2, YELLOW); }

function RoastScene(id, play, back) {
  const COLORS = [[0, '#ffffff'], [35, '#fff0d0'], [55, '#f8d890'], [70, '#e8a040'], [90, '#8a5028'], [104, '#302018']];
  let heat = 0, v = 0.5, n = 0, ok = 0, rest = 0, last = '', running = false;
  const color = (h) => COLORS.filter(([a]) => h >= a).pop()[1];
  const start = () => { heat = 0; v = 0.42 + Math.random() * 0.4; last = ''; };
  const pull = () => {
    if (!running || rest) return;
    const good = heat >= 70 && heat < 90;
    n++; if (good) ok++; beep(good ? 880 : 200, 0.1); last = good ? 'こんがり！' : heat < 70 ? 'まだ 生やけ……' : 'こげた……'; rest = 60;
  };
  return {
    enter() { start(); say([{ t: play.how }], () => { running = true; }); },
    press(k) { if (k === 'a') pull(); }, tap: pull,
    update() {
      if (!running) return;
      if (rest) { if (!--rest) { if (n >= 3) { running = false; playEnd(id, ok >= 2, `${ok}こ、こんがり 焼けた。${ok >= 2 ? '大成功だ！' : ''}`, back); } else start(); } return; }
      heat += v; if (heat > 118) pull();
    },
    draw() {
      stars(90, 929, 150); rect(0, 170, W, 70, '#3a2a28'); rect(0, 170, W, 3, '#6a4a40');
      sprite('hero', 80, 178, 3); sprite(look(id), 246, 178, 2);
      rect(140, 176, 40, 5, '#6a4028'); rect(146, 171, 28, 5, '#8a5838');
      for (let i = 0; i < 7; i++) { const h = 14 + Math.sin(tick / 5 + i * 2) * 7 + (3 - Math.abs(3 - i)) * 5; rect(143 + i * 5, 171 - h, 5, h, i % 2 ? '#ff8030' : '#ffc040'); }
      for (let i = 0; i < 12; i++) rect(102 + i * 4, 140 - i * 2, 5, 2, '#a87848');
      rect(148, 104, 22, 18, color(heat)); rect(150, 102, 18, 22, color(heat));
      if (last) text(last, 160, 78, last === 'こんがり！' ? YELLOW : GRAY, 'center');
      box(8, 8, 128, 24); text(`${Math.min(3, n + (rest ? 0 : 1))}こめ　こんがり ${ok}`, 19, 14);
    },
  };
}
