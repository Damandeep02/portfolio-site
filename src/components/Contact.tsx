import { useEffect, useRef } from "react";
import { art, profile } from "../data/profile";
import { reducedMotion, span } from "../lib/scroll";
import { tick } from "../lib/sound";
import { lightWords, words } from "./Words";

const resume = import.meta.env.VITE_RESUME_URL || `${import.meta.env.BASE_URL}${profile.resumeFile.replace(/^\//, "")}`;

export default function Contact() {
  const track = useRef<HTMLElement>(null);
  const text = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const els = [...text.current!.querySelectorAll<HTMLElement>(".w")];
    if (reducedMotion()) {
      lightWords(els, 1);
      return;
    }
    let last = 0;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = track.current!.getBoundingClientRect();
      const vh = window.innerHeight;
      const n = lightWords(els, span(-r.top / vh, -0.45, 0.5));
      if (n > last && r.top < vh * 0.5) tick();
      last = n;
    };
    const onScroll = () => (raf ||= requestAnimationFrame(update));
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={track} id="contact" className="contact">
      <div className="pin">
        <p ref={text} className="ask">
          <span className="w slot"><img className="sticker peace" src={art("peace.webp")} alt="" /> </span>
          {words("want to build something together? email me at", "a")}
          <a className="w" href={`mailto:${profile.email}`}><code>{profile.email}</code></a>{" "}
          {words("or say hi on", "b")}
          <a className="w" href={profile.linkedin} target="_blank" rel="noreferrer"><em>linkedin</em></a>
          <span className="w">. </span>
          {words("my code lives on", "c")}
          <a className="w" href={profile.github} target="_blank" rel="noreferrer"><em>github</em></a>
          <span className="w">, </span>
          {words("and here's my", "d")}
          <a className="w" href={resume} target="_blank" rel="noreferrer"><em>résumé</em></a>
          <span className="w">.</span>
        </p>
        <footer>
          <span>© {new Date().getFullYear()} {profile.name}</span>
          <span>{profile.location}</span>
          <a href={`tel:${profile.phone.replace(/[^+\d]/g, "")}`}>{profile.phone}</a>
        </footer>
      </div>
    </section>
  );
}
