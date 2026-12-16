function createStationAudio() {
  let ctx = null;
  let master = null;
  let noise = null;
  let enabled = false;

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

    return ctx;
  }

  function setEnabled(on) {
    enabled = !!on;
    const c = ensure();
    if (!c) return false;
    if (c.state === 'suspended') c.resume().catch(() => {});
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
    get enabled() {
      return enabled;
    },
  };
}

export { createStationAudio };
