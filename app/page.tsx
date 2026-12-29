import World from "@/components/world";
import { ACHIEVEMENTS, EDUCATION, INTERNSHIPS, LEADERSHIP, LINKS, RESEARCH, ROLES, SKILLS } from "@/lib/profile";
import { PROJECTS } from "@/lib/projects";
import { SHOTS } from "@/lib/shots";

// The six with a building of their own, in the order the camera visits them.
const BIG = ["LatencyEngine", "ScrollXiv", "Trojan Connect", "TraceLayer", "AgentWidget", "Relay"].map((n) => PROJECTS.find((p) => p.name === n)!);
const REST = PROJECTS.filter((p) => !BIG.includes(p));
const shots = { scrollxiv: SHOTS.ScrollXiv.img.src, agentwidget: SHOTS.AgentWidget.img.src, relay: SHOTS.Relay.img.src };
const tags = (p: (typeof PROJECTS)[number]) => [p.status, p.award, p.ai && "built with AI agents"].filter(Boolean).join(" · ");

const Links = ({ p }: { p: (typeof PROJECTS)[number] }) =>
  p.link || p.code ? (
    <p className="links">
      {p.link && <a className="go" href={p.link}>Try it</a>}
      {p.code && <a href={p.code}>Source code</a>}
    </p>
  ) : null;

const Entries = ({ items }: { items: typeof ROLES }) =>
  items.map((e) => (
    <div key={e.title + e.place}>
      <h3>{e.title}</h3>
      <p className="tags">{e.place} · {e.when}</p>
      <ul>{e.points.map((x) => <li key={x}>{x}</li>)}</ul>
    </div>
  ));

const Stop = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
  <section id={id} className="stop" data-stop>
    <div className="hold">
      <div className="panel">
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  </section>
);

export default function Page() {
  return (
    <>
      <World shots={shots} />
      <header className="bar">
        <a href="#top" className="brand">Mallank Gogri</a>
        <nav aria-label="Jump to">
          <a href="#experience">Experience</a>
          <a href="#LatencyEngine">Projects</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
        <div className="meter" aria-hidden="true" />
      </header>

      <main>
        <section id="top" className="stop first" data-stop>
          <div className="hold">
            <div className="panel open">
              <h1>I’m Mallank.</h1>
              <p className="big">I build backends and AI agent systems.</p>
              <p>M.S. Computer Science student at the University of Southern California. Four small builders are putting up an island of my work, my roles and what I do for fun. Scroll to watch, or click a building.</p>
              <p className="links">
                <a className="go" href="#school">Tour the island</a>
                <a href={LINKS.resume}>Resume</a>
                <a href={LINKS.github}>GitHub</a>
              </p>
            </div>
          </div>
        </section>

        <Stop id="school" title="School"><Entries items={EDUCATION} /></Stop>
        <Stop id="experience" title="Internships"><Entries items={INTERNSHIPS} /></Stop>
        <Stop id="now" title="What I do now"><Entries items={ROLES} /></Stop>

        {BIG.map((p) => (
          <section key={p.name} id={p.name.replace(" ", "-")} className="stop" data-stop>
            <div className="hold">
              <article className="panel">
                <p className="tags">{tags(p)}</p>
                <h2>{p.name}</h2>
                <p className="why">{p.why}</p>
                <ul>{p.did.map((d) => <li key={d}>{d}</li>)}</ul>
                <p className="stack">{p.stack}</p>
                <Links p={p} />
              </article>
            </div>
          </section>
        ))}

        <section id="more" className="stop" data-stop>
          <div className="hold">
            <div className="panel tall">
              <h2>Also on the dock</h2>
              <p>Nine more. Open any of them.</p>
              {REST.map((p) => (
                <details key={p.name}>
                  <summary><b>{p.name}</b> <span>{p.tag} · {p.status}</span></summary>
                  <p className="why">{p.why}</p>
                  <ul>{p.did.map((d) => <li key={d}>{d}</li>)}</ul>
                  <p className="stack">{p.stack}</p>
                  <Links p={p} />
                </details>
              ))}
            </div>
          </div>
        </section>

        <Stop id="research" title="Research and wins">
          <ul>{RESEARCH.map((r) => <li key={r.title}>{r.link ? <a href={r.link}>{r.title}</a> : r.title}. {r.note}</li>)}</ul>
          <details><summary><b>Wins and badges</b></summary><ul>{ACHIEVEMENTS.map((a) => <li key={a}>{a}</li>)}</ul></details>
          <details><summary><b>Toolbox</b></summary><ul>{Object.entries(SKILLS).map(([k, v]) => <li key={k}>{k}: {v}</li>)}</ul></details>
        </Stop>

        <Stop id="leadership" title="Teams I led">
          <ul>{LEADERSHIP.map((a) => <li key={a}>{a}</li>)}</ul>
        </Stop>

        <Stop id="about" title="Off the clock">
          <p className="why">Away from the keyboard it is hiking, sports and music.</p>
          <p className="hobbies"><span>Hiking</span><span>Sports</span><span>Music</span></p>
        </Stop>

        <section id="contact" className="stop last" data-stop>
          <div className="hold">
            <div className="panel">
              <h2>Island finished. Come say hi.</h2>
              <p>Want to talk about something you are building, or a role? Write to me.</p>
              <p className="mail"><a href={`mailto:${LINKS.email}`}>{LINKS.email}</a></p>
              <p className="links">
                <a className="go" href={`mailto:${LINKS.email}`}>Email me</a>
                <a href={LINKS.linkedin}>LinkedIn</a>
                <a href={LINKS.github}>GitHub</a>
                <a href={LINKS.resume}>Resume</a>
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
