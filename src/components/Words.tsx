import type { ReactNode } from "react";
import { art, type BioPart } from "../data/profile";

/** Splits text into spans that the scroll code lights up one at a time. */
export function words(text: string, key: string): ReactNode[] {
  return text.split(" ").map((w, i) => (
    <span className="w" key={`${key}-${i}`}>
      {w}{" "}
    </span>
  ));
}

const isPunctuation = (p: BioPart | undefined) => typeof p === "string" && /^[.,?]/.test(p);

export function Rich({ parts }: { parts: BioPart[] }) {
  return parts.map((p, i) => {
    const gap = isPunctuation(parts[i + 1]) ? "" : " ";
    if (typeof p === "string") return words(p, String(i));
    if ("em" in p) return <em className="w" key={i}>{p.em}{gap}</em>;
    if ("code" in p) return <span className="w" key={i}><code>{p.code}</code>{gap}</span>;
    if ("strong" in p) return <strong className="w" key={i}>{p.strong}{gap}</strong>;
    return (
      <span className="w slot" key={i}>
        <img className="sticker" src={art(p.sticker)} alt={p.alt} draggable={false} />
        {gap}
      </span>
    );
  });
}

/** Lights the first `amount` (0..1) of the words, with a soft edge. Returns how many are lit. */
export function lightWords(els: HTMLElement[], amount: number) {
  const soft = 3;
  const head = amount * (els.length + soft);
  els.forEach((el, i) => el.style.setProperty("--lit", String(Math.min(1, Math.max(0, (head - i) / soft)))));
  return Math.floor(head);
}
