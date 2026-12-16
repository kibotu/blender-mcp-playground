// Am - F - C - G pad with a sparse pentatonic melody, quiet under the station bed.
const CHORDS = [
  [220, 261.63, 329.63],
  [174.61, 220, 261.63],
  [261.63, 329.63, 392],
  [196, 246.94, 293.66],
];
const SCALE = [220, 261.63, 293.66, 329.63, 392, 440, 523.25];

function createStationAudio() {
  let ctx = null;
  let master = null;
  let noise = null;
  let enabled = false;
  let trainRumble = null;
  let trainRoar = null;
  let trainSub = null;
  let trainJoint = null;
  let trainJointOsc = null;
  let trainOut = null;
  let musicGain = null;
  let melodyGain = null;
  let padOscs = [];
  let chordIdx = 0;
  let nextChordAt = 0;
  let nextNoteAt = 0;
  let musicTimer = null;
  let seed = 20261216;
  const rnd = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return seed / 4294967296;
  };

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();

    master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);

    const len = Math.floor(ctx.sampleRate * 2);
    noise = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    // low tunnel rumble
    const rumbleSrc = ctx.createBufferSource();
    rumbleSrc.buffer = noise;
    rumbleSrc.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 130;
    lp.Q.value = 0.4;
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.28;
    rumbleSrc.connect(lp);
    lp.connect(rumbleGain);
    rumbleGain.connect(master);
    rumbleSrc.start();

    // air / ventilation hiss
    const hissSrc = ctx.createBufferSource();
    hissSrc.buffer = noise;
    hissSrc.loop = true;
    hissSrc.playbackRate.value = 1.13;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1050;
    bp.Q.value = 0.55;
    const hissGain = ctx.createGain();
    hissGain.gain.value = 0.028;
    hissSrc.connect(bp);
    bp.connect(hissGain);
    hissGain.connect(master);
    hissSrc.start();

    // electrical hum
    const hum = (freq, gain, type) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gain;
      osc.connect(g);
      g.connect(master);
      osc.start();
    };
    hum(50, 0.022, 'sine');
    hum(100, 0.008, 'sine');
    hum(150, 0.0035, 'triangle');

    // slow drift on the rumble
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.06;
    lfo.connect(lfoGain);
    lfoGain.connect(rumbleGain.gain);
    lfo.start();

    buildTrainBed(ctx);
    buildMusic(ctx);

    return ctx;
  }

  function buildTrainBed(c) {
    const out = c.createStereoPanner ? c.createStereoPanner() : c.createGain();
    out.connect(master);

    const rumbleSrc = c.createBufferSource();
    rumbleSrc.buffer = noise;
    rumbleSrc.loop = true;
    rumbleSrc.playbackRate.value = 0.58;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 158;
    lp.Q.value = 0.6;
    trainRumble = c.createGain();
    trainRumble.gain.value = 0.0001;
    rumbleSrc.connect(lp);
    lp.connect(trainRumble);
    trainRumble.connect(out);
    rumbleSrc.start();

    const roarSrc = c.createBufferSource();
    roarSrc.buffer = noise;
    roarSrc.loop = true;
    roarSrc.playbackRate.value = 1.62;
    const bp = c.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 430;
    bp.Q.value = 0.8;
    trainRoar = c.createGain();
    trainRoar.gain.value = 0.0001;
    roarSrc.connect(bp);
    bp.connect(trainRoar);
    trainRoar.connect(out);
    roarSrc.start();

    const joint = c.createOscillator();
    joint.type = 'sawtooth';
    joint.frequency.value = 5;
    trainJointOsc = joint;
    trainJoint = c.createGain();
    trainJoint.gain.value = 0;
    joint.connect(trainJoint);
    trainJoint.connect(trainRoar.gain);
    joint.start();

    const sub = c.createOscillator();
    sub.type = 'sine';
    sub.frequency.value = 44;
    trainSub = c.createGain();
    trainSub.gain.value = 0.0001;
    sub.connect(trainSub);
    trainSub.connect(out);
    sub.start();

    trainOut = out;
  }

  function buildMusic(c) {
    musicGain = c.createGain();
    musicGain.gain.value = 0.0001;
    musicGain.connect(master);

    const padGain = c.createGain();
    padGain.gain.value = 0.5;
    const padFilter = c.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 700;
    padFilter.Q.value = 0.8;
    padGain.connect(padFilter);
    padFilter.connect(musicGain);

    padOscs = [];
    CHORDS[0].forEach((f, i) => {
      for (const [type, detune, amp] of [['triangle', -6, 0.1], ['sine', 7, 0.14]]) {
        const o = c.createOscillator();
        o.type = type;
        o.frequency.value = f;
        o.detune.value = detune + i * 3;
        const g = c.createGain();
        g.gain.value = amp;
        o.connect(g);
        g.connect(padGain);
        o.start();
        padOscs.push(o);
      }
    });

    const echo = c.createDelay(1);
    echo.delayTime.value = 0.42;
    const fb = c.createGain();
    fb.gain.value = 0.36;
    const echoLp = c.createBiquadFilter();
    echoLp.type = 'lowpass';
    echoLp.frequency.value = 1500;
    echo.connect(fb);
    fb.connect(echo);
    echo.connect(echoLp);
    echoLp.connect(musicGain);

    melodyGain = c.createGain();
    melodyGain.gain.value = 0.5;
    melodyGain.connect(musicGain);
    melodyGain.connect(echo);
  }

  function playNote(t, f, dur) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.055, t + 0.06);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    for (const [type, detune, amp] of [['triangle', 0, 1], ['sine', 4, 0.7]]) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = f;
      o.detune.value = detune;
      const vg = ctx.createGain();
      vg.gain.value = amp;
      o.connect(vg);
      vg.connect(g);
      o.start(t);
      o.stop(t + dur + 0.1);
    }
    g.connect(melodyGain);
  }

  function tickMusic() {
    if (!ctx || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    if (now >= nextChordAt) {
      chordIdx = (chordIdx + 1) % CHORDS.length;
      const chord = CHORDS[chordIdx];
      padOscs.forEach((o, i) => o.frequency.setTargetAtTime(chord[i >> 1], now, 1.1));
      nextChordAt = now + 9.5;
    }

    if (now >= nextNoteAt) {
      if (rnd() < 0.72) {
        const f = SCALE[Math.floor(rnd() * SCALE.length)] * (rnd() < 0.25 ? 2 : 1);
        playNote(now + 0.05, f, 1.1 + rnd() * 0.9);
      }
      nextNoteAt = now + 1.2 + rnd() * 2.3;
    }
  }

  function setTrain(level, pan = 0) {
    if (!ctx || !enabled) return;
    const v = Math.max(0, Math.min(1, level));
    const t = ctx.currentTime;
    trainRumble.gain.setTargetAtTime(0.3 * v * v, t, 0.14);
    trainRoar.gain.setTargetAtTime(0.1 * v * v + 0.0001, t, 0.12);
    trainJoint.gain.setTargetAtTime(0.045 * v * v, t, 0.12);
    trainJointOsc.frequency.setTargetAtTime(3.4 + 13 * v, t, 0.2);
    trainSub.gain.setTargetAtTime(0.05 * v, t, 0.16);
    if (trainOut.pan) trainOut.pan.setTargetAtTime(Math.max(-1, Math.min(1, pan)), t, 0.2);
    musicGain.gain.setTargetAtTime(0.075 * (1 - 0.6 * v), t, 0.2);
  }

  function chime() {
    const c = ctx;
    if (!c || !enabled) return;
    const t0 = c.currentTime + 0.05;
    const bus = c.createGain();
    bus.gain.value = 0.17;
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2900;
    bus.connect(lp);
    lp.connect(master);
    const delay = c.createDelay(1);
    delay.delayTime.value = 0.26;
    const fb = c.createGain();
    fb.gain.value = 0.32;
    bus.connect(delay);
    delay.connect(fb);
    fb.connect(delay);
    delay.connect(lp);

    const bell = (t, f, amp) => {
      [1, 2.01, 3.04, 4.73].forEach((k, i) => {
        const o = c.createOscillator();
        o.type = 'sine';
        o.frequency.value = f * k;
        const g = c.createGain();
        const a = amp / (1 + i * 1.5);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(a, t + 0.014);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 1.5);
        o.connect(g);
        g.connect(bus);
        o.start(t);
        o.stop(t + 1.6);
      });
    };
    bell(t0, 784, 0.55);
    bell(t0 + 0.3, 1046.5, 0.46);
  }


  function setEnabled(on) {
    enabled = !!on;
    const c = ensure();
    if (!c) return false;
    if (c.state === 'suspended') c.resume().catch(() => {});
    if (musicTimer === null) musicTimer = setInterval(tickMusic, 260);
    const now = c.currentTime;
    const g = master.gain;
    g.cancelScheduledValues(now);
    g.setValueAtTime(Math.max(0.0001, g.value), now);
    g.exponentialRampToValueAtTime(enabled ? 0.55 : 0.0001, now + (enabled ? 1.4 : 0.45));
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  function footstep(intensity = 0.55, sprint = false) {
    if (!enabled || !ctx || !noise) return;
    const t = ctx.currentTime;
    const amp = (sprint ? 0.19 : 0.13) * intensity;

    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.playbackRate.value = (sprint ? 1.05 : 0.92) + Math.random() * 0.16;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.value = (sprint ? 720 : 560) + Math.random() * 260;
    band.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(amp, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + (sprint ? 0.14 : 0.11));
    src.connect(band);
    band.connect(g);
    g.connect(master);
    src.start(t, Math.random() * 1.6, 0.2);

    const thud = ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime((sprint ? 95 : 82) + Math.random() * 10, t);
    thud.frequency.exponentialRampToValueAtTime(48, t + 0.07);
    const tg = ctx.createGain();
    tg.gain.setValueAtTime(amp * 0.9, t);
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.085);
    thud.connect(tg);
    tg.connect(master);
    thud.start(t);
    thud.stop(t + 0.1);
  }

  return {
    setEnabled,
    toggle,
    footstep,
    setTrain,
    chime,
    get enabled() {
      return enabled;
    },
  };
}

export { createStationAudio };
