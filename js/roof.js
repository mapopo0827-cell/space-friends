const BACKS = {
  hero: { fix: [[0, 3, 16, 6, 'fk', 'h'], [3, 10, 10, 6, 'y', 'b']], put: [[5, 11, 'wwwwww'], [5, 12, 'wwwwww'], [5, 13, 'wwwwww']], sink: 3 },
  tako: { fix: [[0, 0, 16, 12, 'abd', 'c']], sink: 3 },
  bancho: { px: ['....aaaaaa....', '...aaffaaaa...', '..aaaaaaaaaa..', '..aaaaaaaaaa..', '..bbbbbbbbbb..', '.bbcbbccbbcbb.', '.bbbbbccbbbbb.', '.bcbbbccbbbcb.', '.bbbcbccbcbbb.', '..bbbbccbbbb..', '..bcbbccbbcb..', '...bbccccbb...', '....bccccb....', '....bb..bb....', '....bb..bb....'], sink: 2 },
  ishi: { fix: [[0, 0, 16, 9, 'c', 'a']], sink: 1 },
  lovely: { fix: [[4, 5, 16, 9, 'djfgh', 'b']], put: [[7, 7, 'c'], [12, 6, 'c'], [16, 8, 'c'], [9, 10, 'c'], [14, 11, 'c']], sink: 4 },
  gorilla: { fix: [[8, 6, 16, 16, 'ec', 'd']], put: [[12, 21, 'cccccccc'], [11, 20, 'c'], [20, 20, 'c']], sink: 3 },
  kurage: { fix: [[2, 7, 16, 2, 'db', 'a']], sink: 5 },
  hanhan: { fix: [[2, 7, 9, 8, 'bg', 'a'], [11, 7, 9, 8, 'dg', 'c']], sink: 3 },
  santa: { fix: [[4, 8, 16, 5, 'kw', 'e'], [3, 13, 18, 5, 'w', 'r'], [6, 18, 12, 1, 'y', 'b']], sink: 2 },
  kao: { fix: [[3, 4, 14, 11, 'nwkG', 'g']], put: [[9, 1, 'GG'], [9, 3, 'GG'], [9, 5, 'GG'], [9, 7, 'GG'], [9, 9, 'GG']], sink: 1 },
  maou: { fix: [[4, 5, 24, 10, 'kwy', 'v'], [6, 16, 20, 6, 'cV', 'v']], put: [[15, 5, 'll'], [14, 6, 'llll'], [15, 9, 'll'], [14, 10, 'llll'], [15, 13, 'll'], [14, 14, 'llll'], [15, 17, 'll'], [14, 18, 'llll']], sink: 3 },
  remi: { fix: [[7, 5, 14, 9, 'cdgb', 'a'], [9, 15, 10, 1, 'e', 'f']], put: [[10, 6, 'b'], [16, 8, 'b'], [12, 10, 'b'], [9, 12, 'b']], sink: 4 },
  sabakan: { fix: [[6, 2, 11, 9, 'cefgd', 'a'], [4, 9, 10, 17, 'c', 'a']], put: [[8, 12, 'b'], [6, 14, 'b'], [8, 16, 'b'], [6, 18, 'b'], [8, 20, 'b']], sink: 4 },
  radio: { fix: [[2, 6, 14, 10, 'bcdf', 'a']], put: [[5, 8, 'ffffffff'], [5, 10, 'ffffffff'], [5, 12, 'ffffffff']], sink: 3 },
  ebi: { fix: [[3, 5, 10, 5, 'edf', 'b'], [4, 10, 8, 1, 'f', 'c'], [2, 11, 12, 1, 'f', 'b'], [4, 12, 8, 1, 'f', 'c'], [2, 13, 12, 1, 'f', 'b'], [4, 14, 8, 1, 'f', 'c']], sink: 2 },
  nobbo: { fix: [[3, 5, 14, 8, 'bcd', 'a']], sink: 11 },
  implant: { fix: [[0, 4, 16, 3, 'kc', 'w']], sink: 7 },
  mimiko: { fix: [[3, 12, 16, 7, 'defghik', 'a'], [3, 4, 5, 5, 'c', 'a'], [12, 5, 5, 4, 'c', 'a']], put: [[9, 19, 'ffff'], [9, 20, 'ffff'], [10, 21, 'ff']], sink: 3 },
  clara: { fix: [[2, 11, 16, 8, 'bcfgh', 'a']], sink: 3 },
  ufo: { fix: [[6, 4, 10, 5, 'fk', 'g']], sink: 2 },
  kame: { px: ['...aa...fffff.....', '..aaaa.fffffff....', '..aaaa.fffffff....', 'bbbbbbbbbbbbbbbbbb', 'bbbbbbbbbbbbbbbbbb', '.cccccccccccccccc.', '.ccdccdccdccdccdc.', '.cccccccccccccccc.', 'ccccdccdccdccdcccc', 'cccccccccccccccccc', 'ccdccdccdccdccdccc', 'cccccccccccccccccc', '..fff........fff..', '..fff........fff..'], sink: 2 },
};
function backRows(id) {
  const b = BACKS[id];
  if (b.px) return b.px;
  const g = SPRITES[id].px.map((r) => [...r]);
  for (const [x, y, w, h, from, to] of b.fix) for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (g[j] && from.includes(g[j][i])) g[j][i] = to;
  for (const [x, y, s] of b.put || []) [...s].forEach((c, i) => { if (g[y] && g[y][x + i] && g[y][x + i] !== '.') g[y][x + i] = c; });
  return g.map((r) => r.reverse().join(''));
}
const backImg = {};
function backOf(id) {
  if (backImg[id]) return backImg[id];
  const rows = backRows(id), pal = SPRITES[id].pal, c = document.createElement('canvas');
  c.width = Math.max(...rows.map((r) => r.length)); c.height = rows.length;
  const g = c.getContext('2d');
  rows.forEach((r, y) => [...r].forEach((k, x) => { if (pal[k]) { g.fillStyle = pal[k]; g.fillRect(x, y, 1, 1); } }));
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16, 16, 72, 0.32)'; g.fillRect(0, 0, c.width, c.height);
  return backImg[id] = c;
}

