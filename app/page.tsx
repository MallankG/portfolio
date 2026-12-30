import Image from "next/image";
import Listening from "@/components/listening";
import { Buddy, CopyEmail, Motion } from "@/components/play";
import { ACHIEVEMENTS, EDUCATION, INTERNSHIPS, LEADERSHIP, LINKS, RESEARCH, ROLES, SKILLS } from "@/lib/profile";
import { PROJECTS, type Project } from "@/lib/projects";
import { SHOTS } from "@/lib/shots";

const pick = (name: string) => PROJECTS.find((p) => p.name === name)!;
const SHOWN = (["ScrollXiv", "Relay", "AgentWidget"] as const).map((n) => ({ ...pick(n), shot: SHOTS[n] }));
const MORE = ["LatencyEngine", "Trojan Connect", "TraceLayer"].map(pick);
const REST = PROJECTS.filter((p) => !MORE.includes(p) && !SHOWN.some((s) => s.name === p.name));
const HEADLINE = ["I", "build", "backends", "and", "AI", "agents."];

const Detail = ({ p }: { p: Project }) => (
  <>
    <ul className="did">{p.did.map((d) => <li key={d}>{d}</li>)}</ul>
    <p className="meta">{[p.stack, p.ai && "Built with AI agents"].filter(Boolean).join(". ")}</p>
  </>
);

const Links = ({ p }: { p: Project }) =>
  p.link || p.code ? (
    <p className="links">
      {p.link && <a className="btn" href={p.link}>Try it</a>}
      {p.code && <a href={p.code}>Source code</a>}
    </p>
  ) : null;

const Row = ({ p }: { p: Project }) => (
  <details className="row" data-pop>
    <summary><b>{p.name}</b><em>{p.award ?? p.status}</em><span>{p.why}</span></summary>
    <Detail p={p} />
    <Links p={p} />
  </details>
);

export default function Page() {
  return (
    <>
      <Motion />
      <header className="bar">
        <a href="#top" className="brand">Mallank</a>
        <nav aria-label="Jump to">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#music">Music</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section id="top" className="band hero">
          <div className="wrap">
            <h1>{HEADLINE.map((w, i) => <span key={i} style={{ animationDelay: `${i * 90}ms` }}>{w} </span>)}</h1>
            <p className="lead">Hi, I’m Mallank Gogri, an M.S. Computer Science student at the University of Southern California.</p>
            <p className="links">
              <a className="btn" href="#work">See the work</a>
              <a href={LINKS.resume}>Resume</a>
              <a href={LINKS.github}>GitHub</a>
              <a href={LINKS.linkedin}>LinkedIn</a>
            </p>
            <div className="crew">
              {(["owl", "beaver", "pecker", "jelly"] as const).map((k) => <Buddy key={k} who={k} />)}
              <p>Poke one.</p>
            </div>
          </div>
        </section>

        <section id="work" className="band work">
          <div className="wrap">
            <h2>Things I built</h2>
            {SHOWN.map((p) => (
              <article key={p.name} className="feature" data-pop>
                <div className="shot"><Image src={p.shot.img} alt={p.shot.alt} sizes="(max-width: 860px) 100vw, 560px" /></div>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.why}</p>
                  <details className="more"><summary>What I did</summary><Detail p={p} /></details>
                  <Links p={p} />
                </div>
              </article>
            ))}
            {MORE.map((p) => <Row key={p.name} p={p} />)}
            <details className="more all"><summary>{REST.length} more projects</summary>{REST.map((p) => <Row key={p.name} p={p} />)}</details>
          </div>
        </section>

        <section id="experience" className="band experience">
          <div className="wrap">
            <h2>Where I’ve worked <Buddy who="beaver" className="peek" /></h2>
            <div className="pair">
              {INTERNSHIPS.map((e) => (
                <article key={e.place} className="card" data-pop>
                  <h3>{e.place}</h3>
                  <p className="meta">{e.title}, {e.when}</p>
                  <ul className="did">{e.points.map((x) => <li key={x}>{x}</li>)}</ul>
                </article>
              ))}
            </div>
            <h3 className="sub">What I do now</h3>
            {ROLES.map((e) => (
              <details key={e.title} className="row" data-pop>
                <summary><b>{e.title}</b><em>{e.when}</em><span>{e.place}</span></summary>
                <ul className="did">{e.points.map((x) => <li key={x}>{x}</li>)}</ul>
              </details>
            ))}
            <h3 className="sub">School</h3>
            {EDUCATION.map((e) => (
              <details key={e.title} className="row" data-pop>
                <summary><b>{e.title}</b><em>{e.when}</em><span>{e.place}</span></summary>
                <ul className="did">{e.points.map((x) => <li key={x}>{x}</li>)}</ul>
              </details>
            ))}
          </div>
        </section>

        <section id="research" className="band research">
          <div className="wrap">
            <h2>Research and teams <Buddy who="pecker" className="peek" /></h2>
            <div className="pair">
              <ul className="plain" data-pop>{RESEARCH.map((r) => <li key={r.title}>{r.link ? <a href={r.link}>{r.title}</a> : r.title}<span>{r.note}</span></li>)}</ul>
              <ul className="plain" data-pop>{LEADERSHIP.map((a) => <li key={a}>{a}</li>)}</ul>
            </div>
            <details className="more"><summary>Hackathons and certificates</summary><ul className="did">{ACHIEVEMENTS.map((a) => <li key={a}>{a}</li>)}</ul></details>
            <details className="more"><summary>Skills</summary><ul className="did">{Object.entries(SKILLS).map(([k, v]) => <li key={k}>{k}: {v}</li>)}</ul></details>
          </div>
        </section>

        <section id="music" className="band music">
          <div className="wrap">
            <h2>Off the clock <Buddy who="jelly" className="peek" /></h2>
            <p className="stickers" data-pop>{["Hiking", "Sports", "Music"].map((h) => <span key={h}>{h}</span>)}</p>
            <Listening />
          </div>
        </section>

        <section id="contact" className="band contact">
          <div className="wrap">
            <h2>Say hello <Buddy who="owl" className="peek" /></h2>
            <p>Building something, or hiring? Write to me.</p>
            <a className="mail" href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
            <p className="links"><CopyEmail email={LINKS.email} /><a href={LINKS.linkedin}>LinkedIn</a><a href={LINKS.github}>GitHub</a><a href={LINKS.resume}>Resume</a></p>
          </div>
        </section>
      </main>
    </>
  );
}
