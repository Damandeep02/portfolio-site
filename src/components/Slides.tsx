import type { ReactElement } from "react";
import { art, type Project } from "../data/profile";

/** Animated drawings that stand in for screenshots on the projector. */

function Sentinel() {
  const tools = ["db.query", "files.read", "mail.send", "db.drop"];
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label="Tool calls from an AI agent pass through the Sentinel gateway. Safe ones go through with personal data redacted, a risky one is turned back.">
      <rect width="800" height="500" fill="#a32a22" />
      <circle cx="400" cy="250" r="330" fill="#b63a2f" />
      <circle cx="400" cy="250" r="215" fill="#c64a3b" />
      {tools.map((t, i) => {
        const y = 85 + i * 110;
        const blocked = i === 3;
        return (
          <g key={t}>
            <path d={`M210 250 C 300 250 300 ${y} 400 ${y} L 610 ${y}`} fill="none" stroke="#f7ecd9" strokeOpacity=".35" strokeWidth="2.5" strokeDasharray="3 9" strokeLinecap="round" />
            <rect x="612" y={y - 27} width="158" height="54" rx="14" fill={blocked ? "none" : "#f7ecd9"} stroke="#f7ecd9" strokeOpacity={blocked ? 0.55 : 1} strokeWidth="2.5" />
            <text x="691" y={y + 7} textAnchor="middle" className="mono" fontSize="20" fill={blocked ? "#f7ecd9" : "#5b1511"}>{t}</text>
            <g className={blocked ? "call call-no" : "call"} style={{ animationDelay: `${i * -1.1}s`, offsetPath: `path("M210 250 C 300 250 300 ${y} 400 ${y} L 590 ${y}")` }}>
              <rect x="-26" y="-13" width="52" height="26" rx="8" fill={blocked ? "#26262b" : "#fff8ea"} />
              <path d={blocked ? "M-6 -5 L6 5 M6 -5 L-6 5" : "M-16 -3 H4 M-16 4 H-4 M4 4 H16"} stroke={blocked ? "#ff9b86" : "#5b1511"} strokeWidth="3.2" strokeLinecap="round" />
            </g>
          </g>
        );
      })}
      <rect x="368" y="34" width="64" height="432" rx="26" fill="#1f1a1c" />
      <text transform="translate(409 250) rotate(-90)" textAnchor="middle" className="serif" fontSize="40" fill="#f7ecd9">sentinel</text>
      <image href={art("robot.webp")} x="46" y="150" width="190" height="190" />
    </svg>
  );
}

