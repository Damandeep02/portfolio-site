/** Tiny synthesized sound effects. Off until the visitor turns them on. */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let hum: GainNode | null = null;
let on = false;

function noise(ac: AudioContext, seconds: number) {
  const buffer = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource();
  src.buffer = buffer;
  return src;
}

export function setSound(next: boolean) {
  on = next;
  if (on && !ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    hum = ctx.createGain();
    hum.gain.value = 0;
    const fan = noise(ctx, 2);
    fan.loop = true;
    const low = ctx.createBiquadFilter();
    low.type = "lowpass";
    low.frequency.value = 260;
    fan.connect(low).connect(hum).connect(master);
    fan.start();
  }
  if (ctx && master) {
    void ctx.resume();
    master.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.04);
  }
}

function hit(freq: number, length: number, gain: number, type: BiquadFilterType, q = 1, delay = 0) {
  if (!on || !ctx || !master) return;
  const t = ctx.currentTime + delay;
  const src = noise(ctx, length);
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = ctx.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + length);
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export const tick = () => hit(2600 + Math.random() * 900, 0.03, 0.22, "bandpass", 3);
export const thud = (force: number) => hit(180, 0.12, Math.min(0.9, force), "lowpass");
export function clunk() {
  hit(900, 0.05, 0.7, "bandpass", 2);
  hit(220, 0.12, 1, "lowpass", 1, 0.09);
  hit(1500, 0.04, 0.4, "bandpass", 2, 0.16);
}
export function setHum(level: number) {
  if (ctx && hum) hum.gain.setTargetAtTime(level * 0.16, ctx.currentTime, 0.15);
}
