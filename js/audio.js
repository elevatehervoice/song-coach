/* Song Coach — audio analysis.
   Everything here runs inside your browser. No file is ever sent anywhere. */
(function () {
  'use strict';

  const FFT_N = 4096;
  const BANDS = [
    { key: 'sub', lo: 20, hi: 60 },
    { key: 'bass', lo: 60, hi: 150 },
    { key: 'mud', lo: 150, hi: 450 },
    { key: 'mid', lo: 450, hi: 2000 },
    { key: 'presence', lo: 2000, hi: 5000 },
    { key: 'harsh', lo: 5000, hi: 9000 },
    { key: 'air', lo: 9000, hi: 16000 },
  ];
  const CURVE_BINS = 36, CURVE_LO = 30, CURVE_HI = 16000;

  const db = (p) => (p > 0 ? 10 * Math.log10(p) : -Infinity);
  const lufsOf = (p) => (p > 0 ? -0.691 + 10 * Math.log10(p) : -Infinity);
  const tick = () => new Promise((r) => setTimeout(r, 0));

  /* ---------- decoding ---------- */
  async function decodeFile(file) {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    const data = await file.arrayBuffer();
    try {
      const buf = await new Promise((resolve, reject) => {
        const p = ctx.decodeAudioData(data, resolve, reject);
        if (p && p.then) p.then(resolve, reject);
      });
      return buf;
    } finally {
      if (ctx.close) ctx.close().catch(() => {});
    }
  }

  /* ---------- filters (RBJ biquads, BS.1770-style K-weighting) ---------- */
  function shelf(fs, f0, gainDb, Q) {
    const A = Math.pow(10, gainDb / 40), w = (2 * Math.PI * f0) / fs;
    const c = Math.cos(w), al = Math.sin(w) / (2 * Q), sA = 2 * Math.sqrt(A) * al;
    const a0 = A + 1 - (A - 1) * c + sA;
    return [
      (A * (A + 1 + (A - 1) * c + sA)) / a0,
      (-2 * A * (A - 1 + (A + 1) * c)) / a0,
      (A * (A + 1 + (A - 1) * c - sA)) / a0,
      (2 * (A - 1 - (A + 1) * c)) / a0,
      (A + 1 - (A - 1) * c - sA) / a0,
    ];
  }
  function highpass(fs, f0, Q) {
    const w = (2 * Math.PI * f0) / fs, c = Math.cos(w), al = Math.sin(w) / (2 * Q);
    const a0 = 1 + al;
    return [(1 + c) / 2 / a0, -(1 + c) / a0, (1 + c) / 2 / a0, (-2 * c) / a0, (1 - al) / a0];
  }

  /* 100 ms K-weighted power blocks (summed over channels) */
  function kBlocks(chans, fs) {
    const n = Math.round(fs * 0.1), len = chans[0].length, nb = Math.floor(len / n);
    const z = new Float64Array(nb);
    const s1 = shelf(fs, 1500, 4, 1 / Math.SQRT2), h = highpass(fs, 38, 0.5);
    for (const x of chans) {
      let a1 = 0, a2 = 0, b1 = 0, b2 = 0, c1 = 0, c2 = 0, d1 = 0, d2 = 0;
      for (let k = 0; k < nb; k++) {
        let acc = 0;
        const end = (k + 1) * n;
        for (let i = k * n; i < end; i++) {
          const v = x[i];
          const y = s1[0] * v + s1[1] * a1 + s1[2] * a2 - s1[3] * b1 - s1[4] * b2;
          a2 = a1; a1 = v; b2 = b1; b1 = y;
          const o = h[0] * y + h[1] * c1 + h[2] * c2 - h[3] * d1 - h[4] * d2;
          c2 = c1; c1 = y; d2 = d1; d1 = o;
          acc += o * o;
        }
        z[k] += acc / n;
      }
    }
    return z;
  }

  function meanRange(z, from, count) {
    let s = 0;
    for (let i = from; i < from + count; i++) s += z[i];
    return s / count;
  }

  function loudnessFromBlocks(z) {
    // momentary 400 ms blocks with 75% overlap
    const mom = [];
    for (let j = 0; j + 4 <= z.length; j++) mom.push(meanRange(z, j, 4));
    const momL = mom.map(lufsOf);
    let pass = mom.filter((p, i) => momL[i] > -70);
    let integrated = -Infinity;
    if (pass.length) {
      const rel = lufsOf(pass.reduce((a, b) => a + b, 0) / pass.length) - 10;
      pass = mom.filter((p, i) => momL[i] > -70 && momL[i] > rel);
      if (pass.length) integrated = lufsOf(pass.reduce((a, b) => a + b, 0) / pass.length);
    }
    // short-term (3 s windows), one value per second
    const st = [];
    for (let k = 0; k + 30 <= z.length; k += 10) st.push(lufsOf(meanRange(z, k, 30)));
    if (!st.length && z.length) st.push(lufsOf(meanRange(z, 0, z.length)));
    // loudness range style spread
    const stGated = st.filter((v) => v > -70 && v > integrated - 20).sort((a, b) => a - b);
    const pct = (arr, q) => (arr.length ? arr[Math.min(arr.length - 1, Math.floor(q * (arr.length - 1)))] : NaN);
    const lra = stGated.length > 2 ? pct(stGated, 0.95) - pct(stGated, 0.1) : 0;
    // quiet floor: what is going on in the quietest moments (room noise etc.)
    const audible = momL.filter((v) => v > -100).sort((a, b) => a - b);
    const floor = audible.length ? pct(audible, 0.08) : -Infinity;
    const silentShare = momL.length ? momL.filter((v) => v <= -100).length / momL.length : 0;
    return { integrated, st, lra, floor, silentShare };
  }

  /* ---------- FFT ---------- */
  const fftTables = (() => {
    const N = FFT_N, rev = new Uint32Array(N), bits = Math.log2(N);
    for (let i = 0; i < N; i++) {
      let r = 0;
      for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b);
      rev[i] = r;
    }
    const cos = new Float64Array(N / 2), sin = new Float64Array(N / 2), win = new Float64Array(N);
    for (let i = 0; i < N / 2; i++) { cos[i] = Math.cos((2 * Math.PI * i) / N); sin[i] = -Math.sin((2 * Math.PI * i) / N); }
    for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (N - 1));
    return { rev, cos, sin, win };
  })();

  function powerSpectrum(mono, start, out) {
    const N = FFT_N, { rev, cos, sin, win } = fftTables;
    const re = new Float64Array(N), im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[rev[i]] = mono[start + i] * win[i];
    for (let size = 2; size <= N; size <<= 1) {
      const half = size >> 1, step = N / size;
      for (let i = 0; i < N; i += size) {
        for (let j = 0, t = 0; j < half; j++, t += step) {
          const a = i + j, b = a + half;
          const tr = re[b] * cos[t] - im[b] * sin[t];
          const ti = re[b] * sin[t] + im[b] * cos[t];
          re[b] = re[a] - tr; im[b] = im[a] - ti;
          re[a] += tr; im[a] += ti;
        }
      }
    }
    for (let k = 0; k < N / 2; k++) out[k] += re[k] * re[k] + im[k] * im[k];
  }

  function frameRmsDb(mono, start) {
    let s = 0;
    for (let i = start; i < start + FFT_N; i += 2) s += mono[i] * mono[i];
    return db(s / (FFT_N / 2));
  }

  function bandsFromSpectrum(P, fs) {
    const binHz = fs / FFT_N, abs = {}, frac = {};
    let total = 0;
    for (let k = 1; k < P.length; k++) { const f = k * binHz; if (f >= 20 && f <= 16000) total += P[k]; }
    for (const b of BANDS) {
      let s = 0;
      for (let k = 1; k < P.length; k++) { const f = k * binHz; if (f >= b.lo && f < b.hi) s += P[k]; }
      abs[b.key] = db(s);
      frac[b.key] = db(s / total);
    }
    // smooth log-spaced curve for drawing, normalised to total energy
    const curve = [];
    for (let i = 0; i < CURVE_BINS; i++) {
      const lo = CURVE_LO * Math.pow(CURVE_HI / CURVE_LO, i / CURVE_BINS);
      const hi = CURVE_LO * Math.pow(CURVE_HI / CURVE_LO, (i + 1) / CURVE_BINS);
      let s = 0, c = 0;
      for (let k = 1; k < P.length; k++) { const f = k * binHz; if (f >= lo && f < hi) { s += P[k]; c++; } }
      const octaves = Math.log2(hi / lo);
      curve.push({ f: Math.sqrt(lo * hi), v: c ? db(s / total / octaves) : NaN });
    }
    // fill gaps at the very low end (few FFT bins there)
    for (let i = 0; i < curve.length; i++) if (!isFinite(curve[i].v)) curve[i].v = i ? curve[i - 1].v : -60;
    return { abs, frac, curve, total: db(total) };
  }

  function toMono(buf) {
    const L = buf.getChannelData(0);
    if (buf.numberOfChannels < 2) return { mono: L, L, R: L };
    const R = buf.getChannelData(1), mono = new Float32Array(L.length);
    for (let i = 0; i < L.length; i++) mono[i] = 0.5 * (L[i] + R[i]);
    return { mono, L, R };
  }

  function framePositions(len, maxFrames) {
    const usable = len - FFT_N;
    if (usable <= 0) return [];
    const count = Math.min(maxFrames, Math.floor(usable / (FFT_N / 2)) + 1);
    const out = [];
    for (let i = 0; i < count; i++) out.push(Math.floor((usable * i) / Math.max(1, count - 1)));
    return out;
  }

  /* ---------- full analysis of one file ---------- */
  async function analyzeBuffer(buf) {
    const fs = buf.sampleRate;
    const chans = [];
    for (let c = 0; c < Math.min(2, buf.numberOfChannels); c++) chans.push(buf.getChannelData(c));
    const { mono, L, R } = toMono(buf);

    // peak + stereo
    let peak = 0, sL = 0, sR = 0, sLR = 0, sS = 0, sM = 0, sq = 0;
    for (let i = 0; i < L.length; i++) {
      const l = L[i], r = R[i];
      const a = Math.abs(l) > Math.abs(r) ? Math.abs(l) : Math.abs(r);
      if (a > peak) peak = a;
      if ((i & 3) === 0) {
        sL += l * l; sR += r * r; sLR += l * r;
        const m = 0.5 * (l + r), s = 0.5 * (l - r);
        sM += m * m; sS += s * s; sq += m * m;
      }
    }
    await tick();
    const z = kBlocks(chans, fs);
    const loud = loudnessFromBlocks(z);
    await tick();

    // spectrum over the parts where something is actually playing
    const P = new Float64Array(FFT_N / 2);
    const thresh = (isFinite(loud.integrated) ? loud.integrated : -40) - 20;
    let used = 0;
    for (const pos of framePositions(mono.length, 420)) {
      if (frameRmsDb(mono, pos) < thresh) continue;
      powerSpectrum(mono, pos, P); used++;
      if (used % 60 === 0) await tick();
    }
    const spec = bandsFromSpectrum(P, fs);
    const rmsDb = db(sq / Math.max(1, Math.floor(L.length / 4)));
    return {
      duration: buf.length / fs,
      sampleRate: fs,
      channels: buf.numberOfChannels,
      peakDb: db(peak * peak),
      lufs: loud.integrated,
      st: loud.st,
      lra: loud.lra,
      floor: loud.floor,
      silentShare: loud.silentShare,
      plr: db(peak * peak) - loud.integrated,
      crest: db(peak * peak) - rmsDb,
      width: buf.numberOfChannels < 2 ? -Infinity : db(sS / Math.max(sM, 1e-20)),
      correlation: buf.numberOfChannels < 2 ? 1 : sLR / Math.sqrt(Math.max(sL * sR, 1e-30)),
      bands: spec.frac,
      bandsAbs: spec.abs,
      curve: spec.curve,
      framesUsed: used,
    };
  }

  /* ---------- vocal against beat, at the same moments in time ---------- */
  async function comparePair(vbuf, bbuf, vInfo) {
    const v = toMono(vbuf).mono, b = toMono(bbuf).mono;
    const len = Math.min(v.length, b.length);
    const Pv = new Float64Array(FFT_N / 2), Pb = new Float64Array(FFT_N / 2);
    const thresh = (isFinite(vInfo.lufs) ? vInfo.lufs : -30) - 15;
    let used = 0;
    for (const pos of framePositions(len, 360)) {
      if (frameRmsDb(v, pos) < thresh) continue;
      powerSpectrum(v, pos, Pv); powerSpectrum(b, pos, Pb); used++;
      if (used % 40 === 0) await tick();
    }
    const fs = vbuf.sampleRate, fsB = bbuf.sampleRate;
    const sv = bandsFromSpectrum(Pv, fs), sb = bandsFromSpectrum(Pb, fsB);
    // words live mostly between 1 and 4 kHz
    const binHz = fs / FFT_N;
    let wv = 0, wb = 0;
    for (let k = 1; k < FFT_N / 2; k++) { const f = k * binHz; if (f >= 1000 && f < 4000) { wv += Pv[k]; wb += Pb[k]; } }
    return { used, wordsGap: db(wv) - db(wb), bandGap: Object.fromEntries(Object.keys(sv.abs).map((k) => [k, sv.abs[k] - sb.abs[k]])) };
  }

  window.SongAudio = { decodeFile, analyzeBuffer, comparePair, BANDS };
})();
