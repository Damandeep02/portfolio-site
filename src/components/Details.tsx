import { useState } from "react";
import { art, education, experience, honors, impact, interests, projects, research, skills, type ExperienceItem } from "../data/profile";

function Role({ item, open }: { item: ExperienceItem; open: boolean }) {
  return (
    <details className="role" open={open}>
      <summary>
        <span className="who">{item.org}</span>
        <span className="what">{item.role}</span>
        <span className="when">{item.period}</span>
      </summary>
      <ul>
        {item.points.map((pt) => (
          <li key={pt.slice(0, 28)}>{pt}</li>
        ))}
      </ul>
    </details>
  );
}

export default function Details() {
  const [all, setAll] = useState(0);
  return (
    <section id="details" className="details">
      <header>
        <div className="title">
          <h2>the longer version</h2>
          <button type="button" className="pill" onClick={() => setAll((n) => n + 1)}>
            {all % 2 ? "close everything" : "open everything"}
          </button>
        </div>
        <img src={art("palm.webp")} alt="Damandeep's memoji holding out a hand" loading="lazy" />
      </header>

      <div className="group">
        <h3>work</h3>
        <div>{experience.map((e, i) => <Role key={`${e.org}${all}`} item={e} open={all ? all % 2 === 1 : i === 0} />)}</div>
      </div>
      <div className="group">
        <h3>projects</h3>
        <div>
          {projects.map((p) => (
            <details className="role" key={`${p.name}${all}`} open={all % 2 === 1}>
              <summary>
                <span className="who">{p.name}</span>
                <span className="what">{p.tags.join(", ")}</span>
                <span className="when">{p.status ?? ""}</span>
              </summary>
              <ul>
                <li>{p.description}</li>
              </ul>
              {p.url && <a className="go" href={p.url} target="_blank" rel="noreferrer">see the code</a>}
            </details>
          ))}
        </div>
      </div>
      <div className="group">
        <h3><img src={art("think.webp")} alt="" loading="lazy" />research</h3>
        <div>{research.map((e, i) => <Role key={`${e.org}${all}`} item={e} open={all ? all % 2 === 1 : i === 0} />)}</div>
      </div>

      <div className="numbers">
        {impact.map((row) => (
          <div key={row.label}>
            <b>{row.value}</b>
            <p>{row.label}</p>
            <small>{row.detail}</small>
          </div>
        ))}
        {honors.slice(0, 1).map((h) => (
          <div key={h.title}>
            <b>2nd place</b>
            <p>MediBuddy AI/ML Hackathon</p>
            <small>{h.detail}</small>
          </div>
        ))}
      </div>

      <div className="group">
        <h3>school</h3>
        <div>
          {education.map((ed) => (
            <div className="role flat" key={ed.school}>
              <div className="row">
                <span className="who">{ed.school}</span>
                <span className="what">{ed.degree}</span>
                <span className="when">{ed.period}</span>
              </div>
              <p>{ed.detail}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="group">
        <h3>toolbox</h3>
        <dl>
          {Object.entries(skills).map(([group, items]) => (
            <div key={group}>
              <dt>{group}</dt>
              <dd>{items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="group">
        <h3>off the clock</h3>
        <dl>
          {interests.map((i) => (
            <div key={i.label}>
              <dt>{i.label}</dt>
              <dd>{i.blurb}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
