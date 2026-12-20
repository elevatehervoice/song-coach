/* Song Coach — guide vocal compare.
   Compares your vocal take with the Suno AI vocal stem: timing, pitch, and parts
   the guide sings that you don't. Everything runs in your browser. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const HOP = 0.02; // seconds per analysis frame
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
  const tick = () => new Promise((r) => setTimeout(r, 0));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- prep: mono, low sample rate ---------- */
  function downsample(buf) {
    const f = Math.max(1, Math.round(buf.sampleRate / 11025));
    const sr = buf.sampleRate / f, n = Math.floor(buf.length / f);
    const chans = [];
    for (let c = 0; c < buf.numberOfChannels; c++) chans.push(buf.getChannelData(c));
    const out = new Float32Array(n), k = 1 / (f * chans.length);
    for (let i = 0; i < n; i++) {
      let s = 0;
      for (const ch of chans) for (let j = i * f, e = j + f; j < e; j++) s += ch[j];
      out[i] = s * k;
    }
    return { x: out, sr };
  }

  /* ---------- pitch (YIN) + loudness per 20 ms frame ---------- */
  async function track(sig) {
    const { x, sr } = sig, W = 512, tauMin = Math.floor(sr / 1000), tauMax = Math.ceil(sr / 70);
    const hop = Math.round(sr * HOP), nF = Math.max(0, Math.floor((x.length - W - tauMax) / hop));
    const f0 = new Float32Array(nF), rms = new Float32Array(nF), d = new Float64Array(tauMax + 1);
    for (let t = 0; t < nF; t++) {
      const o = t * hop;
      let e = 0;
      for (let j = 0; j < W; j++) e += x[o + j] * x[o + j];
      rms[t] = e > 0 ? 10 * Math.log10(e / W) : -120;
      if (rms[t] < -60) continue;
      for (let tau = 1; tau <= tauMax; tau++) {
        let s = 0;
        for (let j = 0; j < W; j++) { const v = x[o + j] - x[o + j + tau]; s += v * v; }
        d[tau] = s;
      }
      // cumulative mean normalised difference
      let run = 0, best = -1;
      for (let tau = 1; tau <= tauMax; tau++) {
        run += d[tau];
        d[tau] = run > 0 ? (d[tau] * tau) / run : 1;
      }
      for (let tau = tauMin; tau < tauMax; tau++) {
        if (d[tau] < 0.15) { while (tau + 1 < tauMax && d[tau + 1] < d[tau]) tau++; best = tau; break; }
      }
      if (best < 0) {
        let m = 1;
        for (let tau = tauMin; tau < tauMax; tau++) if (d[tau] < m) { m = d[tau]; best = tau; }
        if (m > 0.3) best = -1;
      }
      if (best > 0) {
        const a = d[best - 1], b = d[best], c = d[best + 1] !== undefined ? d[best + 1] : b;
        const den = a - 2 * b + c, shift = den ? (0.5 * (a - c)) / den : 0;
        f0[t] = sr / (best + (Math.abs(shift) < 1 ? shift : 0));
      }
      if (t % 400 === 0) await tick();
    }
    // "singing" = within 30 dB of the loud parts
    const sorted = Array.from(rms).filter((v) => v > -100).sort((a, b) => a - b);
    const loud = sorted.length ? sorted[Math.floor(sorted.length * 0.95)] : -20;
    const active = new Uint8Array(nF);
    for (let t = 0; t < nF; t++) active[t] = rms[t] > loud - 30 ? 1 : 0;
    // close tiny gaps (< 0.2 s) between syllables
    fillGaps(active, 10);
    return { f0, rms, active, n: nF, sig };
  }

  function fillGaps(a, maxGap) {
    let last = -1;
    for (let t = 0; t < a.length; t++) {
      if (a[t]) { if (last >= 0 && t - last - 1 <= maxGap) for (let k = last + 1; k < t; k++) a[k] = 1; last = t; }
    }
  }

  function runs(a, minLen) {
    const out = [];
    let s = -1;
    for (let t = 0; t <= a.length; t++) {
      if (t < a.length && a[t]) { if (s < 0) s = t; } else if (s >= 0) { if (t - s >= minLen) out.push([s, t]); s = -1; }
    }
    return out;
  }

  /* ---------- overall offset (in case one file starts later) ---------- */
  function globalOffset(g, u) {
    const n = Math.min(g.n, u.n), L = 150; // ±3 s
    const eg = g.active, eu = u.active;
    let best = 0, bestS = -1;
    for (let lag = -L; lag <= L; lag++) {
      let s = 0;
      for (let t = Math.max(0, -lag); t < n && t + lag < n; t++) s += eg[t] & eu[t + lag];
      if (s > bestS) { bestS = s; best = lag; }
    }
    return best; // positive = you start later than the guide
  }

  /* ---------- timing, section by section ---------- */
  function onsetEnv(tr) {
    const o = new Float32Array(tr.n);
    for (let t = 1; t < tr.n; t++) o[t] = Math.max(0, tr.rms[t] - tr.rms[t - 1]) * (tr.active[t] ? 1 : 0);
    return o;
  }
  function timingSpots(g, u, off) {
    const og = onsetEnv(g), ou = onsetEnv(u), L = 20, PAD = 10; // ±0.4 s
    const out = [];
    for (const [s, e] of runs(g.active, 25)) { // each guide phrase, 0.5 s or longer
      let both = 0;
      for (let t = s; t < e; t++) if (u.active[t + off]) both++;
      if (both < (e - s) * 0.5) continue; // you mostly don't sing here (shown elsewhere)
      const a = Math.max(0, s - PAD), b = Math.min(g.n, e + PAD);
      let eG = 0, eU = 0;
      for (let t = a; t < b; t++) { eG += og[t] * og[t]; const v = ou[t + off] || 0; eU += v * v; }
      if (!eG || !eU) continue;
      let best = 0, bestC = -1, c0 = 0;
      for (let lag = -L; lag <= L; lag++) {
        let c = 0;
        for (let t = a; t < b; t++) c += og[t] * (ou[t + off + lag] || 0);
        c /= Math.sqrt(eG * eU);
        if (lag === 0) c0 = c;
        if (c > bestC) { bestC = c; best = lag; }
      }
      // where does your phrase start compared with the guide's?
      let us = -1;
      for (let t = Math.max(0, s - L); t <= s + L; t++) if (u.active[t + off] && !u.active[t + off - 1]) { if (us < 0 || Math.abs(t - s) < Math.abs(us - s)) us = t; }
      const startLag = us >= 0 ? us - s : null;
      const agree = startLag === null || Math.sign(startLag) === Math.sign(best) || Math.abs(startLag) < 3;
      if (bestC > 0.35 && Math.abs(best) >= 5 && bestC - c0 > 0.05 && agree) out.push({ type: 'timing', t0: s * HOP, t1: e * HOP, ms: Math.round(best * HOP * 1000) });
    }
    return out;
  }

  /* ---------- pitch ---------- */
  function pitchSpots(g, u, off) {
    const n = g.n, raw = new Float32Array(n).fill(NaN);
    const diffs = [];
    for (let t = 0; t < n; t++) {
      const fg = g.f0[t], fu = u.f0[t + off];
      if (fg > 0 && fu > 0 && g.active[t] && u.active[t + off]) { raw[t] = 1200 * Math.log2(fu / fg); diffs.push(raw[t]); }
    }
    if (diffs.length < 50) return { spots: [], octave: 0, curve: raw, compared: diffs.length };
    // are you singing an octave up/down from the guide overall? (very common: different voice)
    const oct = Math.round(diffs.slice().sort((a, b) => a - b)[Math.floor(diffs.length / 2)] / 1200);
    const d = new Float32Array(n).fill(NaN);
    for (let t = 0; t < n; t++) if (isFinite(raw[t])) {
      let v = raw[t] - oct * 1200;
      while (v > 600) v -= 1200; while (v < -600) v += 1200; // ignore stray octave jumps
      d[t] = v;
    }
    // smooth with a 7-frame median
    const sm = new Float32Array(n).fill(NaN);
    for (let t = 0; t < n; t++) {
      const w = [];
      for (let k = t - 3; k <= t + 3; k++) if (k >= 0 && k < n && isFinite(d[k])) w.push(d[k]);
      if (w.length >= 4 && isFinite(d[t])) sm[t] = w.sort((a, b) => a - b)[w.length >> 1];
    }
    const off45 = new Uint8Array(n);
    for (let t = 0; t < n; t++) off45[t] = isFinite(sm[t]) && Math.abs(sm[t]) > 45 ? 1 : 0;
    fillGaps(off45, 5);
    const spots = [];
    for (const [s, e] of runs(off45, 15)) {
      const vals = [];
      for (let t = s; t < e; t++) if (isFinite(sm[t])) vals.push(sm[t]);
      if (vals.length < 10) continue;
      vals.sort((a, b) => a - b);
      const med = vals[vals.length >> 1];
      if (Math.abs(med) < 40) continue;
      spots.push({ type: Math.abs(med) > 150 ? 'note' : 'pitch', t0: s * HOP, t1: e * HOP, cents: Math.round(med) });
    }
    return { spots, octave: oct, curve: sm, compared: diffs.length };
  }

  /* ---------- parts the guide sings that you don't (and the other way round) ---------- */
  function presenceSpots(g, u, off) {
    const n = g.n, miss = new Uint8Array(n), extra = new Uint8Array(n);
    for (let t = 0; t < n; t++) {
      const ua = u.active[t + off] || 0;
      if (g.active[t] && !ua) miss[t] = 1;
      if (!g.active[t] && ua) extra[t] = 1;
    }
    fillGaps(miss, 8); fillGaps(extra, 8);
    const out = [];
    for (const [s, e] of runs(miss, 20)) {
      let voiced = 0;
      for (let t = s; t < e; t++) if (g.f0[t] > 0) voiced++;
      if (voiced < (e - s) * 0.3) continue; // mostly breaths or noise
      out.push({ type: (e - s) * HOP < 2.5 ? 'adlib' : 'line', t0: s * HOP, t1: e * HOP });
    }
    for (const [s, e] of runs(extra, 30)) out.push({ type: 'extra', t0: s * HOP, t1: e * HOP });
    return out;
  }

  /* ---------- harmonies in the guide (best guess) ---------- */
  const FFT = 2048;
  function spectrum(x, start) {
    const N = FFT, re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) {
      const v = x[start + i] || 0, w = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));
      let r = 0, b = i;
      for (let k = 0; k < 11; k++) { r = (r << 1) | (b & 1); b >>= 1; }
      re[r] = v * w;
    }
    for (let size = 2; size <= N; size <<= 1) {
      const half = size >> 1, a = (-2 * Math.PI) / size;
      for (let i = 0; i < N; i += size) for (let j = 0; j < half; j++) {
        const c = Math.cos(a * j), s = Math.sin(a * j), p = i + j, q = p + half;
        const tr = re[q] * c - im[q] * s, ti = re[q] * s + im[q] * c;
        re[q] = re[p] - tr; im[q] = im[p] - ti; re[p] += tr; im[p] += ti;
      }
    }
    const mag = new Float64Array(N / 2);
    for (let k = 0; k < N / 2; k++) mag[k] = Math.log1p(100 * Math.sqrt(re[k] * re[k] + im[k] * im[k]));
    return mag;
  }
  function salience(mag, sr, f) {
    let s = 0;
    for (let h = 1; h <= 8; h++) {
      const k = Math.round((h * f * FFT) / sr);
      if (k >= mag.length - 1) break;
      s += Math.pow(0.85, h - 1) * Math.max(mag[k - 1], mag[k], mag[k + 1]);
    }
    return s;
  }
  function twoVoices(x, sr, start) {
    const mag = spectrum(x, start);
    const cands = [];
    for (let m = 0; m < 4 * 40; m++) cands.push(80 * Math.pow(2, m / 48));
    let b1 = 0, f1 = 0;
    for (const f of cands) { const s = salience(mag, sr, f); if (s > b1) { b1 = s; f1 = f; } }
    if (!b1) return 0;
    for (let h = 1; h <= 12; h++) { // remove the main voice
      const k = Math.round((h * f1 * FFT) / sr);
      for (let j = k - 2; j <= k + 2; j++) if (j >= 0 && j < mag.length) mag[j] = 0;
    }
    let b2 = 0;
    for (const f of cands) {
      const r = Math.log2(f / f1) * 12, rm = ((r % 12) + 12) % 12;
      if (Math.abs(r) < 1.5 || rm < 0.6 || rm > 11.4) continue; // same note / octaves
      const s = salience(mag, sr, f); if (s > b2) b2 = s;
    }
    return b2 / b1;
  }
  async function harmonySpots(g, u, off) {
    const step = 5, hits = new Uint8Array(g.n);
    const hg = g.sig.sr, hu = u.sig.sr;
    for (let t = 0; t < g.n; t += step) {
      if (!g.active[t] || !u.active[t + off]) continue;
      const rg = twoVoices(g.sig.x, hg, Math.round(t * HOP * hg));
      if (rg < 0.6) continue;
      const ru = twoVoices(u.sig.x, hu, Math.round((t + off) * HOP * hu));
      if (ru < 0.55 && rg - ru > 0.3) for (let k = t; k < t + step && k < g.n; k++) hits[k] = 1;
      if (t % 200 === 0) await tick();
    }
    fillGaps(hits, 10);
    return runs(hits, 40).map(([s, e]) => ({ type: 'harmony', t0: s * HOP, t1: e * HOP }));
  }

  /* ---------- words + BandLab fixes ---------- */
  const OK = '<span class="badge ok">✓ BandLab help</span>', UN = '<span class="badge unsure">? check your app</span>';
  const RESING = 'In BandLab, unmute the AI vocal and turn it down low. Play from a few seconds before this spot, sing along a couple of times, then record a new take of just this part on your vocal track (or a new track).';
  function nudge(ms) {
    const dir = ms > 0 ? 'earlier (to the left)' : 'later (to the right)';
    return [
      'If only this part is off, first cut the recording so you only move this line. Look for a <b>Split</b> option when you tap the recording. ' + UN,
      `Tap that piece, then <b>⋯</b> → <b>Shift</b>, and slide it about <b>${Math.abs(ms)} ms ${dir}</b>. ${OK}`,
      'Or just re-sing it. ' + RESING,
    ];
  }
  const semis = (c) => Math.round(Math.abs(c) / 100);
  function describe(sp) {
    const len = Math.max(0.5, sp.t1 - sp.t0);
    switch (sp.type) {
      case 'timing': {
        const late = sp.ms > 0;
        return {
          chip: ['tim', 'Timing'],
          title: `You come in ${late ? 'a bit late' : 'a bit early'} (about ${Math.abs(sp.ms)} ms)`,
          plain: `Through this part, your words land about ${Math.abs(sp.ms)} ms ${late ? 'after' : 'before'} the guide's. ${Math.abs(sp.ms) < 150 ? 'That\'s small. It can make the vocal feel slightly loose, but it can also be a laid-back style choice.' : 'That\'s enough to feel off the beat.'}`,
          steps: nudge(sp.ms),
          listen: 'Play it with the beat. The start of each word should hit with the drums the way the guide does, unless you\'re dragging behind the beat on purpose for feel.',
        };
      }
      case 'pitch': {
        const flat = sp.cents < 0;
        return {
          chip: ['pit', 'Pitch'],
          title: `A little ${flat ? 'under' : 'over'} the guide's note (${flat ? 'flat' : 'sharp'})`,
          plain: `Here you're about ${Math.abs(sp.cents)} cents ${flat ? 'below' : 'above'} the guide (100 cents = one note on a piano). That's close, but you can hear it on long notes.`,
          steps: ['Easiest: re-sing it. ' + RESING + ' Hold the note steady and think "aim a tiny bit ' + (flat ? 'higher' : 'lower') + '".',
            'Or soften it with <b>AutoPitch</b> in the Fx list. The <b>Classic</b> effect is one of the free ones, and it gently pulls your notes onto the right pitch. Keep it subtle so it doesn\'t sound robotic. ' + OK,
            'AutoPitch works best when it knows your song\'s key. I couldn\'t confirm where the key setting is on mobile. ' + UN],
          listen: 'Listen to long, held notes. If they feel sour or "not quite there" against the chords, fix them. If they sound good to you, leave them.',
        };
      }
      case 'note': {
        const up = sp.cents > 0;
        return {
          chip: ['not', 'Different note'],
          title: `You sing a different note (about ${semis(sp.cents)} note${semis(sp.cents) === 1 ? '' : 's'} ${up ? 'higher' : 'lower'})`,
          plain: 'Your melody goes somewhere different from the guide here. If you meant to, that\'s your style! Just check it fits the chords.',
          steps: ['If it\'s on purpose: keep it. Play it with the beat (AI vocal muted) and make sure it feels good with the chords.',
            'If it\'s not on purpose: ' + RESING],
          listen: 'With the beat only: does your note feel "at home" with the chords, or does it rub? If it rubs and you don\'t like it, re-sing it.',
        };
      }
      case 'adlib':
        return {
          chip: ['adl', 'Adlib / extra'],
          title: 'The guide has a short part here that you didn\'t sing',
          plain: `About ${len.toFixed(1)} s of guide vocal with nothing from you. Usually that's an adlib, a pickup word or a little run. Totally optional.`,
          steps: ['If you want it: add a new track, play from just before this spot, and record it there. Keeping adlibs on their own track makes them easy to turn down and pan. ' + OK,
            'Pan adlibs a little to one side and set them about −6 dB under your lead in Mix View.',
            'If you don\'t want it: nothing to do. Leaving space is a choice too.'],
          listen: 'Does the song feel empty in this gap without it? If yes, add something. It doesn\'t have to be what the guide sang.',
        };
      case 'line':
        return {
          chip: ['lin', 'Missing line'],
          title: 'The guide sings a whole part here that you don\'t',
          plain: `About ${len.toFixed(0)} s where the guide is singing and your take is quiet. It might be a line you skipped, a section you cut, or the take ended early.`,
          steps: ['If you skipped it on purpose, you\'re all set.', 'If not: ' + RESING],
          listen: 'Play this section. Does it feel like something is missing?',
        };
      case 'harmony':
        return {
          chip: ['har', 'Harmony'],
          title: 'The guide seems to have a harmony here',
          plain: 'It sounds like two voices singing different notes at once in the guide, but only one in yours. This is my best guess: computers find harmonies hard to pick out, so trust your ears.',
          steps: ['Solo the AI vocal (S in Mix View) and loop this spot to hear the harmony. ' + OK,
            'Record the harmony on its own new track. Hum it along with the guide a few times first.',
            'Set it about −8 to −10 dB under your lead and pan it a little to the side.',
            'BandLab also has an <b>AI Harmonizer</b>, but I couldn\'t confirm if it\'s free or on mobile. ' + UN],
          listen: 'With the harmony in, the line should sound fuller and sweeter, but your lead should still be clearly on top.',
        };
      case 'extra':
        return {
          chip: ['ext', 'You added'],
          title: 'You sing something here that the guide doesn\'t',
          plain: 'An adlib, a new line, or a held note that goes longer than the guide. That\'s you making it yours.',
          steps: ['Nothing to fix if you like it. Just check it doesn\'t step on another line.', 'If it\'s an adlib, think about moving it to its own track so you can turn it down a bit and pan it.'],
          listen: 'Does it add to the song or crowd it?',
        };
    }
  }

  /* ---------- playback of a spot ---------- */
  let ctx = null, playing = null, bufs = { g: null, u: null }, offSec = 0;
  function play(which, t0, t1) {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = ctx || new AC();
    if (ctx.resume) ctx.resume();
    if (playing) try { playing.stop(); } catch (e) { /* already stopped */ }
    const buf = which === 'g' ? bufs.g : bufs.u;
    if (!buf) return;
    const start = Math.max(0, t0 - 1 + (which === 'u' ? offSec : 0));
    const dur = Math.min(8, t1 - t0 + 2);
    const src = ctx.createBufferSource(); src.buffer = buf; src.connect(ctx.destination);
    src.start(0, start, dur); playing = src;
  }

  /* ---------- chart: the two melodies over time ---------- */
  function hz2semi(f) { return 12 * Math.log2(f / 440) + 69; }
  function drawMelody(canvas, g, u, off, oct, spots) {
    const pxPerSec = 36, dur = g.n * HOP, w = Math.max(320, Math.ceil(dur * pxPerSec)), h = 190, r = window.devicePixelRatio || 1;
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; canvas.width = w * r; canvas.height = h * r;
    const c = canvas.getContext('2d'); c.scale(r, r);
    const pts = [];
    for (let t = 0; t < g.n; t++) {
      if (g.f0[t] > 0 && g.active[t]) pts.push(hz2semi(g.f0[t]));
      const fu = u.f0[t + off]; if (fu > 0 && u.active[t + off]) pts.push(hz2semi(fu) - 12 * oct);
    }
    pts.sort((a, b) => a - b);
    const lo = (pts[Math.floor(pts.length * 0.03)] || 50) - 2, hi = (pts[Math.floor(pts.length * 0.97)] || 75) + 2;
    const x = (t) => t * HOP * pxPerSec, y = (s) => 12 + (h - 36) * (1 - (s - lo) / Math.max(1, hi - lo));
    c.fillStyle = '#16111d'; c.fillRect(0, 0, w, h);
    const col = { timing: 'rgba(127,178,255,.22)', pitch: 'rgba(227,179,65,.22)', note: 'rgba(227,179,65,.32)', adlib: 'rgba(164,107,224,.28)', line: 'rgba(255,107,129,.22)', harmony: 'rgba(95,211,154,.22)', extra: 'rgba(255,255,255,.08)' };
    for (const s of spots) { c.fillStyle = col[s.type]; c.fillRect(s.t0 * pxPerSec, 6, Math.max(3, (s.t1 - s.t0) * pxPerSec), h - 30); }
    c.font = '11px system-ui'; c.fillStyle = '#9c8fb0'; c.strokeStyle = '#2b2236';
    for (let s = 0; s < dur; s += 10) { c.beginPath(); c.moveTo(s * pxPerSec, 6); c.lineTo(s * pxPerSec, h - 22); c.stroke(); c.fillText(mmss(s), s * pxPerSec + 2, h - 8); }
    const dots = (getF, color) => {
      c.fillStyle = color;
      for (let t = 0; t < g.n; t++) { const s = getF(t); if (s !== null) c.fillRect(x(t), y(s) - 1, 2, 2.5); }
    };
    dots((t) => (g.f0[t] > 0 && g.active[t] ? hz2semi(g.f0[t]) : null), '#a46be0');
    dots((t) => { const f = u.f0[t + off]; return f > 0 && u.active[t + off] ? hz2semi(f) - 12 * oct : null; }, '#e3b341');
  }

  /* ---------- main ---------- */
  async function run() {
    const fg = $('#fGuide').files[0], fu = $('#fTake').files[0], out = $('#guideResults'), stEl = $('#guideStatus');
    const st = (t) => { stEl.innerHTML = t ? `<span class="spin"></span> ${t}` : ''; };
    if (!fg || !fu) { out.innerHTML = '<p class="note">Pick both files first 💜</p>'; return; }
    out.innerHTML = ''; $('#runGuide').disabled = true;
    try {
      st('Listening to the AI guide vocal…');
      bufs.g = await window.SongAudio.decodeFile(fg);
      const g = await track(downsample(bufs.g));
      st('Listening to your take…');
      bufs.u = await window.SongAudio.decodeFile(fu);
      const u = await track(downsample(bufs.u));
      st('Lining them up…');
      const off = globalOffset(g, u); offSec = off * HOP;
      st('Checking timing and pitch…'); await tick();
      const tim = timingSpots(g, u, off);
      const pit = pitchSpots(g, u, off);
      const pres = presenceSpots(g, u, off);
      st('Listening for harmonies…');
      const har = await harmonySpots(g, u, off);
      // a missing section shouldn't also show up as timing/pitch noise
      const spots = [...tim, ...pit.spots, ...pres, ...har].sort((a, b) => a.t0 - b.t0);
      render(out, { g, u, off, oct: pit.octave, spots, compared: pit.compared });
      st('');
    } catch (e) {
      console.error(e); st('');
      out.innerHTML = `<div class="finding bad"><h4>😕 I couldn't read one of those files</h4><p>Try saving them again as WAV or M4A and pick them from the Files app. (${esc(String((e && e.message) || e).slice(0, 120))})</p></div>`;
    }
    $('#runGuide').disabled = false;
  }

  function render(out, r) {
    const { spots } = r;
    const count = (t) => spots.filter((s) => s.type === t).length;
    let h = '';
    if (Math.abs(r.off) >= 3) h += `<p class="note small">Your take starts about <b>${Math.abs(r.off * HOP).toFixed(2)} s ${r.off > 0 ? 'later' : 'earlier'}</b> than the guide overall. I lined them up before comparing. If your whole vocal sounds late in BandLab, BandLab's <b>Latency Test</b> under Tools can fix that for future recordings. ${OK}</p>`;
    if (r.oct) h += `<p class="note small">You sing about <b>${Math.abs(r.oct)} octave${Math.abs(r.oct) > 1 ? 's' : ''} ${r.oct < 0 ? 'lower' : 'higher'}</b> than the guide overall (same melody, different range). That's normal. I compared the notes with that in mind.</p>`;
    if (r.compared < 50) h += `<p class="note small">I couldn't find many moments where you both sing a clear note at the same time, so the pitch check is limited. Make sure your file is <b>just your lead vocal</b> and the guide is the AI vocal stem.</p>`;
    const labels = [['timing', 'tim', 'Timing'], ['pitch', 'pit', 'Pitch'], ['note', 'not', 'Different note'], ['adlib', 'adl', 'Adlib'], ['line', 'lin', 'Missing line'], ['harmony', 'har', 'Harmony'], ['extra', 'ext', 'You added']];
    h += `<div class="summary">${labels.filter(([t]) => count(t)).map(([t, c, l]) => `<span class="chip ${c}">${l} ${count(t)}</span>`).join('')}</div>`;
    h += `<div class="scrollx"><canvas id="cMelody"></canvas></div>
      <p class="small">Purple dots = the AI guide's melody. Gold dots = yours. Higher means a higher note. Colored areas are the differences listed below. Swipe sideways to see the whole song.</p>`;
    if (!spots.length) h += `<div class="finding good"><h4>🟢 You and the guide line up really closely</h4><p>No timing, pitch or missing-part differences big enough to mention.</p></div>`;
    spots.forEach((sp, i) => {
      const d = describe(sp);
      h += `<div class="finding gspot gs-${sp.type}"><div class="gtime">${mmss(Math.round(sp.t0))}${sp.t1 - sp.t0 > 1.5 ? '–' + mmss(Math.round(sp.t1)) : ''}</div>
        <span class="chip ${d.chip[0]}">${d.chip[1]}</span><h4>${d.title}</h4><p>${d.plain}</p>
        <div class="row hear"><button class="btn ghost sm" data-play="g" data-i="${i}">▶ Hear the guide</button><button class="btn ghost sm" data-play="u" data-i="${i}">▶ Hear yours</button></div>
        <details class="fix"><summary>🛠 Fix it in BandLab (or keep it)</summary><ol class="steps">${d.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
        <div class="listen"><b>🎧 Listen for:</b> ${d.listen}</div></details></div>`;
    });
    h += `<p class="note small">These are <b>differences, not mistakes</b>. The guide is only a sketch, so change the melody, timing and adlibs however you like. Use this list to find spots, then let your ears decide.</p>`;
    out.innerHTML = h;
    drawMelody($('#cMelody'), r.g, r.u, r.off, r.oct, spots);
    out.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', () => {
      const sp = spots[+b.dataset.i]; play(b.dataset.play, sp.t0, sp.t1);
    }));
  }

  if ($('#runGuide')) $('#runGuide').addEventListener('click', run);
  window.SongGuide = { track, downsample, globalOffset, timingSpots, pitchSpots, presenceSpots, harmonySpots, twoVoices };
})();
