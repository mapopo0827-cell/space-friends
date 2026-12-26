const THEME = 'G4 - C5 - E5 - D5 C5 | D5 - - B4 G4 - - . | A4 - C5 - E5 - G5 E5 | F5 - - E5 C5 - - . | G4 - C5 - E5 - G5 - | B5 - A5 G5 D5 - - . | A5 - G5 F5 - E5 C5 - | D5 - - - G4 - - . | E5 - A5 - - G5 E5 - | G5 - - E5 B4 - - . | F5 - A5 - - G5 F5 - | E5 - - - G4 - - . | A4 - C5 - F5 - A5 - | G5 - F5 E5 D5 - B4 - | C5 - - E5 G5 - E5 - | C5 - - - - - . .';
const SONGS = {
  title: { bpm: 116, wave: 'square', vol: 0.015,
    chords: 'C G Am F C G F G Am Em F C F G C C', arp: '0 1 2 1 0 1 2 1', bass: '0 - . 0 2 - 0 .', drum: 'k . h . s . h .',
    lead: THEME },
  ending: { bpm: 74, wave: 'triangle', vol: 0.045, bell: true,
    chords: 'C G F Dm Em G Dm G Am Em Dm C F G Am C', arp: '. 1 . 2 . 1 . 2', bass: '0 - - - 2 - - -', drum: '. . . . . . . .',
    lead: THEME },
  date: { bpm: 78, wave: 'triangle', vol: 0.04, bell: true,
    chords: 'F C Dm Am A# F Gm C Dm Am A# F Gm C F F', arp: '. 1 2 1 . 1 2 1', bass: '0 - - - 2 - - -', drum: '. . . . . . . .',
    lead: 'C5 - A4 C5 F5 - E5 - | E5 - - C5 G4 - - . | A4 - D5 F5 - E5 D5 - | C5 - - A4 - - . . | D5 - F5 - A#5 - A5 - | A5 - F5 C5 - - - . | A#4 - D5 - G5 - F5 - | E5 - - - . . . . | F5 - - E5 D5 - A4 - | C5 - - E5 - - . . | D5 - - F5 D5 - A#4 - | C5 - - A4 - - . . | G4 - A#4 - D5 - G5 - | E5 - G5 - C5 - - . | A4 - C5 - F5 - C5 - | F5 - - - - . . .' },
  spear: { bpm: 168, wave: 'square', vol: 0.014,
    chords: 'Em Em C D Em Em C B Am Em C D Am Em B B', arp: '. 1 . 2 . 1 . 2', bass: '0 0 8 0 0 0 8 0', drum: 'k h s h k k s h',
    lead: 'E5 . E5 G5 . E5 B4 . | E5 . E5 G5 . A5 G5 . | G5 . E5 C5 . E5 G5 . | F#5 . D5 A4 . D5 F#5 . | E5 . E5 G5 . E5 B4 . | E5 . G5 B5 . A5 G5 . | E5 . G5 C6 . B5 G5 . | F#5 . D#5 B4 . D#5 F#5 . | A5 - - E5 C5 - E5 . | G5 - - E5 B4 - E5 . | G5 - - E5 C5 - E5 . | F#5 - - D5 A4 - D5 . | A5 . A5 C6 . A5 E5 . | B5 . G5 E5 . G5 B5 . | D#5 . F#5 A5 . F#5 D#5 . | B5 - - - . B4 D#5 F#5' },
  purple: { bpm: 92, swing: 0.16, wave: 'square', vol: 0.016,
    chords: 'Am D Am D F G C E F G Em Am F G Am Am', arp: '. 1 . 2 . 1 . 2', bass: '0 - - 2 0 - . .', drum: 'k . h . s . h h',
    lead: 'A4 - C5 E5 - D5 C5 - | A4 - - F#4 - A4 - . | A4 - C5 E5 - G5 E5 - | F#5 - E5 D5 - - . . | C5 - A4 C5 - F5 E5 - | D5 - B4 D5 - - . . | E5 - D5 C5 - G4 - - | G#4 - B4 - E5 - - . | A4 - - C5 F5 - E5 - | D5 - - B4 G4 - - . | G4 - B4 E5 - D5 B4 - | C5 - - A4 - - . . | F5 - E5 C5 - A4 C5 - | D5 - G5 - F5 D5 B4 - | C5 - B4 A4 - E4 A4 - | A4 - - - . . . .' },
  stage: { bpm: 150, wave: 'square', vol: 0.015,
    chords: 'F G Em Am F G C C Am Em F C Dm Em F G', arp: '0 1 2 1 0 1 2 1', bass: '0 8 0 8 0 8 0 8', drum: 'k h s h k h s h',
    lead: 'A4 C5 . C5 F5 - E5 D5 | D5 . B4 . G5 - F5 E5 | E5 . G5 . B5 - A5 G5 | E5 - C5 . A4 . C5 E5 | F5 . F5 E5 F5 . A5 . | G5 . F5 E5 D5 . B4 . | C5 . E5 . G5 . E5 . | C6 - - . G5 . C6 . | A5 - - G5 E5 - C5 . | G5 - - E5 B4 - . . | A5 - - G5 F5 - C5 . | E5 - G5 - C5 - . . | D5 . F5 . A5 . F5 . | E5 . G5 . B5 . G5 . | A5 . A5 G5 F5 . A5 . | B5 - - A5 G5 - D5 .' },
  sand: { bpm: 104, wave: 'sawtooth', vol: 0.013,
    chords: 'E E F E Am G F E Am Am Dm E F Dm E E', arp: '. . 2 . . 1 2 .', bass: '0 - . 0 2 - . .', drum: 'k . . h s . k .',
    lead: 'E4 - F4 G#4 - - A4 - | B4 - A4 G#4 - F4 E4 - | A4 - C5 - B4 A4 - F4 | G#4 - - - . . . . | A4 - B4 C5 - - D5 - | D5 - C5 B4 - A4 G4 - | A4 - C5 A4 - G4 F4 - | E4 - - G#4 B4 - - . | E5 - - C5 - A4 C5 - | E5 - D5 C5 - B4 A4 - | F5 - - D5 - A4 D5 - | E5 - D5 C5 B4 - G#4 - | C5 - A4 F4 - A4 C5 - | D5 - C5 A4 - F4 A4 - | G#4 - A4 B4 - C5 B4 - | E4 - - - . . . .' },
  yuki: { bpm: 108, wave: 'triangle', vol: 0.045, bell: true,
    chords: 'C Am F G C Am Dm G F C F G Am F G C', arp: '. . 1 . 2 .', bass: '0 - - - . .', drum: '. . . . . .',
    lead: 'G5 - E5 - C5 - | E5 - - - A5 - | A5 - F5 - C5 - | D5 - - - . . | E5 - G5 - C6 - | C6 - A5 - E5 - | F5 - A5 - F5 - | G5 - - - . . | A5 - C6 - A5 - | G5 - E5 - - - | F5 - A5 - F5 - | D5 - G5 - - - | C6 - B5 - A5 - | A5 - F5 - C5 - | D5 - G5 - B4 - | C5 - - - . .' },
  machi: { bpm: 96, swing: 0.1, wave: 'triangle', vol: 0.045,
    chords: 'FM7 Em7 Dm7 CM7 FM7 Em7 Dm7 G7 Am7 D7 Dm7 G7 FM7 Em7 Dm7 G7', arp: '. 1 . 3 2 . 3 .', bass: '0 - . 0 2 - . .', drum: 'k . h . s . h .',
    lead: 'A4 - C5 - E5 - C5 . | D5 - B4 - G4 - - . | F4 - A4 - C5 - A4 . | B4 - G4 - E4 - - . | A4 - C5 - E5 - G5 - | G5 - E5 D5 - B4 - . | C5 - A4 C5 - D5 F5 - | D5 - - - B4 - . . | C5 . C5 E5 - G5 E5 - | F#5 - - D5 - A4 - . | F5 . F5 D5 - C5 A4 - | B4 - D5 F5 - D5 - . | E5 - C5 - A4 - C5 - | D5 - - G4 - B4 - . | C5 - A4 F4 - A4 C5 - | B4 - - - . . . .' },
  home: { bpm: 84, wave: 'triangle', vol: 0.045,
    chords: 'G D Em C G D C G C D Bm Em Am D G G', arp: '0 1 2 1 0 1 2 1', bass: '0 - - - 2 - - -', drum: '. . . . . . . .',
    lead: 'D5 - B4 - G4 - B4 - | A4 - - F#4 - - . . | G4 - B4 - E5 - D5 - | E5 - - C5 - - . . | D5 - B4 D5 - G5 - - | F#5 - D5 A4 - - . . | E5 - C5 - A4 - G4 - | B4 - - - . . . . | G5 - E5 - C5 - E5 - | F#5 - - D5 - - . . | F#5 - D5 - B4 - D5 - | E5 - - G4 - - . . | C5 - E5 - A5 - G5 - | F#5 - A5 - D5 - - . | G5 - D5 - B4 - D5 - | G4 - - - . . . .' },
};
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = (n) => SEMI[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.at(-1) + 1);
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
function chordOf(name) {
  const [, root, sharp, kind] = name.match(/^([A-G])(#?)(.*)$/), m = 48 + SEMI[root] + (sharp ? 1 : 0);
  return ({ '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], M7: [0, 4, 7, 11] })[kind].map((n) => m + n);
}
const scores = {};
function score(id) {
  if (scores[id]) return scores[id];
  const s = SONGS[id], bars = s.lead.split('|').map((b) => b.trim().split(/\s+/)), lead = bars.flat(), per = bars[0].length;
  const cut = (p) => p.split(' '), arp = cut(s.arp), bass = cut(s.bass), drum = cut(s.drum), chords = cut(s.chords).map(chordOf);
  const hold = (list, i) => { let n = 1; while (list[i + n] === '-') n++; return n; };
  return scores[id] = lead.map((t, i) => {
    const c = chords[Math.floor(i / per)], b = i % per, out = [];
    if (t !== '-' && t !== '.') {
      const m = midi(t), low = [...c, ...c.map((n) => n + 12), ...c.map((n) => n + 24)].filter((n) => m - n >= 3).pop();
      out.push({ k: 'lead', m, n: hold(lead, i) }, { k: 'duet', m: low, n: hold(lead, i) });
    }
    if (/\d/.test(arp[b])) out.push({ k: 'arp', m: c[arp[b] % c.length] + 12, n: 1 });
    if (/\d/.test(bass[b])) out.push({ k: 'bass', m: (bass[b] === '8' ? c[0] + 12 : c[bass[b]]) - 12, n: hold(bass, b) });
    if (/[ksh]/.test(drum[b])) out.push({ k: drum[b] });
    return out;
  });
}
let noiseBuf = null;
function noise(ac) {
  if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
  noiseBuf = ac.createBuffer(1, ac.sampleRate / 5, ac.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return noiseBuf;
}
function playNote(ac, out, s, e, t, step) {
  const g = ac.createGain(), len = Math.max(0.05, (e.n || 1) * step * 0.92);
  g.gain.value = 0;
  g.connect(out);
  const env = (vol, end) => { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(Math.max(0.0001, vol * (s.bell ? 0.05 : 0.45)), t + end * 0.85); g.gain.linearRampToValueAtTime(0, t + end); };
  if (e.k === 's' || e.k === 'h') {
    const b = ac.createBufferSource(), f = ac.createBiquadFilter(), end = e.k === 's' ? 0.09 : 0.03;
    b.buffer = noise(ac); f.type = 'highpass'; f.frequency.value = e.k === 's' ? 1800 : 7000;
    env(e.k === 's' ? 0.016 : 0.008, end); b.connect(f).connect(g); b.start(t); b.stop(t + end);
    return;
  }
  const o = ac.createOscillator();
  if (e.k === 'k') { o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.1); env(0.05, 0.12); o.connect(g); o.start(t); o.stop(t + 0.12); return; }
  o.type = e.k === 'lead' ? s.wave : 'triangle';
  o.frequency.value = hz(e.m);
  const end = s.bell && e.k === 'lead' ? Math.max(len, 0.7) : len;
  env({ lead: s.vol, duet: s.vol * 0.6, arp: 0.018, bass: 0.045 }[e.k], end);
  o.connect(g); o.start(t); o.stop(t + end);
}
function schedule(ac, out, id, cur, until, duet) {
  const s = SONGS[id], step = 30 / s.bpm, sc = score(id);
  while (cur.t < until) {
    const late = cur.i % 2 ? step * (s.swing || 0) : 0;
    for (const e of sc[cur.i % sc.length]) if (e.k !== 'duet' || duet) playNote(ac, out, s, e, cur.t + late, step);
    cur.i++; cur.t += step;
  }
}
const MUSIC_VOL = 0.75;
let song = null, songOut = null;
const songAt = {};
function stopSong() {
  if (!songOut) return;
  const g = songOut, t = audio.currentTime;
  songOut = null;
  g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.5);
  setTimeout(() => g.disconnect(), 900);
}
function setSong(next) {
  if (next === undefined || next === song) return;
  stopSong(); song = next;
}
function musicTick() {
  if (!audio || audio.state !== 'running') return;
  if (opt.mute || !opt.music || !song) return stopSong();
  const now = audio.currentTime, vol = MUSIC_VOL * OPT_VOL[opt.music];
  if (!songOut) {
    songOut = audio.createGain(); songOut.connect(audio.destination);
    songOut.gain.setValueAtTime(0, now); songOut.gain.linearRampToValueAtTime(vol, now + 0.6);
    songAt.vol = vol; songAt.i = 0; songAt.t = now + 0.1;
  }
  if (songAt.vol !== vol) { const g = songOut.gain; songAt.vol = vol; g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(vol, now + 0.12); }
  if (songAt.t < now) songAt.t = now + 0.05;
  schedule(audio, songOut, song, songAt, now + 0.2, scene.duet || ((song === 'home' || song === 'ending') && S && nakaList().length > 0));
}
