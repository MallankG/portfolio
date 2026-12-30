import Image from "next/image";
import Build from "@/components/build";
import CopyEmail from "@/components/copy";
import Listening from "@/components/listening";
import { ACHIEVEMENTS, EDUCATION, INTERNSHIPS, LEADERSHIP, LINKS, RESEARCH, ROLES, SKILLS } from "@/lib/profile";
import { PROJECTS, type Project } from "@/lib/projects";
import { SHOTS } from "@/lib/shots";

const pick = (name: string) => PROJECTS.find((p) => p.name === name)!;
// name, the half of the title set in outline, screenshot
const FEATURED: [string, string, keyof typeof SHOTS | undefined][] = [
  ["ScrollXiv", "Xiv", "ScrollXiv"],
  ["LatencyEngine", "Engine", undefined],
  ["Relay", "", "Relay"],
  ["Trojan Connect", "Connect", undefined],
  ["AgentWidget", "Widget", "AgentWidget"],
  ["TraceLayer", "Layer", undefined],
];
const REST = PROJECTS.filter((p) => !FEATURED.some(([n]) => n === p.name));

type Part = { code: string; node: React.ReactNode; kind?: "box" };

/** One line of code per part; the strings in it are tinted. */
const Line = ({ code, indent }: { code: string; indent?: boolean }) => (
  <span className={indent ? "line in" : "line"}>
    <span data-line={indent !== undefined || undefined}>{code.split(/("[^"]*")/).map((s, i) => (s.startsWith('"') ? <em key={i}>{s}</em> : s))}</span>
  </span>
);

/** A section and the code that builds it. The first part is the title, written by the opening tag. */
const Block = ({ id, tag, attr, title, parts }: { id?: string; tag: string; attr: string; title: React.ReactNode; parts: Part[] }) => (
  <section id={id} className="block" data-build>
    <div className="title" data-part="text">{title}</div>
    <div className="cols">
      <pre className="code" aria-hidden="true">
        <span className="line"><span data-line>&lt;{tag} <em>{attr}</em>&gt;</span></span>
        {parts.map((p, i) => <span key={i} className="line in"><span data-line>{p.code.split(/("[^"]*")/).map((s, k) => (s.startsWith('"') ? <em key={k}>{s}</em> : s))}</span></span>)}
        <Line code={`</${tag}>`} />
      </pre>
      <div className="out">
        {parts.map((p, i) => <div key={i} data-part={p.kind ?? "text"}>{p.node}</div>)}
      </div>
    </div>
  </section>
);

const Outline = ({ name, tail }: { name: string; tail: string }) => (
  <h2>{tail ? <>{name.slice(0, -tail.length)}<i>{tail}</i></> : name}</h2>
);

const Bullets = ({ items }: { items: string[] }) => <ul className="did">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

const projectParts = (p: Project, shot?: keyof typeof SHOTS): Part[] => {
  const summary = { code: "<Summary />", node: <p className="lead">{p.why}</p> };
  const links = {
    code: p.link || p.code ? "<Links />" : "<Status />",
    node: (
      <p className="links">
        {p.link && <a className="solid" href={p.link}>Try it</a>}
        {p.code && <a href={p.code}>Source code</a>}
        <span>{[p.award ?? p.status, p.ai && "built with AI agents"].filter(Boolean).join(", ")}</span>
      </p>
    ),
  };
  if (!shot) return [summary, { code: "<Results />", node: <><Bullets items={p.did} /><p className="stack">{p.stack}</p></>, kind: "box" }, links];
  return [
    summary,
    { code: `<Screens src="${shot.toLowerCase()}.webp" />`, node: <Image className="shot" src={SHOTS[shot].img} alt={SHOTS[shot].alt} sizes="(max-width: 900px) 100vw, 860px" />, kind: "box" },
    links,
    { code: "<Details />", node: <details><summary>What I did</summary><Bullets items={p.did} /><p className="stack">{p.stack}</p></details> },
  ];
};

const Entry = ({ title, place, when, points }: { title: string; place: string; when: string; points: string[] }) => (
  <div className="entry">
    <h3>{title}</h3>
    <p className="when">{place}, {when}</p>
    <Bullets items={points} />
  </div>
);

export default function Page() {
  return (
    <>
      <header className="bar">
        <a href="#top">Mallank Gogri</a>
        <nav aria-label="Jump to">
          <a href="#work">Work</a>
          <a href="#experience">Experience</a>
          <a href="#off-hours">Off hours</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="top">
        <Block
          tag="Hero" attr='name="Mallank Gogri"'
          title={<h1>Mallank <i>Gogri</i></h1>}
          parts={[
            { code: "<Headline />", node: <p className="headline">I build backends and AI agent systems.</p> },
            { code: "<About />", node: <p className="lead">M.S. Computer Science student at the University of Southern California. The agents on this page write it as you scroll.</p> },
            { code: "<Links />", node: <p className="links"><a className="solid" href="#work">See the work</a><a href={LINKS.resume}>Resume</a><a href={LINKS.github}>GitHub</a><a href={LINKS.linkedin}>LinkedIn</a></p> },
          ]}
        />

        <div id="work">
          {FEATURED.map(([name, tail, shot]) => (
            <Block key={name} tag="Project" attr={`name="${name}"`} title={<Outline name={name} tail={tail} />} parts={projectParts(pick(name), shot)} />
          ))}
          <Block
            tag="Archive" attr={`count="${REST.length}"`} title={<h2>More <i>work</i></h2>}
            parts={[
              { code: "<List />", kind: "box", node: <div className="list">{REST.map((p) => (
                <details key={p.name}>
                  <summary><b>{p.name}</b><span>{p.why}</span></summary>
                  <Bullets items={p.did} />
                  <p className="stack">{p.stack}</p>
                  {(p.link || p.code) && <p className="links">{p.link && <a href={p.link}>Try it</a>}{p.code && <a href={p.code}>Source code</a>}</p>}
                </details>
              ))}</div> },
            ]}
          />
        </div>

        <Block
          id="experience" tag="Experience" attr='type="internships"' title={<h2>Where I <i>worked</i></h2>}
          parts={INTERNSHIPS.map((e) => ({ code: `<Role at="${e.place.split(",")[0]}" />`, kind: "box" as const, node: <Entry {...e} /> }))}
        />
        <Block
          tag="Now" attr='since="2026"' title={<h2>What I do <i>now</i></h2>}
          parts={[
            ...ROLES.map((e) => ({ code: `<Role at="${e.place}" />`, kind: "box" as const, node: <Entry {...e} /> })),
            { code: "<School />", kind: "box" as const, node: <>{EDUCATION.map((e) => <Entry key={e.title} {...e} />)}</> },
          ]}
        />
        <Block
          tag="Research" attr={`papers="${RESEARCH.length}"`} title={<h2>Research and <i>teams</i></h2>}
          parts={[
            { code: "<Papers />", kind: "box", node: <ul className="plain">{RESEARCH.map((r) => <li key={r.title}>{r.link ? <a href={r.link}>{r.title}</a> : r.title}<span>{r.note}</span></li>)}</ul> },
            { code: "<Leadership />", kind: "box", node: <ul className="plain">{LEADERSHIP.map((a) => <li key={a}>{a}</li>)}</ul> },
            { code: "<Wins />", node: <details><summary>Hackathons and certificates</summary><Bullets items={ACHIEVEMENTS} /></details> },
            { code: "<Skills />", node: <details><summary>Skills</summary><Bullets items={Object.entries(SKILLS).map(([k, v]) => `${k}: ${v}`)} /></details> },
          ]}
        />
        <Block
          id="off-hours" tag="OffHours" attr='likes="3"' title={<h2>Off <i>hours</i></h2>}
          parts={[
            { code: "<Likes />", node: <p className="headline">Hiking, sports and music.</p> },
            { code: '<Player source="Spotify" />', kind: "box", node: <Listening /> },
          ]}
        />
        <Block
          id="contact" tag="Contact" attr='open="true"' title={<h2>Say <i>hello</i></h2>}
          parts={[
            { code: "<Invite />", node: <p className="lead">Building something, or hiring? Write to me.</p> },
            { code: "<Email />", node: <a className="mail" href={`mailto:${LINKS.email}`}>{LINKS.email}</a> },
            { code: "<Links />", node: <p className="links"><CopyEmail email={LINKS.email} /><a href={LINKS.linkedin}>LinkedIn</a><a href={LINKS.github}>GitHub</a><a href={LINKS.resume}>Resume</a></p> },
          ]}
        />
      </main>
      <Build />
    </>
  );
}