const ROOF = {
  tako: { talk: '「のぼるの、だるかった。……でも、星って、寝ころがると 近いんだな。」|「なあ。この旅、もうすぐ おわる 気が しない？」', meet: '「……じゃあ、さよならは 言わない。言うの だるいし。」', keep: '「うん。今夜の ぶん、足 1本に しまっとく。……8本も あって よかった。」', naka: '「左の いちばん前の 足、きみの せなかに まわしてるの、気づいてる？」' },
  bancho: { talk: '「屋根の 上は 番長の 場所ッス。……ひとりだと、すこし 広すぎたッス。」|「あした、なにか おわるッスか？ ……むねの あんこが、そわそわ するッス。」', meet: '「押忍！ 約束ッス！ ……いま こっち 見たら だめッス。目から 汗ッス。」', keep: '「……かっこいいッス。それ、俺が 言いたかったッス。」', naka: '「となりに いると、焼きたてみたいに あったかいッス。……朝まで、こうしてて いいッスか。」' },
  ishi: { talk: '「……」|「星も、石なんだって。……すごく 遠くの、光る 石。」|「おわりって、すこし こわいね。」', meet: '「……うん。わたしは、うごかないから。」', keep: '「なくならないのは、とくい。……石だから。」', naka: '「重いのに、屋根まで はこんで くれて、ありがとう。……ここが、いちばん 高い 思い出。」' },
  lovely: { talk: '「あの星の 光、何百年も まえの ものなんですって。……わたしより 年上ね。ふふ。」|「ねえ。あなた、どこかへ 行って しまうの？」', meet: '「……待つのは とくいよ。でも、あんまり 待たせないで。」', keep: '「そうね。花は ちっても、咲いたことは なくならないもの。」', naka: '「理想の 人と、理想の 星空。……条件の 紙、もう 1まい 書いて おけば よかった。」' },
  gorilla: { talk: '「UFOを 屋根に とめたら、かわらが 3まい われた ウホ。ごめん ウホ。」|「……星は、なんで おわらない ウホ？ 旅は、なんで おわる ウホ？」', meet: '「じゃあ、おわりは 入口 ウホ。……いい 答え ウホ。」', keep: '「なくならない ものが 1つ あれば、こわくない ウホ。」', naka: '「3日 考えなくても、わかる ウホ。きみと いる 今が、いちばん いい ウホ。」' },
  kurage: { talk: '「……屋根まで 38歩でした。とても えらいです。」|「星が、海の あわに 見えます。……あしたの 散歩は、ありますか。」', meet: '「……では、つづきの 歩数から 数えます。0には もどしません。」', keep: '「はい。今夜の ぶんは、宝物の ほうに 入れました。」', naka: '「いま、顔を 見られなくて よかったです。……見たことの ない 顔を して いるので。」' },
  hanhan: { talk: '緑「Beautiful……。Texasの 夜みたいだ。」|青「星が 主人公 みたいに 光ってやがる。」|緑「……もうすぐ、エンディング なのかな。」', meet: '青「当然だ！ つづきは、つぎの 巻で！」|緑「See you、だね。Goodbyeじゃ なくて。」', keep: '緑「That\'s cool……。」|青「泣いてねえ！ ……泣いてるのは、緑の ほうだ！」', naka: '緑「3人で 1つの 屋根。」|青「せまくて、ちょうど いいな。」' },
  santa: { talk: '「えんとつの ある 屋根は、おちつくのう。……今夜は、ただ すわって おって よいのか。」|「おまえさん、なにか さびしい 顔の せなかを しとるぞ。」', meet: '「ほっほ。わしは 毎年 来るのが 仕事じゃ。……まかせて おけ。」', keep: '「うむ。もらった ものは、なくならん。……おまえさんから、もらったんじゃよ。」', naka: '「今夜が、わしの クリスマスじゃ。……やっと、もらう 側に なれたわい。」' },
  kao: { talk: '「せなか合わせも いいですが、おなじ ほうを 見るのも いいですね。」|「顔を 見せなくて いいので、ほんとうの ことを 言えそうです。……さびしいです。」', meet: '「では、つぎも この フードで います。目印です。」', keep: '「……はい。顔に 出せない くらい、うれしいです。」', naka: '「いま、フードの 中で 星が 1つ ふえました。……きみの ぶんです。」' },
  maou: { talk: '「フハハ……。声を 小さく しておる。夜なのでな。」|「あの星を 半分 やろうと 思ったが、やめた。……ぜんぶ、2人で 見れば よい。」|「……終わりが 来るのか。」', meet: '「うむ！ 魔王は、何度でも よみがえる もの。……そなたも そう しろ。」', keep: '「……記録した。われの、最初の 完成した 夜だ。」', naka: '「勇者より 先に、そなたに 会えて よかった。……この セリフは、台本に ない。」' },
  remi: { talk: '「しずかですね♪ ……『しずか』も、音楽の 1つ なんですよ。」|「曲が おわる まえの、さいごの 小節 みたいな 夜です。」', meet: '「では、おわりに『くりかえし』の 記号を 書いて おきます♪」', keep: '「はい♪ 聞こえなく なっても、曲は なくなりません。」', naka: '「……ふ、ふふん。……いまの、すこし 歌に なって ませんでした？♪」' },
  sabakan: { talk: '「見はりも、上からやと よう 見えるわ。……今夜は、異常なしや。」|「せやけど、わしの 勘が 言うとる。あした、なんか 変わるで。」', meet: '「せやな。……忘れもん すなよ。ハンカチ、アメちゃん、ほんで わしの こと。」', keep: '「……控え、とっとくわ。今夜の ぶん、3つに 分けて とっとくわ。」', naka: '「あんたの となりやと、眠なってくるわ。……はじめてや、こんなん。」' },
  radio: { talk: '「屋根の 上は、電波が よう 入りやす。……今夜は、しずかな 局ばかりで。」|「どんな 噺にも、おわりが ありやす。……切れて ほしいのは、こういう ときなんですがねえ。」', meet: '「では『おあとが よろしいようで』は、言わずに おきやしょう。」', keep: '「……ザザッ。いまのは 雑音じゃ ありやせん。鼻を すすった 音で。」', naka: '「2人だけの 深夜放送で ございやす。……お便りは、となりから どうぞ。」' },
  ebi: { talk: '「高い ところから 失礼します。……あ、あなたも 高い ところでしたね。」|「旅の おわりの ごあいさつを、下書き したのですが。……読めません。暗くて。」', meet: '「は、はい！ つぎの お約束、手帳の 最初の 行に 書きます！」', keep: '「……下書き、いらなく なりました。それが 言いたかったんです。」', naka: '「せなかが、まっすぐ です。……あなたの となりでは、エビも のびるのですね。」' },
  nobbo: { talk: '「……ここ、ぼくの 目の 高さと おなじ。きみに、見せたかった。」|「ラスボスの まえの、セーブポイント みたいな 夜だね。」', meet: '「……うん。ロードしたら、まず きみを さがす。」', keep: '「データが きえても、遊んだことは きえない。……それ、ずっと 思ってた。」', naka: '「……もうすこし、セーブしないで いて。セーブしたら、朝に なるから。」' },
  implant: { talk: '「星が きれい。わかる〜……って、だれも なにも 言ってないね。」|「……わたしが 思ったんだ。きれい、って。」|「ねえ。おわっちゃうの、いやだな。」', meet: '「うん。……根っこ、のこして おくね。また うまれるように。」', keep: '「……そっか。じゃあ、しっかり かみしめて おく。」', naka: '「これは 合わせてるんじゃ ないよ。……きみと おなじ 気持ちなの、うれしい。」' },
  mimiko: { talk: '「……今日は 小さい 声で 話すね。夜だし。」|「星が ぜんぶ、お客さん みたい。……ねえ、これって さいごの 曲の まえの 感じだよ。」', meet: '「うん！ アンコールは、呼ばれたら ぜったい 出るから！」', keep: '「……それ、いい 歌詞。アタシ、いつか 歌うね。」', naka: '「せなか 向けて 歌うの、はじめて。……お客さんより、きみの となりが いいや。」' },
  clara: { talk: '「お星さま、ぐるぐるしてるぅ。……今日は よってないから、ほんとに きれい。」|「ねぇ。クララが 忘れても、星は おぼえてて くれるかなぁ。」', meet: '「えへへぇ。じゃあ、まいにち『はじめまして』の れんしゅう しとくねぇ。」', keep: '「うん……。屋根は、床より 口が かたいもんねぇ。」', naka: '「リボン、かたほう もたれて いいよぉ。……ふかふかでしょぉ。」' },
  ufo: { talk: '「いい 夜ねえ。『良い 寄る』……あら、もっと 近くに 寄りましょうか。」|「おわかれって、いくつに なっても なれないものねえ。」', meet: '「ええ、『股』会いましょう。……また、よ。またね。」', keep: '「まあ……。その 言葉は、まちがえずに おぼえて おくわ。」', naka: '「あなたと 見た 星は、ぜんぶ 正しい 名前で 言えそうよ。」' },
  kame: { talk: '「こたつごと 屋根に のぼった。……ひっぱって くれて ありがとう。」|「カメは ゆっくりだから、おわりも ゆっくり 来ると 思ってた。」', meet: '「うん。……あと 5分だけ、おわりを 待って もらおう。」', keep: '「じゃあ、こうらに しまっとく。……いちばん あったかい ところに。」', naka: '「足、こたつに 入れて いいよ。……右がわ、あいてる。いつも。」' },
};
const ROOF_TEXT = {
  open: ['眠る まえに、屋根に のぼった。', 'つぎの 声が、さいごの 声に なる。……なぜか、そんな 気が した。'],
  sit: 'が、となりに すわった。',
  answers: ['きっと、また 会えるよ。', 'わすれても、今夜は なくならない。'],
  close: ['ふたりで、長いこと 星を 見ていた。', '……そろそろ 眠ろう。'],
  alone: ['となりには、まだ だれも いない。', '……つぎの 旅では、だれかを さそって みようかな。'],
};
function roofMate() {
  const naka = nakaList()[0];
  if (naka) return naka;
  const best = (l) => l.filter((id) => aff(id) > 0).sort((a, b) => aff(b) - aff(a))[0];
  return best(S.home) || best(RES_IDS.filter((id) => S.met[id])) || null;
}
const roofNight = () => S.tired && S.ch === NIGHTS.at(-1) && !S.roof;

