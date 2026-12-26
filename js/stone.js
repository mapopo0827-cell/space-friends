const STONE_VOICE = '「ひろった石の 名前、しってる？」';
const STONE = {
  start: ['……この声は、きみを よんでいない。', 'むらさき星の 道ばたで、石が ふるえている。', '「……きみ。声が、聞こえる。はじめて。」', '「わたしを、よんでる。……なんて こたえれば いい？」'],
  asks: [
    { q: '「ひろった石の 名前、しってる？ まるくて、はいいろなの」', opts: [
      ['いっしょに しらべよう。', '「うん！ ずかん、もってくる！」'],
      ['きみが つけて いいよ。', '「ほんと？ じゃあ、すごいの かんがえる！」'],
      ['……', '「……きいてるんだ。おへんじ、ゆっくりで いいよ。」']],
      after: ['「こたえた。……わたし、こたえた。」', '石が、すこし あたたかく なった。'] },
    { q: '「お兄ちゃん、へやで お父さんと ゲームしてる。まざって いいかな」', opts: [
      ['ドアを たたいて みよう。', '「3回 たたいた！ ……あ、あいた！」'],
      ['『いれて』って 言おう。', '「いれてー！ って 言った！ 『むずいよ』だって！」'],
      ['ドアの 前まで いっしょに 行くよ。', '「石、ポケットに いれた。……よし、行く！」']],
      after: ['しばらくして、笑い声が 聞こえた。3人ぶんだった。', '「……にぎやかだね。いい 音。」'] },
    { q: '「ねえ。あなたの お名前は？」', name: true, before: ['「……名前。わたしの、名前。」', '「ずっと、自分で つけて みたかった。3つ 考えて ある。どれが いいと 思う？」'], opts: [['ころん'], ['となり'], ['ぽつり']] },
  ],
  named: ['「わたしの 名前は、{n}。」', '「{n}！ いい なまえ！ この石も、{n}に する！」'],
  end: ['「……行ってくる。夕方には、かえる。」', '「きみが さいしょに 話しかけて くれたから、わたしは 話せる。ありがとう。」', '{n}は ころがって、声の ほうへ 進んだ。だれにも 押されて いないのに。'],
};
const stoneHeard = () => VOICES.every((v) => clears[v.id]);
const stoneName = () => store.get('stone');
function StoneScene() {
  let step = -1, list = null, over = false, name = '';
  const fill = (a) => a.map((s) => s.split('{n}').join(name));
  const mine = (a) => pagesOf(a, name || '石'), voice = (t) => ({ who: 1, t, color: '#70e0ff' });
  const next = () => {
    const a = STONE.asks[++step];
    if (!a) return say(mine(fill(STONE.end)), () => { over = true; store.set('stone', name); stoneMark(); });
    say([voice(a.q), ...mine(a.before || [])], () => {
      list = List(a.opts.map(([t, r]) => ({ t, r })), (it) => {
        list = null;
        if (a.name) { name = it.t; const [me, kid] = fill(STONE.named); return say([...mine([me]), voice(kid)], next); }
        say([voice(it.r), ...mine(a.after)], next);
      });
    });
  };
  return {
    song: null,
    enter() { say(mine(STONE.start), next); },
    press(k) { if (list) list.press(k); else if (over && k === 'a') go(TitleScene()); },
    tap(x, y) { if (list) list.tap(x, y); else if (over) this.press('a'); },
    draw() {
      stars(110, 808);
      rect(0, 140, W, 100, '#3a2a68'); rect(0, 140, W, 3, '#7a5cc0');
      const roll = over ? Math.min(150, (tick % 100000 - rolled) * 0.5) : 0;
      sprite('hero', 116, 146, 2); sprite('ishi', 196 + roll, 146 - (!over && !dlg && (tick >> 4) & 1), 2);
      if (over) {
        text(`${name}`, 160, 30, YELLOW, 'center'); text('それは、だれかが はじめて よんだ 名前。', 160, 50, '#fff', 'center');
        if ((tick >> 5) & 1) text(A + ' で おわる', 160, 206, YELLOW, 'center');
      } else rolled = tick;
      if (list && !dlg) drawChoices(STONE.asks[step].name ? 'どれが いい？' : 'なんて こたえる？', list);
    },
  };
}
let rolled = 0;
function stoneMark() {
  const r = RESIDENTS.ishi, n = stoneName();
  if (!n) return;
  stoneMark.base = stoneMark.base || [r.idle].flat();
  r.idle = [...stoneMark.base, `石の 下に、小さな 字で『${n}』と 書いて ある。`];
}
