import { useEffect, useRef, useState } from "react";
import { art, bio, heroLine, profile, projects } from "../data/profile";
import { T, clamp, ease, easeBack, easeOut, lerp, reducedMotion, scrollToY, span, storyLength } from "../lib/scroll";
import { clunk, setHum, thud, tick } from "../lib/sound";
import Head from "./Head";
import Slide from "./Slides";
import { Rich, lightWords } from "./Words";

/* Measurements of public/art/body.webp, in "units". The picture is 6.4 x 4.8 units. */
const BODY = { w: 6.4, h: 4.8, top: 1.86, screen: { cx: 3.2, cy: 3.008, w: 2.663, h: 1.682 } };
const CHARACTER = 6.64; // turban to the bottom edge, in units
const LENS = { x: 0.925, y: 0.546 }; // centre of the lens in projector.webp

type Body = { x: number; y: number; vx: number; vy: number; a: number; va: number; r: number; ox: number; oy: number };

export default function Story() {
  const track = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const scene = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const bioRef = useRef<HTMLParagraphElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const projector = useRef<HTMLButtonElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLCanvasElement>(null);
  const headVisible = useRef(true);
  const [slide, setSlide] = useState(0);
  const slideRef = useRef(0);

  useEffect(() => {
    const st = stage.current!;
    const still = reducedMotion();
    const lit = [...bioRef.current!.querySelectorAll<HTMLElement>(".w")];
    const stickers = [...bioRef.current!.querySelectorAll<HTMLElement>(".sticker")];
    const ctx = beam.current!.getContext("2d")!;
    const dust = Array.from({ length: 70 }, () => ({ t: Math.random(), s: Math.random(), v: 0.02 + Math.random() * 0.05, r: 0.5 + Math.random() * 1.3 }));
    let vw = 0;
    let vh = 0;
    let unit = 0;
    let S = 1;
    let c0 = { x: 0, y: 0 };
    let p = -1;
    let raf = 0;
    let lastLit = -1;
    let bodies: Body[] | null = null;
    let lastT = performance.now();
    let flash = 0;
    const boot = performance.now();

    const layout = () => {
      vw = st.clientWidth;
      vh = st.clientHeight;
      const tall = vw / vh < 1.15;
      st.classList.toggle("tall", tall);
      unit = tall ? Math.min((vh * 0.69) / CHARACTER, vw / 5.25) : Math.min((vh * 0.91) / CHARACTER, vw / 9.4);
      const w = BODY.screen.w * unit;
      const h = BODY.screen.h * unit;
      S = Math.max(vw / w, vh / h) * 1.01;
      const top = vh - CHARACTER * unit;
      c0 = { x: vw / 2, y: top + (BODY.top + BODY.screen.cy) * unit };
      const sc = scene.current!;
      sc.style.setProperty("--u", `${unit}px`);
      sc.style.left = `${vw / 2 - (BODY.w / 2) * unit}px`;
      sc.style.top = `${top}px`;
      sc.style.transformOrigin = `${BODY.screen.cx * unit}px ${(BODY.top + BODY.screen.cy) * unit}px`;
      const pn = panel.current!;
      pn.style.width = `${w * S}px`;
      pn.style.height = `${h * S}px`;
      pn.style.left = `${(vw - w * S) / 2}px`;
      pn.style.top = `${(vh - h * S) / 2}px`;
      const fs = tall ? Math.min(vw * 0.066, vh * 0.037) : Math.min(vw * 0.034, vh * 0.058);
      pn.style.setProperty("--fs", `${fs}px`);
      pn.style.setProperty("--measure", `${tall ? vw * 0.86 : Math.min(vw * 0.8, fs * 23)}px`);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      beam.current!.width = vw * dpr;
      beam.current!.height = vh * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      p = -1;
    };

    const dropStickers = (dt: number, now: number) => {
      if (!bodies) {
        const s0 = st.getBoundingClientRect();
        for (const el of stickers) el.style.transform = "none";
        bodies = stickers.map((el, i) => {
          const r = el.getBoundingClientRect();
          const x = r.left - s0.left + r.width / 2;
          const y = r.top - s0.top + r.height / 2;
          return { x, y, ox: x, oy: y, r: r.width * 0.43, vx: Math.sin(i * 12.9) * 190, vy: -160 - ((i * 53) % 130), a: 0, va: Math.sin(i * 7.7) * 260 };
        });
        lastT = now;
        dt = 0;
      }
      const floor = vh * (vw < 761 ? 0.88 : 0.93);
      const wall = vw < 761 ? vw : vw - 140; // keep clear of the pocket remote
      const steps = 3;
      for (let k = 0; k < steps; k++) {
        const h = dt / steps;
        for (const b of bodies) {
          b.vy += 2600 * h;
          b.x += b.vx * h;
          b.y += b.vy * h;
          b.a += b.va * h;
          if (b.y > floor - b.r) {
            b.y = floor - b.r;
            if (b.vy > 260) thud(b.vy / 2600);
            b.vy = b.vy > 90 ? -b.vy * 0.42 : 0;
            b.vx *= 0.86;
            b.va += (((b.vx / b.r) * 57.3) - b.va) * 0.35;
          }
          if (b.x < b.r || b.x > wall - b.r) {
            b.x = clamp(b.x, b.r, wall - b.r);
            b.vx *= -0.5;
          }
        }
        for (let i = 0; i < bodies.length; i++)
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i];
            const b = bodies[j];
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const d = Math.hypot(dx, dy) || 1;
            const o = a.r + b.r - d;
            if (o <= 0) continue;
            const nx = dx / d;
            const ny = dy / d;
            a.x -= nx * o * 0.5;
            a.y -= ny * o * 0.5;
            b.x += nx * o * 0.5;
            b.y += ny * o * 0.5;
            const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (v < 0) {
              const q = v * 0.65;
              a.vx += nx * q;
              a.vy += ny * q;
              b.vx -= nx * q;
              b.vy -= ny * q;
            }
          }
      }
      bodies.forEach((b, i) => (stickers[i].style.transform = `translate(${b.x - b.ox}px, ${b.y - b.oy}px) rotate(${b.a}deg)`));
    };

    const drawBeam = (power: number, now: number) => {
      ctx.clearRect(0, 0, vw, vh);
      if (power <= 0.01) return;
      const s0 = st.getBoundingClientRect();
      const pr = projector.current!.getBoundingClientRect();
      const lx = pr.left - s0.left + pr.width * LENS.x;
      const ly = pr.top - s0.top + pr.height * LENS.y;
      const pts = [...screen.current!.querySelectorAll<HTMLElement>(".corner")].map((e) => {
        const r = e.getBoundingClientRect();
        return { x: r.left - s0.left, y: r.top - s0.top };
      });
      // widest pair of corners as seen from the lens
      const byAngle = pts.map((q) => ({ ...q, t: Math.atan2(q.y - ly, q.x - lx) })).sort((a, b) => a.t - b.t);
      const [a, , , b] = byAngle;
      const g = ctx.createRadialGradient(lx, ly, 4, lx, ly, Math.hypot(b.x - lx, b.y - ly) * 1.05);
      const f = power * (0.94 + Math.sin(now / 47) * 0.02 + Math.sin(now / 131) * 0.03);
      g.addColorStop(0, `rgba(255,240,214,${0.6 * f})`);
      g.addColorStop(0.25, `rgba(255,226,200,${0.24 * f})`);
      g.addColorStop(1, `rgba(255,214,190,${0.1 * f})`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(lx, ly - 6);
      ctx.lineTo(a.x, a.y);
      byAngle.slice(1, 3).forEach((q) => ctx.lineTo(q.x, q.y));
      ctx.lineTo(b.x, b.y);
      ctx.lineTo(lx, ly + 6);
      ctx.fill();
      ctx.fillStyle = `rgba(255,240,220,${0.55 * power})`;
      for (const d of dust) {
        const t = (d.t + (still ? 0 : (now / 1000) * d.v)) % 1;
        const ex = lerp(a.x, b.x, d.s);
        const ey = lerp(a.y, b.y, d.s);
        const k = 0.08 + t * 0.85;
        ctx.globalAlpha = Math.sin(Math.PI * t) * 0.8;
        ctx.beginPath();
        ctx.arc(lerp(lx, ex, k), lerp(ly, ey, k) + Math.sin(now / 900 + d.s * 40) * 5, d.r, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const draw = (now: number) => {
      const dt = Math.min(0.032, (now - lastT) / 1000);
      lastT = now;

      // 1. zoom from the character into the laptop
      const z = still ? (p > 0.6 ? 1 : 0) : ease(span(p, T.zoom[0], T.zoom[1]));
      const s = Math.exp(Math.log(S) * z);
      const k = S > 1 ? (1 / s - 1 / S) / (1 - 1 / S) : 0;
      const dx = (vw / 2 - c0.x) * (1 - k);
      const dy = (vh / 2 - c0.y) * (1 - k);
      scene.current!.style.transform = `translate(${dx}px, ${dy}px) scale(${s})`;
      scene.current!.style.visibility = z >= 1 ? "hidden" : "visible";
      headVisible.current = z < 0.75;
      panel.current!.style.transform = `translate(${c0.x + dx - vw / 2}px, ${c0.y + dy - vh / 2}px) scale(${s / S})`;
      const away = 1 - span(p, 0.05, 0.45);
      intro.current!.style.opacity = String(away);
      intro.current!.style.visibility = away <= 0 ? "hidden" : "visible";
      intro.current!.style.transform = `translateY(${(1 - away) * -40}px)`;
      hint.current!.style.opacity = String(away);

      // 2. words light up, stickers pop in
      const wake = still ? 1 : span(now - boot, 700, 1700);
      const amount = still ? 1 : 0.07 * wake + 0.93 * span(p, T.words[0], T.words[1]);
      const n = lightWords(lit, amount);
      if (n !== lastLit) {
        if (n > lastLit && p > T.words[0]) tick();
        lastLit = n;
      }
      bioRef.current!.style.opacity = String(wake * (1 - span(p, T.dark[0] - 0.15, T.dark[0] + 0.2)));

      // 3. stickers fall off the page
      const dropped = !still && p > T.drop;
      if (dropped && p < T.dark[1] + 0.1) dropStickers(dt, now);
      else if (!dropped) {
        if (bodies) {
          let far = 0;
          for (const b of bodies) {
            b.x += (b.ox - b.x) * 0.16;
            b.y += (b.oy - b.y) * 0.16;
            b.a += (Math.round(b.a / 360) * 360 - b.a) * 0.16;
            far = Math.max(far, Math.abs(b.x - b.ox) + Math.abs(b.y - b.oy));
          }
          bodies.forEach((b, i) => (stickers[i].style.transform = `translate(${b.x - b.ox}px, ${b.y - b.oy}px) rotate(${b.a}deg)`));
          if (far < 0.6) bodies = null;
        } else
          stickers.forEach((el) => {
            const v = Number(el.parentElement!.style.getPropertyValue("--lit")) || 0;
            const pop = still ? 1 : easeBack(v);
            el.style.transform = `scale(${0.55 + pop * 0.45}) rotate(${(1 - pop) * -24}deg)`;
          });
      }
      // stickers outlive the words for a moment, so they fade separately
      const fade = 1 - span(p, T.dark[0] + 0.1, T.dark[1]);
      for (const el of stickers) el.style.opacity = String(bodies ? fade : 1);

      // 4. lights out, projector on
      const dark = span(p, T.dark[0], T.dark[1]);
      room.current!.style.opacity = String(dark);
      room.current!.style.visibility = dark <= 0 ? "hidden" : "visible";
      panel.current!.style.visibility = dark >= 1 ? "hidden" : "visible";
      const up = easeOut(span(p, T.projector[0], T.projector[1]));
      projector.current!.style.transform = `translateY(${(1 - up) * 130}%)`;
      const want = clamp(Math.floor((p - T.slides) / T.perSlide), 0, projects.length - 1);
      if (want !== slideRef.current) {
        slideRef.current = want;
        setSlide(want);
        flash = now;
        clunk();
      }
      const lamp = span(p, T.projector[1] - 0.08, T.projector[1] + 0.06);
      const change = clamp((now - flash) / 420);
      const power = lamp * (flash && !still ? 0.25 + 0.75 * change : 1);
      screen.current!.style.setProperty("--power", String(power));
      room.current!.style.setProperty("--lamp", String(lamp));
      if (dark > 0) drawBeam(power, now);
      setHum(lamp);
      document.documentElement.classList.toggle("night", dark > 0.5 && p < storyLength(projects.length) + 0.5);
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const y = Math.max(0, -track.current!.getBoundingClientRect().top) / vh;
      const end = storyLength(projects.length) + 1;
      if (y > end + 0.2 && p > end) return; // story is off screen
      const next = p < 0 || still ? y : Math.abs(y - p) < 0.0005 ? y : p + (y - p) * 0.16;
      const idle = next === p && now - boot > 2200 && !(p > T.drop && p < T.dark[1]) && !bodies && p < T.dark[0];
      p = next;
      if (!idle) draw(now);
      else lastT = now;
    };

    layout();
    const ro = new ResizeObserver(() => {
      bodies = null;
      layout();
    });
    ro.observe(st);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      setHum(0);
    };
  }, []);

  const nextSlide = () => {
    const vh = stage.current!.clientHeight;
    const top = track.current!.offsetTop;
    const i = slideRef.current + 1;
    scrollToY(top + (i < projects.length ? T.slides + (i + 0.45) * T.perSlide : storyLength(projects.length) + 1) * vh);
  };

  const project = projects[slide];
  return (
    <section ref={track} id="hello" className="story" style={{ height: `calc(${storyLength(projects.length) + 1} * 100svh)` }}>
      <div ref={stage} className="stage">
        <div ref={scene} className="scene">
          <img className="body" src={art("body.webp")} alt="" />
          <Head visible={headVisible} />
        </div>

        <div ref={panel} className="panel">
          <p ref={bioRef} className="bio">
            <Rich parts={bio} />
          </p>
        </div>

        <div ref={intro} className="intro">
          <h1>{profile.name.toLowerCase()}</h1>
          <p>{heroLine}</p>
          <p className="links">
            <a href={profile.github} target="_blank" rel="noreferrer">github</a>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">linkedin</a>
          </p>
        </div>
        <p ref={hint} className="hint" aria-hidden="true">scroll</p>

        <div ref={room} className="room">
          <canvas ref={beam} aria-hidden="true" />
          <div className="caption" key={project.name} aria-live="polite">
            <h2>{project.name.toLowerCase()}</h2>
            <p>{project.short}</p>
            <p className="tags">{project.tags.join(", ")}</p>
            {project.url ? (
              <a className="pill" href={project.url} target="_blank" rel="noreferrer">see the code</a>
            ) : (
              <span className="pill quiet">{project.status}</span>
            )}
          </div>
          <div ref={screen} className="screen">
            <div className="film" key={project.slide}>
              <Slide kind={project.slide} />
            </div>
            <i className="corner" /><i className="corner" /><i className="corner" /><i className="corner" />
          </div>
          <button ref={projector} type="button" className="projector" onClick={nextSlide} aria-label={slide < projects.length - 1 ? "Next project slide" : "Continue past the projector"}>
            <img src={art("projector.webp")} alt="" />
            <span>{slide + 1} of {projects.length}, {slide < projects.length - 1 ? "next slide" : "keep going"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
