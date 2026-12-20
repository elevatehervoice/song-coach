/* Song Coach — plain-words advice and BandLab (iPhone app) fixes.
   "ok"  = matches BandLab's own help pages / blog.
   "?"   = I could not confirm the exact name or knob on BandLab's pages; check in your app. */
(function () {
  'use strict';

  const MIX = 'Open your song in BandLab and tap the <b>slider icon</b> in the bottom-left corner. That opens <b>Mix View</b>, where each track has a volume slider, plus mute (M), solo (S) and pan.';
  const FX = (track) => `Tap the <b>Fx</b> pill on your <b>${track}</b> track. That opens the effects list (BandLab calls it the Fx Browser).`;
  const NEW = 'Tap <b>+ Create New Preset</b> so you can build your own chain of effects (up to 8 in one preset).';

  const GFIND = (track) => `Tap the <b>Fx</b> pill on your <b>${track}</b> track, open the <b>Tone</b> section, and add <b>Graphic EQ</b>. Set the sliders like this (anything at 0 stays where it is):`;
  const GBANDS = ['100', '200', '400', '800', '1.6k', '3.2k', '6.4k', 'Level'];
  const GEQ = (vals) => `<div class="geq" aria-label="Graphic EQ settings">${GBANDS.map((b) => {
    const v = vals[b] || 0, hgt = Math.min(48, Math.abs(v) * 6);
    return `<div class="gb${v < 0 ? ' cut' : v > 0 ? ' boost' : ''}"><span class="gv">${v > 0 ? '+' : ''}${v}</span><span class="gbar"><i style="height:${hgt}%;${v >= 0 ? 'bottom' : 'top'}:50%"></i></span><span class="gl">${b}</span></div>`;
  }).join('')}</div><span class="small">Numbers are dB. Gold = turn up, purple = turn down. Leave <b>Level</b> at 0.</span>`;
  const GNOTE = ['you', 'Graphic EQ is free and has sliders at 100, 200, 400, 800, 1.6k, 3.2k and 6.4k Hz, plus Level (the EQ\'s overall volume). You checked this in your app.'];
  const DELAY_TABLE = `Set each knob like this:
    <div class="tablewrap"><table class="vol knobs">
      <tr><th>Knob</th><th>Start at</th><th>What it does</th></tr>
      <tr><td><b>Time</b> (Hz)</td><td>Your BPM ÷ 60<br><small>(see below)</small></td><td>How often the echo repeats. In Hz, a <i>smaller</i> number = a longer gap between echoes.</td></tr>
      <tr><td><b>High pass</b> (Hz)</td><td>300</td><td>Cuts the low end out of the echo, so it doesn\'t muddy your voice.</td></tr>
      <tr><td><b>Low pass</b> (Hz)</td><td>5000</td><td>Cuts the sharp highs out of the echo, so the S sounds don\'t repeat.</td></tr>
      <tr><td><b>Feedback</b> (%)</td><td>20%</td><td>How many repeats. 20% ≈ 1–2 soft repeats. Higher = more repeats.</td></tr>
      <tr><td><b>Dry level</b></td><td>Leave as it is</td><td>Your normal voice.</td></tr>
      <tr><td><b>Wet level</b></td><td>About ¼ of the Dry number</td><td>How loud the echo is. Keep it well below Dry. (If Dry shows 100, try Wet about 20–25.)</td></tr>
      <tr><td><b>Volume</b> (dB)</td><td>0 dB</td><td>Overall level of the effect. Leave it at 0.</td></tr>
    </table></div>
    <b>Time in Hz for one echo per beat</b> (your song's BPM ÷ 60):
    <div class="tablewrap"><table class="vol mini"><tr><th>BPM</th><td>60</td><td>70</td><td>80</td><td>90</td><td>100</td></tr>
    <tr><th>Hz</th><td>1.00</td><td>1.17</td><td>1.33</td><td>1.50</td><td>1.67</td></tr></table></div>
    <span class="small">Other tempos: BPM ÷ 60 = Hz. For faster echoes (two per beat), double the number. Don\'t know your BPM? Your BandLab project shows the tempo at the top of the Studio. If it doesn\'t match the beat, just turn Time until the echoes feel in time with the drums.</span>`;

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
        { label: '🆓 Free: Graphic EQ on the beat', steps: [GFIND('beat (or the keys/other stems)'), GEQ({ '1.6k': -2, '3.2k': -3 })],
          start: '1.6k −2 dB and 3.2k −3 dB on the beat.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('beat'), NEW, 'Add <b>Visual EQ</b>.',
          'Make a <b>peaking</b> band (a bump you can push up or down) around <b>2,500 Hz</b> and pull it <b>down</b>, wide and gentle.'],
          start: '2,500 Hz, −3 dB, wide.' },
      ],
      listen: 'Switch the EQ on and off while you sing along. With it on, your words should get clearer, but the beat should barely sound different on its own.',
      notes: [GNOTE],
    },
    vocaleq: {
      title: 'A starting Graphic EQ for an iPhone-mic R&B vocal',
      ways: [
        { label: '🆓 Free: Graphic EQ', steps: [GFIND('lead vocal'), GEQ({ 100: -6, 200: -2, 400: -2, '3.2k': 1, '6.4k': 2 }),
          'Then fine-tune one slider at a time. If your voice sounds thin, put <b>200</b> back toward 0. If it sounds boxy, lower <b>400</b> or <b>800</b> a bit more. If S sounds hiss, bring <b>6.4k</b> back down.'],
          start: '100 −6, 200 −2, 400 −2, 3.2k +1, 6.4k +2, everything else 0.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('lead vocal'), NEW, 'Add <b>Visual EQ</b>. Turn on the <b>highpass</b> around 90 Hz, dip about 300 Hz by 2–3 dB, and add a gentle lift around 6,000–10,000 Hz.'],
          start: 'Highpass 90 Hz, −3 dB at 300 Hz, +2 dB at 8 kHz.' },
      ],
      listen: 'Clean (no rumble), clear (not boxy), and open on top, but still warm. Flip the EQ on and off: "on" should sound clearer, not just louder.',
      notes: [GNOTE],
    },
    mud: {
      title: 'Clean up the muddy low-middle',
      ways: [
        { label: '🆓 Free: Graphic EQ', steps: [GFIND('lead vocal'), GEQ({ 100: -6, 200: -2, 400: -3 }),
          'If the beat still sounds cloudy, add Graphic EQ to the beat too and lower <b>200</b> and <b>400</b> by 2 dB.'],
          start: 'Vocal: 100 −6, 200 −2, 400 −3.' },
        { label: '🆓 Free: no effects needed', steps: ['<b>Next time you record:</b> step back a little (a hand-span, not closer) and record in a closet or a room with soft stuff. Being too close and a bare room are the two biggest causes of a boxy phone vocal.',
          MIX, 'If the beat is the muddy part, lower the Suno <b>bass</b> or <b>keys</b> stem about 2 dB.'],
          start: 'Bass or keys stem −2 dB.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('lead vocal'), NEW, 'Add <b>Visual EQ</b>.',
          'Turn on the <b>highpass</b> filter around <b>90 Hz</b>.', 'Add a <b>peaking</b> band around <b>300 Hz</b> and pull it down.'],
          start: 'Highpass ~90 Hz, then −3 dB at 300 Hz, medium width.' },
      ],
      listen: 'Mud sounds like a blanket over the song, or singing into a cardboard box. When it\'s fixed, things sound clearer and less "boomy-boxy" without getting thin.',
      notes: [GNOTE],
    },
    boomy: {
      title: 'Calm the bass down a bit',
      ways: [
        { label: '🆓 Free: no effects needed', steps: [MIX, 'Find the bass / 808 stem (or the beat if it\'s one file) and lower it about <b>2 dB</b>.'], start: 'Bass −2 dB.' },
        { label: '🆓 Free: Graphic EQ (one-file beats)', steps: [GFIND('beat'), GEQ({ 100: -3 })], start: '100 −3 dB on the beat.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('beat'), NEW, 'Add <b>Visual EQ</b> and pull down a peaking band around <b>80 Hz</b>.'], start: '−2 dB at 80 Hz.' },
      ],
      listen: 'On wired earbuds the bass should feel full but not rattly, and it shouldn\'t cover the vocal. Check in the car or on a speaker too, since earbuds can hide too much bass.',
      notes: [GNOTE],
    },
    harsh: {
      title: 'Soften the harsh, stingy highs',
      ways: [
        { label: '🆓 Free: Graphic EQ', steps: [GFIND('lead vocal'), GEQ({ '3.2k': -2 }),
          'If it\'s the beat\'s hi-hats that sting, put Graphic EQ on the beat (or the drum stem) and lower <b>6.4k</b> by 2 dB instead.'], start: 'Vocal 3.2k −2 dB. Hi-hats: 6.4k −2 dB on the beat.' },
        { label: '🆓 Free: no effects needed', steps: ['<b>Next time you record:</b> sing slightly across the phone instead of straight into it, and don\'t push the loud notes so close. Phone mics get harsh fast.',
          MIX, 'If it\'s the hi-hats, lower the drum or percussion stem 1–2 dB.'], start: 'Drums −1 dB.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('lead vocal'), NEW, 'Add <b>Visual EQ</b> and pull a <b>peaking</b> band around <b>3,500 Hz</b> down gently.'], start: '−2 dB at 3,500 Hz, medium width.' },
      ],
      listen: 'Harsh sounds like it pokes your ears at higher volume. When it\'s fixed you can turn it up without wincing, and it still sounds clear.',
      notes: [GNOTE],
    },
    sibilance: {
      title: 'Tame the sharp "S" and "T" sounds',
      ways: [
        { label: '🆓 Free: DeEsser', steps: [FX('lead vocal'), NEW, 'Add <b>DeEsser</b>. It only turns down sharp "sss" sounds and leaves the rest alone. It has two knobs:',
          '<b>Frequency</b> = which "sss" sound it listens for. Most women\'s S sounds sit around 6,000–8,000 Hz. Lower voices are more like 5,000–6,500 Hz.',
          '<b>Threshold</b> = how easily it kicks in. Lower it (more negative) until the S sounds stop hissing.',
          'Tip: find a line with lots of S sounds and loop it while you turn the knobs.'],
          start: 'Frequency 6,500 Hz. Threshold −20 dB, then lower it a few dB at a time until the S sounds soften.' },
        { label: '🆓 Free: no effects needed', steps: ['<b>Next time you record:</b> turn the phone slightly off to the side of your mouth. S sounds shoot straight forward, so a small angle softens them a lot.',
          'On doubles and harmonies, cut the S off early (sing "ye" instead of "yes") so they don\'t stack into a hiss.'], start: 'Angle the phone about 20° to the side.' },
      ],
      listen: 'Go too far and you\'ll sound lispy ("thh" instead of "s"). Stop just before that. If it doesn\'t seem to catch the S at all, move Frequency up or down 1,000 Hz and try again.',
      notes: [['you', 'DeEsser has Frequency (Hz) and Threshold (dB). You checked this in your app.']],
    },
    dull: {
      title: 'Add a little shine on top',
      ways: [
        { label: '🆓 Free: Graphic EQ', steps: [GFIND('lead vocal'), GEQ({ '3.2k': 1, '6.4k': 3 }), '6.4k is the highest slider, so it\'s your "shine" control. Go up slowly.'], start: '3.2k +1, 6.4k +3.' },
        { label: '🆓 Free: no effects needed', steps: ['<b>Next time you record:</b> face the phone\'s mic (bottom edge) more directly, and record somewhere with fewer heavy blankets right around you. Too much padding can make a voice dark.'], start: 'Mic pointed at your mouth, a hand-span away.' },
        { label: '💎 Members: One Knob "Brighter" or Visual EQ', member: true, steps: [FX('lead vocal'), 'Try the <b>One Knob → Brighter</b> preset and turn it up slowly.', 'Or in a custom preset with <b>Visual EQ</b>, push a band up around <b>10,000 Hz</b>.'], start: 'Brighter at a low setting, or +2 dB around 10,000 Hz.' },
      ],
      listen: 'Your voice should sound more open and "expensive", with breath and detail. If the S sounds start hissing, back off or turn up the DeEsser.',
      notes: [GNOTE],
    },
    uneven: {
      title: 'Even out your loud and quiet lines',
      ways: [
        { label: '🆓 Free: DIGI Comp', steps: [FX('lead vocal'), NEW, 'Add <b>DIGI Comp</b>. A compressor automatically turns down your loudest moments. Here\'s what each knob does:',
          '<b>Threshold</b> (dB): the volume where it starts working. Lower = it works on more of your singing.',
          '<b>Ratio</b>: how hard it turns loud parts down. 3 means "3:1", gentle and natural.',
          '<b>Attack</b> (ms): how fast it grabs a loud note. <b>Release</b> (ms): how fast it lets go.',
          '<b>Knee</b> (dB): how smoothly it kicks in. Higher = smoother and less noticeable.',
          'Lower the Threshold until the loudest lines sound a little tamer than the rest.',
          'Your vocal will get a bit quieter overall, and DIGI Comp has no "turn it back up" knob. So afterwards, raise your vocal\'s slider in <b>Mix View</b> until it sits right again.'],
          start: 'Threshold −18 dB (lower if needed), Ratio 3, Attack 10 ms, Release 100 ms, Knee 6 dB.' },
        { label: '🆓 Free: no effects needed', steps: ['Tap your vocal track, then the dropdown, and choose <b>Volume</b> automation. Draw the loud lines down a bit and the quiet lines up a bit.', '<b>Next time you record:</b> lean back a little on big notes and in a little on soft ones.'],
          start: 'Loud lines −2 dB, soft lines +2 dB.' },
      ],
      listen: 'Quiet words shouldn\'t disappear and loud notes shouldn\'t jump out. If it sounds flat, squeezed or "pumping", raise the Threshold a few dB or lower the Ratio to 2.',
      notes: [['you', 'DIGI Comp has Attack and Release (ms), Threshold and Knee (dB), and Ratio. You checked this in your app.']],
    },
    rumble: {
      title: 'Cut the low rumble under your voice',
      ways: [
        { label: '🆓 Free: Graphic EQ', steps: [GFIND('lead vocal'), GEQ({ 100: -6 }), 'Still rumbly? Take 100 down further. Your voice barely uses that slider.'], start: '100 −6 dB.' },
        { label: '🆓 Free: no effects needed', steps: ['<b>Next time you record:</b> rest the phone on something soft instead of holding it, turn off fans and AC, and don\'t tap your foot near it.'], start: 'Phone on a folded towel.' },
        { label: '💎 Members: Visual EQ', member: true, steps: [FX('lead vocal'), NEW, 'Add <b>Visual EQ</b> and turn on the <b>highpass</b> filter.'], start: 'Highpass around 90 Hz (up to 120 Hz if still boomy).' },
      ],
      listen: 'Your voice shouldn\'t sound thinner, just cleaner. Phone mics pick up AC hum, traffic and handling bumps down there.',
      notes: [GNOTE],
    },
    noise: {
      title: 'Lower the background noise in your recording',
      ways: [
        { label: '🆓 Free: fix it at recording time (best)', steps: ['Record in a closet or a room with soft stuff (clothes, blankets, a bed).',
          'Turn off fans and AC, and put the phone on Do Not Disturb.', 'Sing about a hand-span (6–8 inches) from the phone\'s mic. Closer means more voice and less room.'],
          start: 'Re-record one test line in a closet and compare.' },
        { label: '🆓 Free: clean up what you have', steps: ['Delete or trim the empty parts of the vocal track between your lines, so the noise doesn\'t play there.',
          'For hiss: ' + GFIND('lead vocal'), GEQ({ 100: -6, '6.4k': -2 })],
          start: 'Trim the gaps. Then 100 −6 (hum) and 6.4k −2 (hiss).' },
        { label: '💎 Maybe paid: Voice Cleaner / Gater', member: true, steps: ['BandLab has a <b>Voice Cleaner</b> in the track menu. I couldn\'t confirm whether it\'s free.', '<b>Gater</b> (a gate that silences the gaps) is members-only.'], start: 'Try Voice Cleaner and see if it asks you to join.' },
      ],
      listen: 'In the quiet gaps between lines, listen for hiss, hum or room echo.',
      notes: [GNOTE, ['ok', 'Gater is on BandLab\'s members-only list.']],
    },
    thin: {
      title: 'Add some weight to the bottom',
      steps: [MIX, 'Raise the bass / 808 / drum stem about <b>2 dB</b>.',
        'If you lowered the <b>100</b> slider on the beat\'s Graphic EQ, put it back toward 0.'],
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
        { label: '🆓 Free: Studio Reverb', steps: [FX('lead vocal'), NEW, 'Add <b>Studio Reverb</b>. Its three knobs:',
          '<b>Mix</b> (%): how much reverb you hear. This is the main one.',
          '<b>Size</b> (%): how big the room sounds. Bigger = longer tail.',
          '<b>Tone</b> (%): how bright the reverb is. Lower keeps it warm and stops the S sounds from fizzing.'],
          start: 'Lead vocal: Mix 15%, Size 45%, Tone 40%. Adlibs and harmonies: Mix 25–30%.' },
        { label: '🆓 Free: D-Delay (optional echo)', steps: ['Add <b>D-Delay</b> after the reverb. It repeats your voice softly to make it feel bigger.', DELAY_TABLE],
          start: 'Time = BPM ÷ 60 (1.33 Hz at 80 BPM), High pass 300 Hz, Low pass 5,000 Hz, Feedback 20%, Dry as is, Wet about ¼ of Dry, Volume 0 dB.' },
        { label: '💎 Members: Vocal Verb', member: true, steps: [FX('lead vocal'), NEW, 'Add <b>Vocal Verb</b> (a reverb made for vocals) and turn on <b>ducking</b>, so the reverb steps back while you sing and blooms in the gaps.'],
          start: 'Vocal Verb Mix around 15–20%.' },
      ],
      listen: 'Your voice should feel smooth and part of the beat, not dry and "pasted on". If the words get blurry or far away, lower the reverb Mix or the delay Wet level. A good test: you should miss the effect when you turn it off, but not really notice it when it\'s on.',
      notes: [['you', 'Studio Reverb (Mix, Tone, Size in %) and D-Delay (Time, High pass and Low pass in Hz, Feedback in %, Dry and Wet level as plain numbers, Volume in dB) match what you see in your app.'], ['?', 'Dry and Wet level are plain numbers, and I don\'t know their full range. Treat "¼ of Dry" as a starting point and adjust by ear.']],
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

  window.SongAdvice = { FIXES, checkVocal, checkMix, checkBalance, fmt, mmss };
})();
