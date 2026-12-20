/* Song Coach — page wiring. */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const A = window.SongAdvice, Au = window.SongAudio;

  /* ---------- navigation ---------- */
  function show() {
    const id = (location.hash || '#home').slice(1).split('?')[0];
    const target = document.getElementById(id);
    const page = target && target.classList.contains('page') ? target : target ? target.closest('.page') : $('#home');
    document.querySelectorAll('.page').forEach((p) => p.classList.toggle('on', p === page));
    document.querySelectorAll('#tabs a').forEach((a) => {
      const on = a.getAttribute('href') === '#' + page.id;
      a.classList.toggle('on', on);
      if (on && a.scrollIntoView) a.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
    if (target && target !== page) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', show);

  /* ---------- checklist ---------- */
  const STEPS = [
    ['Get ready', [
      ['Pick your beat or make it in Suno', 'setup'],
      ['Download stems as WAV and save them to Files', 'setup'],
      ['Import stems into a new BandLab project and line them up', 'setup'],
      ['Mute the AI vocal', 'setup'],
      ['Set starting volumes (beat down, vocal at 0)', 'setup'],
    ]],
    ['Record', [
      ['Practice the melody along with the AI vocal', 'record'],
      ['Closet / soft room, wired earbuds, Do Not Disturb on', 'record'],
      ['Record the lead vocal (a few takes per section)', 'record'],
      ['Pick your best takes and delete the rest', 'record'],
      ['Compare your take to the Suno guide vocal and fix the spots you care about', 'guide'],
      ['Paste lyrics into the Layering coach', 'layers'],
      ['Record doubles on the chorus', 'layers'],
      ['Record harmonies (last chorus + hook line)', 'layers'],
      ['Record an adlib pass', 'layers'],
    ]],
    ['Mix', [
      ['Add the starter vocal chain on your lead', 'record'],
      ['Pan doubles/adlibs left and right, turn them under the lead', 'layers'],
      ['Export vocal, beat and full mix', 'mix'],
      ['Run Mix Check and fix what it finds', 'mix'],
      ['Compare to a song you love', 'compare'],
      ['Listen on earbuds, the phone speaker and in the car', 'finish'],
    ]],
    ['Finish', [
      ['Master volume out of the red, project saved', 'finish'],
      ['Master in BandLab (try the free presets)', 'finish'],
      ['Check the master next to a real song', 'finish'],
      ['Download and Save to Files', 'finish'],
      ['Upload: distributor / TikTok & IG / your site', 'finish'],
    ]],
  ];
  const KEY = 'songcoach.v1';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  const save = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* private mode */ } };

  function renderChecklist() {
    const d = load(), ticks = d.ticks || {};
    $('#songName').value = d.name || '';
    let html = '', i = 0, total = 0, done = 0, nextShown = false;
    for (const [group, items] of STEPS) {
      html += `<div class="cgroup"><h3>${group}</h3>`;
      for (const [text, link] of items) {
        i++; const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40), on = !!ticks[id];
        total++; if (on) done++;
        const isNext = !on && !nextShown; if (isNext) nextShown = true;
        html += `<label class="citem${on ? ' done' : ''}${isNext ? ' next' : ''}"><input type="checkbox" data-id="${id}"${on ? ' checked' : ''}><span>${text}${isNext ? ' <em class="chip gold">next</em>' : ''}</span><a href="#${link}" class="go" aria-label="How to">How →</a></label>`;
      }
      html += '</div>';
    }
    $('#checkWrap').innerHTML = html;
    $('#progBar').style.width = (100 * done) / total + '%';
    $('#progText').textContent = done === total ? '🎉 Song finished! Go celebrate.' : `${done} of ${total} done`;
  }
  $('#checkWrap').addEventListener('change', (e) => {
    const id = e.target.dataset.id; if (!id) return;
    const d = load(); d.ticks = d.ticks || {}; d.ticks[id] = e.target.checked; save(d); renderChecklist();
  });
  $('#songName').addEventListener('input', (e) => { const d = load(); d.name = e.target.value; save(d); });
  $('#resetChecklist').addEventListener('click', () => {
    if (confirm('Clear all ticks and start a new song?')) { save({}); renderChecklist(); }
  });

  /* ---------- fix cards ---------- */
  const badge = (k) => (k === 'ok' ? '<span class="badge ok">✓ BandLab help</span>' : '<span class="badge unsure">? check your app</span>');
  function fixHTML(key, n, open) {
    const f = A.FIXES[key]; if (!f) return '';
    const fill = (t) => t.replace('{n}', n || 2);
    const way = (w) => `<ol class="steps">${w.steps.map((s) => `<li>${s}</li>`).join('')}</ol>
      <p class="start"><b>Starting setting:</b> ${fill(w.start)}</p>`;
    let body;
    if (f.ways) {
      body = f.ways.map((w) => w.member
        ? `<details class="member"><summary>${w.label}</summary>${way(w)}</details>`
        : `<h5 class="way">${w.label}</h5>${way(w)}`).join('');
    } else body = way(f);
    return `<details class="fix"${open ? ' open' : ''}><summary>🛠 Fix it in BandLab: ${f.title}</summary>
      ${body}
      <div class="listen"><b>🎧 Listen for:</b> ${f.listen}</div>
      ${f.notes.map(([k, t]) => `<p class="small">${badge(k)} ${t}</p>`).join('')}</details>`;
  }
  const ICON = { bad: '🔴', warn: '🟡', info: '🔵', good: '🟢' };
  function findingsHTML(list) {
    const order = { bad: 0, warn: 1, info: 2, good: 3 };
    return list.slice().sort((a, b) => order[a.lvl] - order[b.lvl]).map((f, i) =>
      `<div class="finding ${f.lvl}"><h4>${ICON[f.lvl]} ${f.title}</h4><p>${f.plain}</p>${f.fix ? fixHTML(f.fix, f.n, i === 0 && f.lvl !== 'good') : ''}</div>`).join('');
  }

  /* ---------- charts ---------- */
  function setupCanvas(c) {
    const r = window.devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight;
    c.width = w * r; c.height = h * r;
    const g = c.getContext('2d'); g.scale(r, r);
    return { g, w, h };
  }
  function drawCurves(canvas, a, b, labels) {
    const { g, w, h } = setupCanvas(canvas);
    const all = a.concat(b || []).map((p) => p.v).filter(isFinite);
    const max = Math.max(...all) + 3, min = max - 45;
    const x = (f) => 30 + ((w - 40) * Math.log(f / 30)) / Math.log(16000 / 30);
    const y = (v) => 10 + (h - 34) * (1 - (Math.max(min, v) - min) / (max - min));
    g.fillStyle = '#16111d'; g.fillRect(0, 0, w, h);
    g.font = '11px system-ui'; g.fillStyle = '#9c8fb0'; g.strokeStyle = '#2b2236'; g.lineWidth = 1;
    let lastX = -99;
    [[60, 'bass'], [250, 'mud'], [1000, 'mids'], [3000, 'words'], [7000, 'S/hats'], [12000, 'air']].forEach(([f, t]) => {
      g.beginPath(); g.moveTo(x(f), 8); g.lineTo(x(f), h - 22); g.stroke();
      const tw = g.measureText(t).width, tx = Math.min(w - tw - 4, x(f) - tw / 2);
      if (tx > lastX + 6) { g.fillText(t, tx, h - 8); lastX = tx + tw; }
    });
    const line = (pts, col, wid) => {
      g.strokeStyle = col; g.lineWidth = wid; g.beginPath();
      pts.forEach((p, i) => (i ? g.lineTo(x(p.f), y(p.v)) : g.moveTo(x(p.f), y(p.v)))); g.stroke();
    };
    if (b) line(b, '#a46be0', 2.5);
    line(a, '#e3b341', 2.5);
    g.fillStyle = '#e3b341'; g.fillText('■ ' + labels[0], 36, 20);
    if (b) { g.fillStyle = '#a46be0'; g.fillText('■ ' + labels[1], 36 + g.measureText('■ ' + labels[0]).width + 14, 20); }
  }
  function drawTimeline(canvas, series) {
    const { g, w, h } = setupCanvas(canvas);
    const vals = series.flatMap((s) => [s.v, s.b]).filter((v) => isFinite(v) && v > -70);
    const max = Math.max(...vals) + 2, min = Math.max(Math.min(...vals), max - 40);
    const x = (t) => 10 + ((w - 20) * t) / Math.max(1, series.length - 1);
    const y = (v) => 10 + (h - 34) * (1 - (Math.max(min, v) - min) / (max - min));
    g.fillStyle = '#16111d'; g.fillRect(0, 0, w, h);
    // red where buried
    series.forEach((s) => { if (s.singing && s.v - s.b < -2.5) { g.fillStyle = 'rgba(220,60,80,.25)'; g.fillRect(x(s.t) - (w / series.length) / 2, 8, w / series.length + 1, h - 30); } });
    const line = (key, col) => {
      g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); let started = false;
      series.forEach((s) => { const v = s[key]; if (!isFinite(v) || v < min - 10) { started = false; return; } started ? g.lineTo(x(s.t), y(v)) : g.moveTo(x(s.t), y(v)); started = true; });
      g.stroke();
    };
    line('b', '#a46be0'); line('v', '#e3b341');
    g.font = '11px system-ui'; g.fillStyle = '#9c8fb0';
    for (let t = 0; t < series.length; t += 30) g.fillText(A.mmss(t), x(t) - 8, h - 8);
    g.fillStyle = '#e3b341'; g.fillText('■ your voice', 14, 20); g.fillStyle = '#a46be0'; g.fillText('■ beat', 100, 20);
    g.fillStyle = '#ff8094'; g.fillText('red = voice buried', 150, 20);
  }

  /* ---------- file inputs ---------- */
  document.querySelectorAll('.up input').forEach((inp) => inp.addEventListener('change', () => {
    const f = inp.files[0], lab = inp.closest('.up');
    lab.querySelector('.fname').textContent = f ? '✓ ' + f.name : '';
    lab.classList.toggle('has', !!f);
  }));

  async function analyzeFile(file, status, label) {
    status(`Listening to ${label}…`);
    const buf = await Au.decodeFile(file);
    const info = await Au.analyzeBuffer(buf);
    return { buf, info };
  }
  const statusFn = (el) => (t) => { el.innerHTML = t ? `<span class="spin"></span> ${t}` : ''; };
  const errMsg = (e) => `<div class="finding bad"><h4>😕 I couldn't read that file</h4><p>Try saving it again from BandLab as M4A or WAV, or pick it from the Files app. (${String((e && e.message) || e).slice(0, 120)})</p></div>`;

  /* ---------- mix check ---------- */
  $('#runMix').addEventListener('click', async () => {
    const fv = $('#fVocal').files[0], fb = $('#fBeat').files[0], fm = $('#fMix').files[0];
    const out = $('#mixResults'), st = statusFn($('#mixStatus'));
    if (!fv && !fb && !fm) { out.innerHTML = '<p class="note">Pick at least one file above first 💜</p>'; return; }
    out.innerHTML = ''; $('#runMix').disabled = true;
    try {
      let v, b, m, html = '', timeline = null;
      if (fv) v = await analyzeFile(fv, st, 'your vocal');
      if (fb) b = await analyzeFile(fb, st, 'the beat');
      if (v && b) {
        st('Comparing your voice against the beat…');
        const pair = await Au.comparePair(v.buf, b.buf, v.info);
        const f = [];
        const bal = A.checkBalance(v.info, b.info, pair, f);
        html += `<h2>Your voice vs. the beat</h2>`;
        if (Math.abs(v.info.duration - b.info.duration) > 3) html += `<p class="note small">Heads up: these two files are different lengths (${A.mmss(v.info.duration)} vs ${A.mmss(b.info.duration)}). For the best result, export both from the same project so they start together.</p>`;
        if (bal.series && bal.series.length > 3) html += `<canvas class="chart tl" id="cTimeline"></canvas><p class="small">Gold is you, purple is the beat, over the length of the song. Where the gold dips under the purple (red areas), your words get covered.</p>`;
        html += findingsHTML(f);
        timeline = bal.series && bal.series.length > 3 ? bal.series : null;
      }
      if (v) {
        const f = []; A.checkVocal(v.info, f);
        if (!f.length) f.push({ lvl: 'good', title: 'Your vocal sounds healthy', plain: 'No big tone problems found in your vocal on its own.' });
        f.push({ lvl: 'info', title: 'R&B tip: a little space', plain: 'Most R&B vocals have a smooth reverb tail. If yours feels dry or "in your face", try this.', fix: 'space' });
        html += `<h2>Your vocal on its own</h2>${findingsHTML(f)}`;
      }
      if (b && !v) html += `<p class="note">Add your vocal export too, so I can tell you if your voice is too quiet or loud against this beat.</p>`;
      if (fm) {
        m = await analyzeFile(fm, st, 'your full mix');
        const f = []; A.checkMix(m.info, f);
        html += `<h2>Your full mix</h2><canvas class="chart" id="cMix"></canvas><p class="small">Your tone from low (left) to high (right).</p>${findingsHTML(f)}`;
      }
      const bits = [];
      if (v) bits.push(`vocal ${A.fmt(v.info.lufs)} LUFS`);
      if (b) bits.push(`beat ${A.fmt(b.info.lufs)} LUFS`);
      if (m) bits.push(`mix ${A.fmt(m.info.lufs)} LUFS, peak ${A.fmt(m.info.peakDb)} dB`);
      html += `<p class="small muted">Numbers for nerds: ${bits.join(' · ')}</p>
        <p class="note small">These checks are a helpful guide, not a judge. Your ears get the final say. Fix the 🔴 first, then the 🟡, then check again.</p>`;
      out.innerHTML = html;
      if (timeline) drawTimeline($('#cTimeline'), timeline);
      if (m) drawCurves($('#cMix'), m.info.curve, null, ['your mix']);
      st('');
    } catch (e) { console.error(e); st(''); out.innerHTML += errMsg(e); }
    $('#runMix').disabled = false;

  });

  /* ---------- reference compare ---------- */
  $('#runCompare').addEventListener('click', async () => {
    const fr = $('#fRef').files[0], fm = $('#fMine').files[0];
    const out = $('#cmpResults'), st = statusFn($('#cmpStatus'));
    if (!fr || !fm) { out.innerHTML = '<p class="note">Pick both songs first 💜</p>'; return; }
    out.innerHTML = ''; $('#runCompare').disabled = true;
    try {
      const r = await analyzeFile(fr, st, 'the song you love');
      r.buf = null;
      const m = await analyzeFile(fm, st, 'your mix');
      const f = []; A.compareRef(m.info, r.info, f);
      out.innerHTML = `<canvas class="chart" id="cCmp"></canvas>
        <p class="small">Gold is your mix, purple is the song you love. Where gold sits above purple, you have more of that sound. Where it's below, you have less.</p>
        ${findingsHTML(f)}
        <p class="small muted">Numbers for nerds: yours ${A.fmt(m.info.lufs)} LUFS · reference ${A.fmt(r.info.lufs)} LUFS</p>
        <p class="note small">Different songs <i>should</i> sound a bit different, so don't chase a perfect match. Fix the biggest differences that you can actually hear.</p>`;
      drawCurves($('#cCmp'), m.info.curve, r.info.curve, ['your mix', 'reference']);
      st('');
    } catch (e) { console.error(e); st(''); out.innerHTML = errMsg(e); }
    $('#runCompare').disabled = false;
  });

  /* ---------- layering ---------- */
  $('#runLayers').addEventListener('click', () => { $('#layerResults').innerHTML = window.SongLayers.render(window.SongLayers.analyze($('#lyrics').value)); });
  $('#sampleLyrics').addEventListener('click', () => { $('#lyrics').value = window.SongLayers.SAMPLE; $('#runLayers').click(); });
  $('#lyrics').addEventListener('input', () => { const d = load(); d.lyrics = $('#lyrics').value; save(d); });

  /* ---------- starter chain ---------- */
  const CHAIN = [
    ['1. EQ: cut the rumble', 'rumble'],
    ['2. EQ: clear the mud (if your voice sounds boxy)', 'mud'],
    ['3. Compressor: even out loud and soft lines', 'uneven'],
    ['4. DeEsser: soften the S sounds', 'sibilance'],
    ['5. A little shine (optional)', 'dull'],
    ['6. Reverb + delay: R&B space', 'space'],
  ];
  $('#chain').innerHTML = CHAIN.map(([t, k]) => `<div class="finding info chainstep"><h4>${t}</h4>${fixHTML(k)}</div>`).join('');

  /* ---------- start ---------- */
  renderChecklist();
  const saved = load(); if (saved.lyrics) $('#lyrics').value = saved.lyrics;
  show();
})();
