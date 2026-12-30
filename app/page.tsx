import Image from "next/image";
import Art from "@/components/art";
import Draw from "@/components/draw";
import { ACHIEVEMENTS, EDUCATION, INTERNSHIPS, LEADERSHIP, LINKS, RESEARCH, ROLES, SKILLS } from "@/lib/profile";
import { PROJECTS, type Project } from "@/lib/projects";
import { SHOTS } from "@/lib/shots";

const pick = (name: string) => PROJECTS.find((p) => p.name === name)!;
const SHOWN = (["ScrollXiv", "Relay", "AgentWidget"] as const).map((n) => ({ ...pick(n), shot: SHOTS[n] }));
const LISTED = ["LatencyEngine", "Trojan Connect", "TraceLayer"].map(pick);
const REST = PROJECTS.filter((p) => !LISTED.includes(p) && !SHOWN.some((s) => s.name === p.name));

const Links = ({ p }: { p: Project }) =>
  p.link || p.code ? (
    <p className="links">
      {p.link && <a href={p.link}>Try it</a>}
      {p.code && <a href={p.code}>Source code</a>}
    </p>
  ) : null;

const Detail = ({ p }: { p: Project }) => (
  <>
    <ul className="did">{p.did.map((d) => <li key={d}>{d}</li>)}</ul>
    <p className="meta">{[p.stack, p.ai && "Built with AI agents"].filter(Boolean).join(". ")}</p>
    <Links p={p} />
  </>
);

const Row = ({ p }: { p: Project }) => (
  <details>
    <summary><b>{p.name}</b><span>{p.why}</span><em>{p.award ?? p.status}</em></summary>
    <Detail p={p} />
  </details>
);

const Entry = ({ e }: { e: (typeof ROLES)[number] }) => (
  <details>
    <summary><b>{e.title}</b><span>{e.place}</span><em>{e.when}</em></summary>
    <ul className="did">{e.points.map((x) => <li key={x}>{x}</li>)}</ul>
  </details>
);

const Section = ({ id, title, art, children }: { id: string; title: string; art: "work" | "experience" | "research" | "life"; children: React.ReactNode }) => (
  <section id={id}>
    <div className="side">
      <h2>{title}</h2>
      <Art scene={art} />
    </div>
    <div>{children}</div>
  </section>
);

export default function Page() {
  return (
    <>
      <Draw />
      <header className="bar">
        <a href="#top">Mallank Gogri</a>
        <nav aria-label="Jump to">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <div className="hero">
          <h1>I build backends and AI agent systems.</h1>
          <p>I’m Mallank, an M.S. Computer Science student at the University of Southern California.</p>
          <p className="links">
            <a href={LINKS.resume}>Resume</a>
            <a href={LINKS.github}>GitHub</a>
            <a href={LINKS.linkedin}>LinkedIn</a>
          </p>
          <Art scene="hero" />
        </div>

        <Section id="work" title="Work" art="work">
          {SHOWN.map((p) => (
            <article key={p.name}>
              <Image src={p.shot.img} alt={p.shot.alt} sizes="(max-width: 800px) 100vw, 680px" />
              <h3>{p.name}</h3>
              <p>{p.why}</p>
              <details className="more">
                <summary>What I did</summary>
                <Detail p={p} />
              </details>
              <Links p={p} />
            </article>
          ))}
          <div className="rows">{LISTED.map((p) => <Row key={p.name} p={p} />)}</div>
          <details className="more all">
            <summary>{REST.length} more projects</summary>
            <div className="rows">{REST.map((p) => <Row key={p.name} p={p} />)}</div>
          </details>
        </Section>

        <Section id="experience" title="Experience" art="experience">
          <div className="rows">{[...ROLES, ...INTERNSHIPS].map((e) => <Entry key={e.title + e.place} e={e} />)}</div>
          <h3 className="sub">Education</h3>
          <div className="rows">{EDUCATION.map((e) => <Entry key={e.title} e={e} />)}</div>
        </Section>

        <Section id="research" title="Research" art="research">
          <ul className="plain">{RESEARCH.map((r) => <li key={r.title}>{r.link ? <a href={r.link}>{r.title}</a> : r.title}<span>{r.note}</span></li>)}</ul>
          <h3 className="sub">Leadership</h3>
          <ul className="plain">{LEADERSHIP.map((a) => <li key={a}>{a}</li>)}</ul>
          <details className="more"><summary>Hackathons and certificates</summary><ul className="did">{ACHIEVEMENTS.map((a) => <li key={a}>{a}</li>)}</ul></details>
          <details className="more"><summary>Skills</summary><ul className="did">{Object.entries(SKILLS).map(([k, v]) => <li key={k}>{k}: {v}</li>)}</ul></details>
        </Section>

        <Section id="about" title="Off the clock" art="life">
          <p className="large">Hiking, sports and music.</p>
        </Section>

        <footer id="contact">
          <h2>Say hello.</h2>
          <p>Want to talk about something you are building, or a role?</p>
          <a className="mail" href={`mailto:${LINKS.email}`}>{LINKS.email}</a>
        </footer>
      </main>
    </>
  );
}