function Grpo() {
  const bars = [
    { t: "before", v: 68.2, c: "#fff3d6" },
    { t: "fine-tuned", v: 51.9, c: "#c98a1e" },
    { t: "GRPO", v: 73.6, c: "#a32a22" },
  ];
  const right = [1, 0, 1, 1, 0, 1, 0, 1];
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label="Accuracy on GSM8K grade school math: 68.2 percent before training, 51.9 percent after supervised fine-tuning, 73.6 percent after GRPO.">
      <rect width="800" height="500" fill="#eeb23f" />
      <circle cx="120" cy="60" r="330" fill="#f3bf56" />
      <text x="50" y="82" className="serif" fontSize="34" fill="#3b2508">one question,</text>
      <text x="50" y="118" className="serif" fontSize="34" fill="#3b2508">eight tries</text>
      {right.map((ok, i) => (
        <g key={i} className="answer" style={{ animationDelay: `${i * 0.22}s` }}>
          <rect x="50" y={146 + i * 39} width="196" height="29" rx="14.5" fill={ok ? "#a32a22" : "#fff3d6"} fillOpacity={ok ? 1 : 0.6} />
          <path d={`M68 ${160.5 + i * 39}h${[88, 60, 104, 74, 96, 66, 110, 80][i]}`} stroke={ok ? "#ffdcb0" : "#b98a3a"} strokeWidth="5" strokeLinecap="round" />
          <path d={ok ? `M213 ${160 + i * 39}l6 6 11 -12` : `M215 ${155 + i * 39}l11 11m0 -11l-11 11`} fill="none" stroke={ok ? "#fff3d6" : "#8a5a14"} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <path d="M316 412H760" stroke="#3b2508" strokeWidth="3" strokeLinecap="round" />
      {bars.map((b, i) => {
        const h = b.v * 4;
        const x = 336 + i * 142;
        return (
          <g key={b.t}>
            <rect className="bar" x={x} y={412 - h} width="116" height={h} fill={b.c} style={{ animationDelay: `${0.25 + i * 0.18}s` }} />
            <text x={x + 58} y={412 - h - 14} textAnchor="middle" className="serif" fontSize="38" fill="#3b2508">{b.v}%</text>
            <text x={x + 58} y="444" textAnchor="middle" className="sans" fontSize="21" fill="#3b2508">{b.t}</text>
          </g>
        );
      })}
      <text x="538" y="478" textAnchor="middle" className="sans" fontSize="17" fill="#6b4710">GSM8K test accuracy</text>
    </svg>
  );
}

function Lidar() {
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label="A street from the KITTI dataset with LiDAR points drawn over the camera picture, coloured by distance, and labelled cars boxed in green.">
      <rect width="800" height="500" fill="#10141c" />
      <image className="pan" href={art("lidar.webp")} width="1670" height="500" preserveAspectRatio="xMidYMid slice" />
      <rect x="22" y="428" width="446" height="50" rx="25" fill="#10141c" fillOpacity=".86" />
      <text x="46" y="460" className="sans" fontSize="19" fill="#eaf3ee">laser points by distance, labelled cars in green</text>
      <rect x="640" y="20" width="138" height="38" rx="19" fill="#10141c" fillOpacity=".86" />
      <text x="709" y="45" textAnchor="middle" className="sans" fontSize="18" fill="#eaf3ee">data: KITTI</text>
    </svg>
  );
}

function Federated() {
  const n = 16;
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label="Sixteen clients around one server. A few take part in each round and send back model updates, never raw transactions.">
      <rect width="800" height="500" fill="#23314e" />
      {[235, 170, 105].map((r, i) => (
        <circle key={r} cx="400" cy="250" r={r} fill={["#293a5b", "#304469", "#395079"][i]} />
      ))}
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 - Math.PI / 2;
        const x = Math.round((400 + Math.cos(a) * 325) * 10) / 10;
        const y = Math.round((250 + Math.sin(a) * 200) * 10) / 10;
        const round = (i * 5) % 4;
        const sx = 400 + Math.cos(a) * 72;
        const sy = 250 + Math.sin(a) * 72;
        return (
          <g key={i}>
            <line x1={x} y1={y} x2={sx} y2={sy} stroke="#f3dfb6" strokeOpacity=".2" strokeWidth="2" />
            <circle r="7" fill="#ffd27d" className="update" style={{ offsetPath: `path("M${x} ${y} L${sx} ${sy}")`, animationDelay: `${round * 1.3}s` }} />
            <g transform={`translate(${x} ${y})`}>
              <rect x="-30" y="-21" width="60" height="42" rx="9" fill="#f7ecd9" />
              <rect x="-30" y="-12" width="60" height="9" fill="#23314e" />
              <rect x="-22" y="5" width="18" height="6" rx="3" fill={i % 5 === 2 ? "#c23a2d" : "#b9ab90"} />
              <rect className="lit-client" x="-30" y="-21" width="60" height="42" rx="9" fill="none" stroke="#ffd27d" strokeWidth="4" style={{ animationDelay: `${round * 1.3}s` }} />
            </g>
          </g>
        );
      })}
      <circle cx="400" cy="250" r="66" fill="#c23a2d" />
      <circle cx="400" cy="250" r="66" fill="none" stroke="#ffd27d" strokeWidth="4" className="server-ring" />
      <text x="400" y="246" textAnchor="middle" className="serif" fontSize="31" fill="#fff6e6">shared</text>
      <text x="400" y="276" textAnchor="middle" className="serif" fontSize="31" fill="#fff6e6">model</text>
    </svg>
  );
}

function Scan() {
  const notes = [
    { x: 556, y: 128, t: "echo pattern", to: [372, 205] },
    { x: 586, y: 236, t: "margin", to: [452, 222] },
    { x: 556, y: 344, t: "shadowing", to: [352, 330] },
  ];
  return (
    <svg viewBox="0 0 800 500" role="img" aria-label="An ultrasound-style illustration with evidence points called out: echo pattern, margin and shadowing.">
      <rect width="800" height="500" fill="#0d1112" />
      <image href={art("scan.webp")} width="800" height="500" preserveAspectRatio="xMidYMid slice" />
      <ellipse className="trace" cx="356" cy="222" rx="106" ry="66" fill="none" stroke="#ffb59e" strokeWidth="3.5" strokeDasharray="12 9" strokeLinecap="round" />
      {notes.map((n, i) => (
        <g key={n.t} className="note" style={{ animationDelay: `${0.5 + i * 0.45}s` }}>
          <path d={`M${n.x} ${n.y} L${n.to[0]} ${n.to[1]}`} stroke="#ffb59e" strokeWidth="2.5" />
          <circle cx={n.to[0]} cy={n.to[1]} r="7" fill="#ffb59e" />
          <rect x={n.x - 4} y={n.y - 26} width="196" height="52" rx="26" fill="#ffb59e" />
          <text x={n.x + 94} y={n.y + 9} textAnchor="middle" className="serif" fontSize="29" fill="#3b140e">{n.t}</text>
        </g>
      ))}
      <text x="776" y="476" textAnchor="end" className="mono" fontSize="16" fill="#aab4b6">illustration, not a patient scan</text>
    </svg>
  );
}

const art_: Record<Project["slide"], () => ReactElement> = { sentinel: Sentinel, grpo: Grpo, lidar: Lidar, federated: Federated, scan: Scan };

export default function Slide({ kind }: { kind: Project["slide"] }) {
  const Art = art_[kind];
  return <Art />;
}
