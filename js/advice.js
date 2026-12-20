/* Song Coach — plain-words advice and BandLab (iPhone app) fixes.
   "ok"  = matches BandLab's own help pages / blog.
   "?"   = I could not confirm the exact name or knob on BandLab's pages; check in your app. */
(function () {
  'use strict';

  const MIX = 'Open your song in BandLab and tap the <b>slider icon</b> in the bottom-left corner. That opens <b>Mix View</b>, where each track has a volume slider, plus mute (M), solo (S) and pan.';
  const FX = (track) => `Tap the <b>Fx</b> pill on your <b>${track}</b> track. That opens the effects list (BandLab calls it the Fx Browser).`;
  const NEW = 'Tap <b>+ Create New Preset</b> so you can build your own chain of effects (up to 8 in one preset).';

  const GFIND = (track) => `Tap the <b>Fx</b> pill on your <b>${track}</b> track and look in the <b>Tone</b> section for <b>Graphic EQ</b>: a row of sliders, each one for a range from low (left) to high (right). BandLab's own vocal tutorial uses it.`;
  const GNOTE = ['?', 'BandLab\'s pages don\'t say outright whether Graphic EQ is free. It isn\'t on their members-only list. If it asks you to join when you add it, it\'s paid, so use the no-effects way. Slider frequencies vary, so use the one closest to the number given.'];

  const FIXES = {
    vocal_quiet: {
      title: 'Turn the beat down a little (not your voice up)',
      steps: [MIX,
        'Find your beat track(s). If you used Suno stems, move <i>all</i> of the music stems together.',
        'Drag the beat slider down about <b>2 dB at a time</b>. Play the busiest part of the song after each move.',
        'Tip: double-tap a slider to reset it to 0.0 dB if you get lost.'],
      start: 'Lower the beat by {n} dB to start.',
      listen: 'Can you understand every word without leaning in? Does your voice still feel <i>inside</i> the song, not floating on top like karaoke? Stop when both are true.',
      notes: [['ok', 'Mix View, the slider icon and double-tap reset are on BandLab\'s help pages.']],
    },
    vocal_loud: {
      title: 'Bring your voice back into the song',
      steps: [MIX,
        'Drag your <b>lead vocal</b> slider down about 1–2 dB at a time.',
        'If your voice still feels "pasted on top", add a little space: see the reverb tip under "Polish my vocal".'],
      start: 'Lower the vocal by {n} dB to start.',
      listen: 'The beat should feel like it\'s hugging your voice. Words are still clear, but the drums and chords aren\'t hiding behind you.',
      notes: [['ok', 'Mix View volume sliders are on BandLab\'s help pages.']],
    },
    vocal_spots: {
      title: 'Lift your voice only in the spots where it gets buried',
      steps: ['In the Studio, tap your <b>lead vocal</b> track to select it.',
        'Tap the dropdown on the track and choose <b>Volume</b> to turn on automation (drawing volume changes over time).',
        'Add points around the buried spots (listed above) and raise the line there.'],
      start: 'Raise those spots about +2 dB, then listen.',
      listen: 'The words in those spots should pop out as clearly as the rest of the song, with no sudden jump in volume.',
      notes: [['ok', 'Mobile automation of Volume, Pan or effects is described on BandLab\'s blog.'], ['?', 'The exact look of the automation dropdown may differ in your app version.']],
    },
    masking: {
      title: 'Make a little "pocket" in the beat for your voice',
      ways: [
        { label: '🆓 Free: no effects needed', steps: [MIX,
          'If you used Suno stems, find the ones that sit in the same range as your voice: usually <b>keys / piano / guitar / synth / "other"</b> and any Suno backing vocals.',
          'Pull just those down 2–3 dB. Leave the drums and bass where they are, so the beat still hits.'],
          start: 'Keys/other stems −3 dB.' },
        { label: '🆓 Free: Graphic EQ on the beat', steps: [GFIND('beat'),
          'Find the slider closest to <b>2,500 Hz</b> (it may say 2.5k, 2k or 3k) and pull it <b>down</b>.',
          'If the sliders next to it are close (2k and 3k), pull them down a little too, for a gentle dip.'],
          start: '−3 dB on the slider closest to 2,500 Hz.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('beat'), NEW, 'Add <b>Visual EQ</b>.',
          'Make a <b>peaking</b> band (a bump you can push up or down) around <b>2,500 Hz</b> and pull it <b>down</b>, wide and gentle.'],
          start: '2,500 Hz, −3 dB, wide.' },
      ],
      listen: 'Switch the change on and off while you sing along. With it on, your words should get clearer, but the beat should barely sound different on its own.',
      notes: [GNOTE, ['ok', 'BandLab\'s Membership FAQ lists Visual EQ as members-only.']],
    },
    mud: {
      title: 'Clean up the muddy low-middle',
      ways: [
        { label: '🆓 Free: no effects needed', steps: ['<b>Next time you record:</b> step back a little (a hand-span, not closer) and record in a closet or a room with soft stuff. Being too close and a bare room are the two biggest causes of a boxy phone vocal.',
          MIX, 'If the beat is the muddy part, lower the Suno <b>bass</b> or <b>keys</b> stem about 2 dB.'],
          start: 'Bass or keys stem −2 dB.' },
        { label: '🆓 Free: Graphic EQ', steps: [GFIND('lead vocal'),
          'Pull the <b>lowest sliders</b> (below about 100 Hz) all the way down. That removes rumble you don\'t need.',
          'Find the slider closest to <b>300 Hz</b> (it might say 250 or 400) and pull it <b>down</b> a little.',
          'Try the same 300 Hz dip on the beat if it still sounds cloudy.'],
          start: 'Lowest sliders all the way down, then −3 dB near 300 Hz.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('lead vocal'), NEW, 'Add <b>Visual EQ</b>.',
          'Turn on the <b>highpass</b> filter around <b>90 Hz</b>.', 'Add a <b>peaking</b> band around <b>300 Hz</b> and pull it down.'],
          start: 'Highpass ~90 Hz, then −3 dB at 300 Hz, medium width.' },
      ],
      listen: 'Mud sounds like a blanket over the song, or singing into a cardboard box. When it\'s fixed, things sound clearer and less "boomy-boxy" without getting thin.',
      notes: [GNOTE, ['ok', 'BandLab\'s help suggests cutting below about 80–100 Hz on vocals with an EQ from the Fx browser.']],
    },
    boomy: {
      title: 'Calm the bass down a bit',
      ways: [
        { label: '🆓 Free: no effects needed', steps: [MIX, 'Find the bass / 808 stem (or the beat if it\'s one file) and lower it about <b>2 dB</b>.'], start: 'Bass −2 dB.' },
        { label: '🆓 Free: Graphic EQ (one-file beats)', steps: [GFIND('beat'), 'Pull the slider closest to <b>80 Hz</b> (it may say 60 or 100) down a little.'], start: '−2 dB near 80 Hz.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('beat'), NEW, 'Add <b>Visual EQ</b> and pull down a peaking band around <b>80 Hz</b>.'], start: '−2 dB at 80 Hz.' },
      ],
      listen: 'On wired earbuds the bass should feel full but not rattly, and it shouldn\'t cover the vocal. Check in the car or on a speaker too, since earbuds can hide too much bass.',
      notes: [GNOTE],
    },
    harsh: {
      title: 'Soften the harsh, stingy highs',
      ways: [
        { label: '🆓 Free: no effects needed', steps: ['<b>Next time you record:</b> sing slightly across the phone instead of straight into it, and don\'t push the loud notes so close. Phone mics get harsh fast.',
          MIX, 'If it\'s the beat\'s hi-hats that sting, lower the drum stem 1–2 dB.'], start: 'Drums −1 dB.' },
        { label: '🆓 Free: Graphic EQ', steps: [GFIND('lead vocal'), 'Find the slider closest to <b>3,500 Hz</b> (3k or 4k) and pull it down gently.',
          'For stingy hi-hats, do the same on the beat with the sliders around <b>6,000–8,000 Hz</b>.'], start: '−2 dB near 3,500 Hz.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('lead vocal'), NEW, 'Add <b>Visual EQ</b> and pull a <b>peaking</b> band around <b>3,500 Hz</b> down gently.'], start: '−2 dB at 3,500 Hz, medium width.' },
      ],
      listen: 'Harsh sounds like it pokes your ears at higher volume. When it\'s fixed you can turn it up without wincing, and it still sounds clear.',
      notes: [GNOTE],
    },
    sibilance: {
      title: 'Tame the sharp "S" and "T" sounds',
      ways: [
        { label: '🆓 Likely free: DeEsser', steps: [FX('lead vocal'), NEW, 'Add <b>DeEsser</b>. It only turns down sharp "sss" sounds and leaves the rest alone.', 'Turn the amount up until the S sounds stop hissing.'],
          start: 'BandLab\'s own guide suggests −5 to −10 dB of reduction to start.' },
        { label: '🆓 Free: no effects needed', steps: ['<b>Next time you record:</b> turn the phone slightly off to the side of your mouth. S sounds shoot straight forward, so a small angle softens them a lot.',
          'On doubles and harmonies, cut the S off early (sing "ye" instead of "yes") so they don\'t stack into a hiss.'], start: 'Angle the phone about 20° to the side.' },
      ],
      listen: 'Go too far and you\'ll sound lispy ("thh" instead of "s"). Stop just before that.',
      notes: [['ok', 'DeEsser and the −5 to −10 dB start come from BandLab\'s vocal mixing guide.'], ['?', 'DeEsser isn\'t on BandLab\'s list of members-only effects, so it should be free, but no page says so directly.']],
    },
    dull: {
      title: 'Add a little shine on top',
      ways: [
        { label: '🆓 Free: no effects needed', steps: ['<b>Next time you record:</b> face the phone\'s mic (bottom edge) more directly, and record somewhere with fewer heavy blankets right around you. Too much padding can make a voice dark.'], start: 'Mic pointed at your mouth, a hand-span away.' },
        { label: '🆓 Free: Graphic EQ', steps: [GFIND('lead vocal'), 'Push the <b>highest sliders</b> (around 8,000–12,000 Hz) up a little.'], start: '+2 dB on the top one or two sliders.' },
        { label: '💎 Members: One Knob "Brighter" or Visual EQ', member: true, steps: [FX('lead vocal'), 'Try the <b>One Knob → Brighter</b> preset and turn it up slowly.', 'Or in a custom preset with <b>Visual EQ</b>, push a band up around <b>10,000 Hz</b>.'], start: 'Brighter at a low setting, or +2 dB around 10,000 Hz.' },
      ],
      listen: 'Your voice should sound more open and "expensive", with breath and detail. If the S sounds start hissing, back off or add DeEsser.',
      notes: [GNOTE, ['ok', 'BandLab\'s Membership FAQ lists One Knobs and Visual EQ as members-only.']],
    },
    uneven: {
      title: 'Even out your loud and quiet lines',
      ways: [
        { label: '🆓 Likely free: a basic compressor', steps: [FX('lead vocal'), NEW, 'Add a compressor, the effect that automatically turns down your loudest moments. BandLab\'s guides name <b>Standard Compressor</b>, <b>DIGI Comp</b> and <b>FBK Compressor</b>.',
          'Set <b>Ratio</b> to about 3:1.', 'Turn up the threshold knob (on the Standard Compressor it\'s called <b>Squeeze</b>) until the loudest lines get pulled down a few dB.',
          'Set <b>Attack</b> around 10 ms and <b>Release</b> around 100 ms.'],
          start: 'Ratio 3:1, Attack ~10 ms, Release ~100 ms. Squeeze/threshold set so loud lines come down ~3–6 dB.' },
        { label: '🆓 Free: no effects needed', steps: ['Tap your vocal track, then the dropdown, and choose <b>Volume</b> automation. Draw the loud lines down a bit and the quiet lines up a bit. ' + '(BandLab blog)', '<b>Next time you record:</b> lean back a little on big notes and in a little on soft ones.'],
          start: 'Loud lines −2 dB, soft lines +2 dB.' },
      ],
      listen: 'Quiet words shouldn\'t disappear and loud notes shouldn\'t jump out. If it sounds flat, squeezed or "pumping", ease off the compressor.',
      notes: [['ok', 'Standard Compressor (with Squeeze, Attack, Release, Ratio), DIGI Comp and FBK Compressor are from BandLab\'s compression guide.'], ['?', 'Only Multi-Band Comp is on BandLab\'s members-only list. The basic compressors should be free, but no page says so directly.']],
    },
    rumble: {
      title: 'Cut the low rumble under your voice',
      ways: [
        { label: '🆓 Free: Graphic EQ', steps: [GFIND('lead vocal'), 'Pull the <b>lowest sliders</b> (anything below about 100 Hz) all the way down.'], start: 'Everything below ~100 Hz all the way down.' },
        { label: '🆓 Free: no effects needed', steps: ['<b>Next time you record:</b> rest the phone on something soft instead of holding it, turn off fans and AC, and don\'t tap your foot near it.'], start: 'Phone on a folded towel.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('lead vocal'), NEW, 'Add <b>Visual EQ</b> and turn on the <b>highpass</b> filter.'], start: 'Highpass around 90 Hz (up to 120 Hz if still boomy).' },
      ],
      listen: 'Your voice shouldn\'t sound thinner, just cleaner. Phone mics pick up AC hum, traffic and handling bumps down there.',
      notes: [GNOTE, ['ok', 'BandLab\'s help suggests cutting below about 80–100 Hz on vocals.']],
    },
    noise: {
      title: 'Lower the background noise in your recording',
      ways: [
        { label: '🆓 Free: fix it at recording time (best)', steps: ['Record in a closet or a room with soft stuff (clothes, blankets, a bed).',
          'Turn off fans and AC, and put the phone on Do Not Disturb.', 'Sing about a hand-span (6–8 inches) from the phone\'s mic. Closer means more voice and less room.'],
          start: 'Re-record one test line in a closet and compare.' },
        { label: '🆓 Free: clean up what you have', steps: ['Delete or trim the empty parts of the vocal track between your lines, so the noise doesn\'t play there.',
          'For hiss: ' + GFIND('lead vocal') + ' Gently pull down the highest sliders (around 8,000 Hz and up). BandLab\'s help suggests this for static hiss.'],
          start: 'Trim the gaps, then −2 dB on the top sliders.' },
        { label: '💎 Maybe paid: Voice Cleaner / Gater', member: true, steps: ['BandLab has a <b>Voice Cleaner</b> in the track menu. I couldn\'t confirm whether it\'s free.', '<b>Gater</b> (a gate that silences the gaps) is members-only.'], start: 'Try Voice Cleaner and see if it asks you to join.' },
      ],
      listen: 'In the quiet gaps between lines, listen for hiss, hum or room echo.',
      notes: [['ok', 'Gater is on BandLab\'s members-only list. The hiss tip is from BandLab\'s noise help page.'], ['?', 'Voice Cleaner\'s price isn\'t stated on BandLab\'s pages.']],
    },
    thin: {
      title: 'Add some weight to the bottom',
      steps: [MIX, 'Raise the bass / 808 / drum stem about <b>2 dB</b>.',
        'If there\'s a highpass on the beat, lower its setting or turn it off.'],
      start: 'Bass +2 dB.',
      listen: 'The song should feel fuller and warmer, but your voice shouldn\'t get covered.',
      notes: [['ok', 'Mix View sliders are on BandLab\'s pages.']],
    },
    vocal_clip: {
      title: 'Your vocal recording may be distorted',
      steps: ['Effects can\'t fully fix crunchy, distorted takes. It\'s better to re-record those parts.',
        'Step back from the phone a little on big notes, or turn slightly away on belts.',
        'Watch the level meter while you record. The loudest part should stay out of the red.'],
      start: 'Re-record loud parts about 10 inches away.',
      listen: 'Crunchy or crackly sound on your loudest notes.',
      notes: [],
    },
    peaks: {
      title: 'Leave room before mastering',
      steps: [MIX, 'Under the tracks is the <b>master volume</b>. Pull it down about 2–3 dB.',
        'Mastering will make it loud later. Your mix just needs to stay out of the red.'],
      start: 'Master volume −3 dB.',
      listen: 'No crackle on the loudest hits. The meter stays out of the red.',
      notes: [['ok', 'BandLab\'s help says the master volume sits under the tracks in Multi-Track Mix View.']],
    },
    quiet: {
      title: 'Make it as loud as real songs with Mastering',
      steps: ['This is what mastering is for. Go to the <b>Finish</b> tab in this helper.',
        'Try the free presets (Universal, Fire, Clarity, Tape) and pick the one that sounds best to you.',
        'If it\'s still quiet, raise <b>Input Gain</b> a little in the mastering screen.'],
      start: 'Universal preset first, then compare the others.',
      listen: 'Play your master and a favorite song at the same phone volume. Yours shouldn\'t sound much quieter or smaller.',
      notes: [['ok', 'Presets and Input Gain are on BandLab\'s mastering help page.']],
    },
    loud: {
      title: 'It may be pushed too loud',
      steps: ['In the mastering screen, lower <b>Input Gain</b> a little.',
        'If you\'re a member, set <b>Intensity</b> to Light.'],
      start: 'Input Gain down a step. Intensity: Light.',
      listen: 'Too loud sounds flat, tiring and crunchy, and the drums lose their punch.',
      notes: [['ok', 'Input Gain and Intensity (Light, Normal, Heavy) are on BandLab\'s pages. Intensity is members-only.']],
    },
    squashed: {
      title: 'Give the drums their punch back',
      steps: ['If you used a compressor on the whole beat, raise its Threshold or turn it off.',
        'In mastering, try a different preset or lower Intensity/Input Gain.'],
      start: 'Lower mastering Intensity one step.',
      listen: 'Kicks and snares should hit, not sound flattened.',
      notes: [['ok', 'Mastering controls are on BandLab\'s pages.']],
    },
    wide: {
      title: 'Check how it sounds on one speaker',
      steps: ['Some Suno stems and stereo effects are extra wide and can partly cancel out on one speaker (phones, clubs, some Bluetooth speakers).',
        MIX, 'Turn the pan of very wide stems a bit toward center, or lower stereo-widening effects.',
        'Keep your lead vocal and bass panned to the middle.'],
      start: 'Lead vocal and bass panned center.',
      listen: 'Play it on the phone speaker. If parts disappear or sound hollow, it\'s too wide.',
      notes: [['ok', 'Pan is in Mix View per BandLab\'s help.']],
    },
    narrow: {
      title: 'Spread things out left and right',
      steps: [MIX, 'Pan your doubles: one a little left, one a little right.',
        'Pan adlibs and harmonies off to the sides. Keep the lead vocal in the middle.'],
      start: 'Doubles panned about 30% left and 30% right.',
      listen: 'On wired earbuds the song should feel wide around you, with your lead voice in the middle.',
      notes: [['ok', 'Pan is in Mix View per BandLab\'s help.']],
    },
    space: {
      title: 'Add a little space around your voice (R&B shine)',
      ways: [
        { label: '🆓 Likely free: Reverb + Delay', steps: [FX('lead vocal'), NEW, 'Add a basic <b>Reverb</b> and turn its <b>Mix</b> knob down low. Mix sets how much room sound you hear.',
          'Optional: add a <b>Delay</b> (echo) set to a quarter note, very low. BandLab suggests this for vocals.'],
          start: 'Reverb Mix low (around 15–20%). Delay low enough that you only notice it when it\'s gone.' },
        { label: '💎 Members: Vocal Verb', member: true, steps: [FX('lead vocal'), NEW, 'Add <b>Vocal Verb</b> (a reverb made for vocals) and turn on <b>ducking</b>, so the reverb steps back while you sing and blooms in the gaps.'],
          start: 'Vocal Verb Mix around 15–20%.' },
      ],
      listen: 'Your voice should feel smooth and part of the beat. If the words get blurry or far away, lower the Mix.',
      notes: [['ok', 'The basic Reverb with a Mix knob, and a quarter-note delay for vocals, are from BandLab\'s blog. Vocal Verb is on the members-only list.'], ['?', 'Basic Reverb and Delay aren\'t on the members-only list, so they should be free, but no page says so directly.']],
    },
  };

  /* ---------- diagnosis ---------- */
  const fmt = (n, d = 1) => (isFinite(n) ? n.toFixed(d) : '—');
  const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  function checkVocal(v, out) {
    if (v.peakDb > -0.3) out.push({ lvl: 'warn', title: 'Your vocal may have distorted while recording', plain: 'Your vocal touches the very top of the volume scale. If you hear crackle on loud notes, that part was recorded too hot.', fix: 'vocal_clip' });
    if (v.bands.sub > -20) out.push({ lvl: 'warn', title: 'Low rumble under your voice', plain: 'There\'s more deep rumble in your vocal than a voice needs. Phone mics pick up hum, traffic and bumps.', fix: 'rumble' });
    if (v.bands.mud > -2.5) out.push({ lvl: 'warn', title: 'Your voice sounds a bit boxy or muddy', plain: 'There\'s a build-up in the low-middle of your voice. That\'s common with phone mics in small rooms.', fix: 'mud' });
    if (v.bands.harsh > -13) out.push({ lvl: 'warn', title: 'Sharp "S" sounds', plain: 'Your vocal has a lot of energy where the S, T and SH sounds live. That can hiss in earbuds.', fix: 'sibilance' });
    else if (v.bands.presence > -10) out.push({ lvl: 'warn', title: 'Your voice may sound a little harsh', plain: 'There\'s a lot of energy in the "poky" upper-middle range of your voice.', fix: 'harsh' });
    if (v.bands.air < -30 && v.bands.presence < -16) out.push({ lvl: 'info', title: 'Your voice could use a bit more shine', plain: 'Your vocal is on the dark side. R&B vocals usually sound bright and airy on top.', fix: 'dull' });
    if (v.lra > 9) out.push({ lvl: 'warn', title: 'Your loud and soft parts are far apart', plain: `Your vocal swings about ${fmt(v.lra, 0)} dB between soft and loud parts. Soft words will get lost under the beat.`, fix: 'uneven' });
    if (isFinite(v.floor) && v.silentShare < 0.05 && v.floor > -60 && v.floor > v.lufs - 35) out.push({ lvl: 'warn', title: 'Background noise between your lines', plain: 'In the quiet gaps there\'s still noticeable sound (room noise, hum or hiss).', fix: 'noise' });
  }

  function checkMix(m, out, label = 'Your song') {
    if (m.lufs < -14) out.push({ lvl: 'bad', title: `${label} is quieter than real releases`, plain: `It measures ${fmt(m.lufs)} LUFS (a loudness score: closer to 0 is louder). R&B releases usually land around −11 to −8. Spotify turns everything to about −14, but quiet songs still sound smaller next to others, especially on your own site and on TikTok/IG.`, fix: 'quiet' });
    else if (m.lufs < -11.5) out.push({ lvl: 'warn', title: `${label} is a little quiet`, plain: `It measures ${fmt(m.lufs)} LUFS. Releases usually land around −11 to −8. Mastering should bring it up.`, fix: 'quiet' });
    else if (m.lufs > -7) out.push({ lvl: 'warn', title: `${label} is very loud`, plain: `It measures ${fmt(m.lufs)} LUFS. That's louder than most R&B releases and can sound squashed. Streaming apps will just turn it down anyway.`, fix: 'loud' });
    else out.push({ lvl: 'good', title: 'Loudness is in the same range as real releases', plain: `It measures ${fmt(m.lufs)} LUFS, right in the R&B zone (about −11 to −8).` });
    if (m.peakDb > -0.5) out.push({ lvl: m.lufs < -12 ? 'warn' : 'info', title: 'It hits the very top of the volume scale', plain: m.lufs < -12 ? 'Your mix peaks right at the top even though it isn\'t loud yet. Leave room before mastering.' : 'The loudest moments touch the top. When streaming apps convert the file, that can crackle. A master that peaks a hair lower (about −1 dB) is safer.', fix: 'peaks' });
    if (m.plr < 7 && m.lufs > -10) out.push({ lvl: 'warn', title: 'It may be squeezed too hard', plain: 'The difference between the loudest hits and the average level is very small. That usually means the punch got flattened.', fix: 'squashed' });
    const low = 10 * Math.log10(Math.pow(10, m.bands.sub / 10) + Math.pow(10, m.bands.bass / 10));
    if (m.bands.mud > -5) out.push({ lvl: 'warn', title: 'Muddy low end', plain: 'There\'s a pile-up in the low-middle (around 150–450 Hz), where the bass, keys and the body of your voice all crowd in. It makes things sound cloudy.', fix: 'mud' });
    if (low > -1.2) out.push({ lvl: 'warn', title: 'Bass is very heavy', plain: 'The bass takes up most of the song\'s energy. It can cover your voice and sound boomy in the car.', fix: 'boomy' });
    else if (low < -5) out.push({ lvl: 'info', title: 'Bass might be light', plain: 'The bottom end is on the light side for R&B. Check on a speaker or in the car.', fix: 'thin' });
    if (m.bands.harsh > -14) out.push({ lvl: 'warn', title: 'Harsh highs', plain: 'There\'s a lot of energy up where hi-hats and S sounds live. It can feel stingy at higher volume.', fix: m.bands.harsh > -12 ? 'sibilance' : 'harsh' });
    else if (m.bands.air < -30) out.push({ lvl: 'info', title: 'It may sound a little dark or dull', plain: 'The very top (the "air") is low compared with most modern R&B.', fix: 'dull' });
    if (m.channels > 1) {
      if (m.correlation < 0.15) out.push({ lvl: 'warn', title: 'Very wide stereo, may sound hollow on one speaker', plain: 'Left and right are very different from each other. On a phone speaker some parts might disappear.', fix: 'wide' });
      else if (m.width < -22) out.push({ lvl: 'info', title: 'Sounds almost mono (narrow)', plain: 'Left and right are nearly the same. Panning doubles and adlibs can make it feel bigger.', fix: 'narrow' });
    }
  }

  function checkBalance(v, b, pair, out) {
    // second-by-second difference where you're singing
    const n = Math.min(v.st.length, b.st.length), diffs = [], spots = [];
    for (let i = 0; i < n; i++) {
      if (!(v.st[i] > v.lufs - 8) || !isFinite(b.st[i])) continue;
      const d = v.st[i] - b.st[i];
      diffs.push(d);
      if (d < -2.5) spots.push({ t: i, d });
    }
    if (!diffs.length) { out.push({ lvl: 'info', title: 'Couldn\'t find your singing in the vocal file', plain: 'Make sure the vocal export has your voice in it and the beat muted.' }); return { diffs: [], series: [] }; }
    const sorted = diffs.slice().sort((a, c) => a - c);
    const med = sorted[Math.floor(sorted.length / 2)];
    if (med < -1.5) out.push({ lvl: 'bad', title: 'Your vocal is too quiet against the beat', plain: `When you're singing, your voice is about ${fmt(-med)} dB quieter than the beat. For R&B, the voice usually sits about level with the beat or a little above it (0 to +3 dB).`, fix: 'vocal_quiet', n: Math.max(2, Math.round(1.5 - med)) });
    else if (med > 5) out.push({ lvl: 'warn', title: 'Your vocal is louder than the beat by a lot', plain: `Your voice is about ${fmt(med)} dB louder than the beat. It may sound "on top" instead of blended. R&B usually sits around 0 to +3 dB.`, fix: 'vocal_loud', n: Math.max(1, Math.round(med - 3)) });
    else out.push({ lvl: 'good', title: 'Vocal-to-beat level looks good', plain: `Your voice sits about ${med >= 0 ? '+' : ''}${fmt(med)} dB against the beat. That's in the R&B sweet spot.` });

    // merge buried spots into ranges
    const ranges = [];
    for (const s of spots) {
      const last = ranges[ranges.length - 1];
      if (last && s.t - last.end <= 3) { last.end = s.t; last.worst = Math.min(last.worst, s.d); } else ranges.push({ start: s.t, end: s.t, worst: s.d });
    }
    const real = ranges.filter((r) => r.end - r.start >= 2).sort((a, c) => a.worst - c.worst).slice(0, 4).sort((a, c) => a.start - c.start);
    if (real.length && med >= -1.5) out.push({ lvl: 'warn', title: 'A few spots where your voice gets buried', plain: 'Overall balance is OK, but here the beat jumps over you: ' + real.map((r) => `<b>${mmss(r.start)}–${mmss(r.end + 3)}</b>`).join(', ') + '.', fix: 'vocal_spots' });

    if (pair && pair.used > 5) {
      if (pair.wordsGap < 0) out.push({ lvl: 'warn', title: 'The beat is crowding the range where words live', plain: `Between 1,000 and 4,000 Hz (where we understand words), the beat is ${fmt(-pair.wordsGap)} dB louder than your voice. Turning the beat down a little in just that range helps your words come through without making the beat quieter overall.`, fix: 'masking' });
      else if (pair.wordsGap < 3) out.push({ lvl: 'info', title: 'Your words and the beat are close in the "word range"', plain: 'Between 1,000 and 4,000 Hz the beat is nearly as loud as you. A small EQ dip on the beat can make you sound clearer.', fix: 'masking' });
    }
    const series = [];
    for (let i = 0; i < n; i++) series.push({ t: i, v: v.st[i], b: b.st[i], singing: v.st[i] > v.lufs - 8 });
    return { diffs, series, med };
  }

  /* reference compare */
  const BAND_WORDS = {
    sub: { name: 'deep sub-bass (20–60 Hz)', more: 'boomy', less: 'lighter at the very bottom', fixMore: 'boomy', fixLess: 'thin' },
    bass: { name: 'bass and kick (60–150 Hz)', more: 'bass-heavy', less: 'thinner in the bass', fixMore: 'boomy', fixLess: 'thin' },
    mud: { name: 'low-middle "mud zone" (150–450 Hz)', more: 'muddier / boxier', less: 'a bit hollow', fixMore: 'mud', fixLess: null },
    mid: { name: 'middle, the body of voices and keys (450–2,000 Hz)', more: 'more honky or nasal', less: 'scooped in the middle', fixMore: null, fixLess: null },
    presence: { name: 'presence, where words cut through (2,000–5,000 Hz)', more: 'pokier or harsher', less: 'less clear, your words don\'t cut through as much', fixMore: 'harsh', fixLess: 'dull' },
    harsh: { name: 'brightness, S sounds and hi-hats (5,000–9,000 Hz)', more: 'sharper or hissier', less: 'duller', fixMore: 'sibilance', fixLess: 'dull' },
    air: { name: 'air and sparkle (9,000–16,000 Hz)', more: 'brighter or airier', less: 'darker, less sparkle', fixMore: null, fixLess: 'dull' },
  };

  function compareRef(mine, ref, out) {
    const ld = mine.lufs - ref.lufs;
    if (ld < -2) out.push({ lvl: ld < -5 ? 'bad' : 'warn', title: `Yours is ${fmt(-ld)} dB quieter than your reference`, plain: `Yours: ${fmt(mine.lufs)} LUFS, reference: ${fmt(ref.lufs)} LUFS. If you haven\'t mastered yet, that\'s normal. Mastering closes this gap.`, fix: 'quiet' });
    else if (ld > 2) out.push({ lvl: 'warn', title: `Yours is ${fmt(ld)} dB louder than your reference`, plain: 'Louder isn\'t always better. It can flatten the punch.', fix: 'loud' });
    else out.push({ lvl: 'good', title: 'Loudness matches your reference', plain: `Within ${fmt(Math.abs(ld))} dB, nice.` });

    const diffs = Object.keys(BAND_WORDS).map((k) => ({ k, d: mine.bands[k] - ref.bands[k] })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
    let any = false;
    for (const { k, d } of diffs) {
      if (Math.abs(d) < 2.5) continue;
      any = true;
      const w = BAND_WORDS[k], more = d > 0;
      out.push({ lvl: Math.abs(d) > 5 ? 'bad' : 'warn', title: `More ${more ? '' : 'less '}${w.name.split(' (')[0]}`.replace('More less', 'Less'), plain: `In the ${w.name}, yours has about ${fmt(Math.abs(d))} dB ${more ? 'more' : 'less'} than your reference. So it sounds ${more ? w.more : w.less}.`, fix: more ? w.fixMore : w.fixLess });
    }
    if (!any) out.push({ lvl: 'good', title: 'Your tone balance is close to your reference', plain: 'No range is off by more than about 2.5 dB. Nice!' });

    if (mine.channels > 1 && ref.channels > 1) {
      const wd = mine.width - ref.width;
      if (wd < -5) out.push({ lvl: 'info', title: 'Yours is narrower than your reference', plain: 'The reference spreads more sound to the left and right.', fix: 'narrow' });
      else if (wd > 5) out.push({ lvl: 'info', title: 'Yours is wider than your reference', plain: 'Check that it still sounds full on one phone speaker.', fix: 'wide' });
    }
    const pd = mine.plr - ref.plr;
    if (pd < -3) out.push({ lvl: 'warn', title: 'Yours is more squeezed than your reference', plain: 'Your drums have less room to punch than the reference\'s.', fix: 'squashed' });
    else if (pd > 4 && ld < -2) out.push({ lvl: 'info', title: 'Yours has more "breathing room" than the reference', plain: 'That\'s normal before mastering. Mastering will tighten it up.' });
  }

  window.SongAdvice = { FIXES, checkVocal, checkMix, checkBalance, compareRef, fmt, mmss };
})();