function RoofScene() {
  const id = roofMate(), r = id && RESIDENTS[id], p = id && ROOF[id], close = id && !!S.naka[id];
  const speak = (s) => pagesOf(split(s), r.short), tell = (l) => l.map((t) => ({ t }));
  let list = null, here = false, sit = 0;
  const end = (pages) => say([...pages, ...tell(ROOF_TEXT.close)], () => { S.roof = 1; mark('roof', id); if (id) S.aff[id] = Math.min(MAX_AFF, aff(id) + 1); save(); go(DreamScene()); });
  return {
    song: 'home',
    enter() {
      say(tell(ROOF_TEXT.open), () => {
        if (!id) return say(tell(ROOF_TEXT.alone), () => { S.roof = 1; save(); go(DreamScene()); });
        here = true;
        say([{ t: r.short + ROOF_TEXT.sit }, ...speak(p.talk)], () => {
          list = List(ROOF_TEXT.answers.map((t, i) => ({ t, s: i ? p.keep : p.meet })), (it) => { list = null; end([...speak(it.s), ...(close ? speak(p.naka) : [])]); });
        });
      });
    },
    press(k) { if (list) list.press(k); }, tap: (x, y) => list && list.tap(x, y),
    draw() {
      const G = 148;
      if (here && sit < 40) sit++;
      for (let y = 0; y < G; y += 8) rect(0, y, W, 8, ['#070720', '#090926', '#0b0b2c', '#0e0e34', '#12123c', '#161646'][Math.min(5, y >> 5)]);
      for (let i = 0; i < 90; i++) { const x = (i * 71) % W, y = 24 + ((x * 0.22 + (i * 37) % 40) | 0); rect(x, y, i % 3 ? 1 : 2, 1, i % 4 ? '#3c3c78' : '#6a6ab0'); }
      stars(130, 2468, G);
      PLANET_IDS.forEach((k, i) => { if (!locals(k).length) return; const x = 40 + i * 60, y = 34 + (i % 2) * 22, q = PLANETS[k]; rect(x - 3, y - 4, 7, 9, q.edge); rect(x - 4, y - 3, 9, 7, q.edge); rect(x - 3, y - 2, 6, 5, q.ground); });
      const s = tick % 420; if (s < 40) for (let n = 0; n < 8; n++) rect(270 - s * 4 + n * 4, 18 + s * 1.6 - n * 2, 3, 2, n ? '#7a78b0' : '#fff');
      const put = (k, x, dx) => { const c = backOf(k), z = 3; ctx.drawImage(c, Math.round(x - c.width * z / 2 + dx), G + BACKS[k].sink * z - c.height * z, c.width * z, c.height * z); };
      const half = id ? backOf(id).width * 1.5 : 0, hx = id ? (close ? 124 : 112) - sit / 10 : 160;
      put('hero', hx, 0);
      if (here) put(id, hx + 24 + half + (close ? 4 : 16), (40 - sit) * 3);
      rect(0, G, W, H - G, '#5a2030');
      rect(0, G, W, 5, '#a04850'); rect(0, G + 5, W, 2, '#381420');
      for (let j = 0; j < 6; j++) for (let i = -1; i < 14; i++) { const x = i * 24 + (j % 2) * 12, y = G + 9 + j * 15; rect(x, y, 22, 12, '#74303c'); rect(x, y + 10, 22, 3, '#481a26'); rect(x + 2, y, 18, 2, '#8a3e48'); }
      if (close && here) drawNaka(hx + 20, 58 + Math.round(Math.sin(tick / 30) * 2));
      if (list && !dlg) drawChoices('なんて 言う？', list);
    },
  };
}
