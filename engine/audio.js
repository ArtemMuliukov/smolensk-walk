// All sound is synthesized locally. Initialise on the first user gesture.
export function sound() {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return () => {};
  const ctx = new Audio();
  const rate = ctx.sampleRate;
  const rnd = (lo, hi) => lo + Math.random() * (hi - lo);
  const noise = () => Math.random() * 2 - 1;
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const pan = value => {
    const node = ctx.createStereoPanner();
    node.pan.value = value;
    node.connect(master);
    return node;
  };
  const makeBuffer = (duration, fill) => {
    const b = ctx.createBuffer(1, Math.ceil(duration * rate), rate);
    const data = b.getChannelData(0);
    for (let i=0; i<data.length; ++i) data[i] = fill(i/rate);
    return b;
  };
  // Independent offsets keep the broad wind bed from collapsing into mono.
  const air = makeBuffer(8.97, noise);
  function layer(hz, q, position) {
    const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter();
    src.buffer = air;
    src.loop = true;
    filter.type = 'bandpass';
    filter.frequency.value = hz;
    filter.Q.value = q;
    const g = ctx.createGain();
    g.gain.value = 0;
    src.connect(filter).connect(g).connect(pan(position));
    src.start(0, rnd(0, 8));
    return g.gain;
  }
  const breeze = layer(205, .78, 0);
  const left = layer(1700, .66, -.81), right = layer(2370, .8, .83);
  const rustle = layer(4800, 1.2, -.18);

  // Pre-render a small bank of heel / toe impacts with granular scuffs.
  function step(grass) {
    let low=0, mid=0, grit=0, ringing=0;
    const heel = rnd(72, 94), roll = rnd(.065, .104);
    return makeBuffer(.42, t => {
      const a = noise();
      low += (a-low) * (1-Math.exp(-1800/rate));
      mid += (a-mid) * (1-Math.exp(-9400/rate));
      const toe = Math.max(0, t-roll);
      const attack = Math.min(1, t*250);
      const impact = attack * Math.exp(-t*32);
      const scuff = Math.min(1,toe*55)*Math.exp(-toe*(grass?17:24));
      const click = Math.random() < (grass?410:140)/rate;
      grit = click ? Math.random()**2 : grit*Math.exp(-670/rate);
      ringing += (heel+48*Math.exp(-t*65))*Math.PI*2/rate;
      const thud = Math.sin(ringing)*impact*(grass?.19:.34);
      return thud + low*(impact*1.1 + scuff*.63)
        + (mid-low)*(impact*.31+scuff*.57)
        + (a-mid)*(grit+.035)*(scuff*1.8+impact)*(grass?.85:.33);
    });
  }
  const shoes = [-1,1].map(s => pan(s*.14));
  const steps = [false,true].map(grass => Array.from({length:5},()=>step(grass)));
  let stride = 0, foot = 0;
  function walk(speed, road) {
    const src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = steps[road?0:1][Math.floor(Math.random()*5)];
    src.playbackRate.value = rnd(.89,1.08) + Math.min(.13,speed*.024);
    gain.gain.value = Math.min(.45,.11+.085*speed)*rnd(.85,1.1);
    src.connect(gain).connect(shoes[foot]);
    src.start();
    foot ^= 1;
  }

  function bird(now) {
    const location = pan(noise()*.88);
    const pitch = rnd(1800,2750), volume = rnd(.003,.009);
    let t = now+.015;
    const count = Math.floor(rnd(2,5));
    for(let i=0; i<count; ++i) {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      const d = rnd(.085,.18), f = pitch*rnd(.85,1.13);
      osc.frequency.setValueAtTime(f*.85,t);
      osc.frequency.exponentialRampToValueAtTime(f*rnd(1.1,1.4),t+.035);
      osc.frequency.exponentialRampToValueAtTime(f*rnd(.72,1.03),t+d);
      gain.gain.setValueAtTime(0,t);
      gain.gain.linearRampToValueAtTime(volume*rnd(.6,1),t+.018);
      gain.gain.exponentialRampToValueAtTime(.00001,t+d);
      osc.connect(gain).connect(location);
      osc.start(t); osc.stop(t+d+.01);
      if(i===count-1) osc.onended = () => location.disconnect();
      t += d+rnd(.036,.16);
    }
  }
  let playing = false, nextBird = rnd(5,15), nextWind = 0;
  return function update(active,speed,onRoad,dusk,dt) {
    const t = ctx.currentTime;
    if(active !== playing) {
      playing = active;
      if(active && ctx.state==='suspended') ctx.resume().catch(()=>{});
      master.gain.setTargetAtTime(active ? .75 : 0, t, active ? .22 : .035);
      stride = 0;
    }
    if(!active)return;
    if(t>=nextWind) {
      const gust = .53+.21*Math.sin(t*.49)+.17*Math.sin(t*.19)+.09*Math.sin(t*1.6);
      const wind = (.35+gust)*(dusk?.82:1);
      breeze.setTargetAtTime(.105*wind,t,.55);
      left.setTargetAtTime(.022*wind*(1+.45*Math.sin(t*.71)),t,.34);
      right.setTargetAtTime(.019*wind*(1+.43*Math.cos(t*.56)),t,.38);
      rustle.setTargetAtTime(.012*gust*rnd(.35,1.25),t,.18);
      nextWind=t+.2;
    }
    const elapsed=Math.min(.1,dt);
    nextBird -= elapsed*(dusk?.4:1);
    if(nextBird<0) {
      bird(t); nextBird=rnd(13,36);
    }
    if(speed<.15) {stride=0; return;}
    stride += speed*elapsed / Math.min(1.64,.52+speed*.19);
    if(stride>=.68) {
      walk(speed,onRoad);
      stride -= 1;
    }
  };
}
