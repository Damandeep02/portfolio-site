import { useEffect, useState } from "react";
import { projects } from "../data/profile";
import { T, scrollToY } from "../lib/scroll";
import { setSound } from "../lib/sound";

type Stop = { name: string; y: () => number; from?: () => number };

const at = (id: string) => (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + window.scrollY;
const vh = () => document.querySelector(".stage")?.clientHeight || window.innerHeight;

const stops: Stop[] = [
  { name: "hello", y: () => 0 },
  { name: "about me", y: () => T.words[1] * vh() + 0.08 * vh(), from: () => T.words[0] * vh() },
  ...projects.map((p, i) => ({ name: p.remote, y: () => (T.slides + (i + 0.45) * T.perSlide) * vh(), from: () => (T.slides + i * T.perSlide + (i ? 0 : -0.3)) * vh() })),
  { name: "details", y: () => at("details") },
  { name: "say hi", y: () => at("contact") + 0.52 * vh() },
];

/** A pocket remote for people who would rather not scroll. */
export default function Remote() {
  const [here, setHere] = useState(0);
  const [sound, setOn] = useState(false);
  const [away, setAway] = useState(true);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      let i = 0;
      stops.forEach((s, k) => {
        if ((s.from ? s.from() : s.y() - vh() * 0.5) <= y) i = k;
      });
      setHere(i);
      setAway(y < vh() * 0.2);
    };
    const on = () => (raf ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", on);
    };
  }, []);

  const go = (i: number) => scrollToY(stops[Math.max(0, Math.min(stops.length - 1, i))].y());

  return (
    <nav className={`remote${away || stops[here].name === "details" ? " tuck" : ""}`} aria-label="Jump between sections">
      <div className="lcd" aria-live="polite">
        <span>{stops[here].name}</span>
        <i aria-hidden="true">{stops.map((s, i) => <b key={s.name} className={i === here ? "on" : ""} />)}</i>
      </div>
      <div className="keys">
        <button type="button" onClick={() => go(here - 1)} disabled={here === 0} aria-label="Previous section">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 13l6-6 6 6" /></svg>
        </button>
        <button type="button" onClick={() => go(here + 1)} disabled={here === stops.length - 1} aria-label="Next section">
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7l6 6 6-6" /></svg>
        </button>
      </div>
      <button
        type="button"
        className="sound"
        aria-pressed={sound}
        aria-label="Sound"
        onClick={() => {
          setSound(!sound);
          setOn(!sound);
        }}
      >
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d={sound ? "M3 8v4h3l4 3V5L6 8zM13 7.5a4 4 0 010 5M15.5 5a7.5 7.5 0 010 10" : "M3 8v4h3l4 3V5L6 8zM13 8l4 4M17 8l-4 4"} /></svg>
        <span>{sound ? "sound on" : "sound off"}</span>
      </button>
    </nav>
  );
}
