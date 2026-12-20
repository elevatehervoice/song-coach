/* Song Coach — layering coach. Marks where doubles, adlibs and harmonies usually go. */
(function () {
  'use strict';

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9' ]/g, '').replace(/\s+/g, ' ').trim();

  function typeOf(label) {
    const l = label.toLowerCase();
    if (/pre[\s-]?(chorus|hook)|build|lift/.test(l)) return 'pre';
    if (/chorus|hook|refrain/.test(l)) return 'chorus';
    if (/bridge|middle 8/.test(l)) return 'bridge';
    if (/intro/.test(l)) return 'intro';
    if (/outro|ending|end\b/.test(l)) return 'outro';
    if (/verse/.test(l)) return 'verse';
    return 'other';
  }

  function parse(text) {
    const lines = text.replace(/\r/g, '').split('\n');
    const header = /^\s*(?:[\[(](.+?)[\])]|((?:pre[\s-]?)?(?:verse|chorus|hook|bridge|intro|outro|refrain)(?:\s*\d+)?)\s*:?)\s*$/i;
    const sections = [];
    let cur = null, sawHeader = false;
    for (const raw of lines) {
      const m = raw.match(header);
      if (m) {
        sawHeader = true;
        const label = (m[1] || m[2]).trim();
        cur = { label, type: typeOf(label), lines: [] };
        sections.push(cur);
        continue;
      }
      if (!raw.trim()) {
        if (!sawHeader && cur && cur.lines.length) cur = null; // blank line = new stanza when unlabeled
        continue;
      }
      if (!cur) { cur = { label: '', type: 'unknown', lines: [] }; sections.push(cur); }
      cur.lines.push(raw.trim());
    }
    const real = sections.filter((s) => s.lines.length);

    // unlabeled: guess chorus from repeated stanzas / lines
    if (real.some((s) => s.type === 'unknown')) {
      const counts = {};
      real.forEach((s) => s.lines.forEach((l) => { const k = norm(l); counts[k] = (counts[k] || 0) + 1; }));
      let vNum = 0, guessedChorus = false;
      real.forEach((s) => {
        if (s.type !== 'unknown') return;
        const rep = s.lines.filter((l) => counts[norm(l)] > 1).length / s.lines.length;
        if (rep >= 0.5) { s.type = 'chorus'; s.label = 'Chorus (my guess)'; guessedChorus = true; }
        else { vNum++; s.type = 'verse'; s.label = `Verse ${vNum} (my guess)`; }
      });
      real.guessed = true;
      real.noChorus = !guessedChorus;
    }
    return real;
  }

  function hookLine(sections) {
    const counts = {};
    sections.forEach((s) => s.lines.forEach((l) => { const k = norm(l); if (k.split(' ').length >= 2) counts[k] = (counts[k] || 0) + 1; }));
    let best = null, n = 1;
    for (const k in counts) if (counts[k] > n) { best = k; n = counts[k]; }
    return best;
  }

  function echo(line) {
    const words = line.replace(/[,.!?;:]+$/g, '').split(/\s+/);
    return words.slice(-Math.min(2, words.length)).join(' ').toLowerCase();
  }

  const SECTION_TIP = {
    chorus: 'The chorus should feel <b>bigger</b> than the verses. Double every line (two doubles, panned left and right).',
    lastChorus: '<b>Last chorus = go all out.</b> Doubles + harmonies on every line + adlibs in the gaps. This is the payoff.',
    verse: 'Keep verses mostly <b>just you</b> so the chorus hits harder. Small adlibs in a few gaps, and a double on the last line to lead into what\'s next.',
    pre: 'The pre-chorus <b>builds</b>. Add a harmony on the last line so it lifts into the chorus.',
    bridge: 'Bridges feel different. Try a <b>soft harmony</b> or a whispery double, and maybe strip back the beat.',
    intro: 'Intros are for <b>vibes</b>: hums, "ooh"s, or a whispered line from the hook.',
    outro: 'The outro is your <b>freestyle zone</b>. Repeat the hook with harmonies and let the adlibs and runs fly.',
    other: 'Not sure what this section is. Treat it like a verse: mostly just you.',
  };

  function analyze(text) {
    const sections = parse(text);
    if (!sections.length) return null;
    const hook = hookLine(sections);
    const lastChorusIdx = sections.map((s) => s.type).lastIndexOf('chorus');
    const plan = { doubles: 0, harmonies: 0, adlibs: 0 };
    const out = sections.map((s, si) => {
      const isLast = si === lastChorusIdx && sections.filter((x) => x.type === 'chorus').length > 1;
      const lines = s.lines.map((l, li) => {
        const tags = [], n = s.lines.length, last = li === n - 1;
        const isHook = hook && norm(l) === hook;
        switch (s.type) {
          case 'chorus':
            tags.push({ k: 'dbl', t: 'Double ×2' });
            if (isLast) { tags.push({ k: 'har', t: 'Harmony' }); if (li % 2 === 1 || last) tags.push({ k: 'adl', t: `Adlib: "(${echo(l)})" / run` }); }
            else if (isHook || last) tags.push({ k: 'har', t: 'Harmony' });
            break;
          case 'pre':
            if (last) { tags.push({ k: 'har', t: 'Harmony (build)' }); tags.push({ k: 'dbl', t: 'Double' }); }
            else if (li === n - 2) tags.push({ k: 'dbl', t: 'Double' });
            break;
          case 'verse': case 'other':
            if (last) tags.push({ k: 'dbl', t: 'Double last words' });
            else if (li % 2 === 1) tags.push({ k: 'adl', t: `Adlib: "(${echo(l)})" or "yeah"` });
            break;
          case 'bridge':
            tags.push({ k: 'har', t: 'Soft harmony' });
            if (last) tags.push({ k: 'adl', t: 'Adlib / run into the chorus' });
            break;
          case 'intro':
            tags.push({ k: 'adl', t: 'Hum / "ooh"' });
            break;
          case 'outro':
            tags.push({ k: 'adl', t: 'Freestyle adlibs & runs' });
            if (isHook) tags.push({ k: 'har', t: 'Harmony' });
            break;
        }
        if (isHook && !tags.some((t) => t.k === 'dbl')) tags.unshift({ k: 'dbl', t: 'Double (hook line)' });
        tags.forEach((t) => { if (t.k === 'dbl') plan.doubles++; if (t.k === 'har') plan.harmonies++; if (t.k === 'adl') plan.adlibs++; });
        return { text: l, tags, isHook };
      });
      return { label: s.label || s.type, type: s.type, isLast, lines };
    });
    return { sections: out, hook, plan, guessed: sections.guessed, noChorus: sections.noChorus };
  }

  function render(res) {
    if (!res) return '<p class="note">Paste some lyrics first 💜</p>';
    let h = '';
    if (res.guessed) h += `<p class="note small">You didn't label sections, so I guessed${res.noChorus ? '. I couldn\'t spot a repeating chorus. Add labels like <b>[Chorus]</b> for better marks.' : ' the chorus from repeated lines. Add labels like <b>[Chorus]</b> if I got it wrong.'}</p>`;
    h += `<div class="legend"><span class="chip dbl">Double</span> same line again, stacked under you · <span class="chip har">Harmony</span> same words, different notes · <span class="chip adl">Adlib</span> extra little words/runs in the gap</div>`;
    for (const s of res.sections) {
      const tip = s.isLast ? SECTION_TIP.lastChorus : SECTION_TIP[s.type] || SECTION_TIP.other;
      h += `<div class="lsec ${s.type}${s.isLast ? ' last' : ''}"><h3>${esc(s.label)}${s.isLast ? ' <span class="chip gold">last chorus</span>' : ''}</h3><p class="small">${tip}</p>`;
      for (const l of s.lines) {
        h += `<div class="lline${l.isHook ? ' hook' : ''}"><span class="ltext">${l.isHook ? '★ ' : ''}${esc(l.text)}</span><span class="ltags">${l.tags.map((t) => `<span class="chip ${t.k}">${esc(t.t)}</span>`).join('')}</span></div>`;
      }
      h += '</div>';
    }
    h += `<div class="card plan"><h3>Your recording plan</h3><ul class="plain bullets">
      <li><b>Lead</b> first, the whole song, until you're happy.</li>
      <li><b>Doubles:</b> ${res.plan.doubles} marked lines. Record 2 passes of each chorus on 2 new tracks.</li>
      <li><b>Harmonies:</b> ${res.plan.harmonies} marked lines. Record them on their own track.</li>
      <li><b>Adlibs:</b> ${res.plan.adlibs} spots. One fun freestyle pass on its own track, then keep the best bits.</li>
      ${res.hook ? `<li>★ Your hook line looks like: <i>"${esc(res.hook)}"</i>. Make sure it's the clearest, thickest line in the song.</li>` : ''}
      <li>Less is more. If it starts sounding crowded, mute some adlibs. These are suggestions, not rules.</li></ul></div>`;
    return h;
  }

  const SAMPLE = `[Verse 1]
Phone lit up at midnight, I already know
You only call me when the city's moving slow
Told myself I'm over it, I said it twice
But your voice sounds like a summer night

[Pre-Chorus]
And I try, and I try
But you pull me back every time

[Chorus]
Say my name like you mean it
Say it slow so I believe it
Don't you leave me here in pieces
Say my name like you mean it

[Verse 2]
Candles burning low, I'm dancing on my own
Every song reminds me that you're not at home
I could let it go, I could let it be
But you're the only one who sings to me

[Chorus]
Say my name like you mean it
Say it slow so I believe it
Don't you leave me here in pieces
Say my name like you mean it

[Bridge]
Ooh, if it's real then show me
Hold me close, don't hold me loosely

[Chorus]
Say my name like you mean it
Say it slow so I believe it
Don't you leave me here in pieces
Say my name like you mean it`;

  window.SongLayers = { analyze, render, SAMPLE };
})();
