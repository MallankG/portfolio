import { existsSync } from "node:fs";
import Link from "next/link";
import { Bar, Bullets, Chips, Entry, Shot } from "@/components/bits";
import Block, { Title, type Part } from "@/components/block";
import Build from "@/components/build";
import CopyEmail from "@/components/copy";
import Listening from "@/components/listening";
import { DEEP, type Deep } from "@/lib/deep";
import { ACHIEVEMENTS, EDUCATION, INTERNSHIPS, LINKS, RESEARCH, RESEARCH_ROLES, SKILLS } from "@/lib/profile";
import { PROJECTS } from "@/lib/projects";

const REST = PROJECTS.filter((p) => !DEEP.some((d) => d.name === p.name));
const PHOTO = "photo.jpg"; // put your picture at public/photo.jpg
const { usc, djsce } = EDUCATION;

const card = (code: string, node: React.ReactNode): Part => ({ code, kind: "box", node });

function School({ s }: { s: { school: string; degree: string; when: string; grade?: string; courses?: string[] } }) {
  return (
    <div className="card school">
      <h3>{s.school}</h3>
      <p className="role">{s.degree}</p>
      <p className="when">{s.when}</p>
      {s.grade && <p className="role"><b>{s.grade}</b></p>}
      {s.courses && <p className="role">Coursework: {s.courses.join(", ")}</p>}
    </div>
  );
}

const Roles = ({ list }: { list: { title: string; org: string; when: string; points: string[] }[] }) => (
  <ul className="card under">
    {list.map((r) => (
      <li key={r.org}>
        <h4>{r.title}, {r.org}</h4>
        <p className="when">{r.when}</p>
        <p>{r.points.join(" ")}</p>
      </li>
    ))}
  </ul>
);

function Project({ d, first }: { d: Deep; first?: boolean }) {
  const p = PROJECTS.find((x) => x.name === d.name)!;
  return (
    <Block
      id={first ? "projects" : undefined} layout="split" file={`projects/${d.slug}`} tag="Project" attr={`name="${d.name}"`}
      title={<Title text={d.name} tail={d.tail} />}
      parts={[
        { code: "<Summary />", node: <p className="lead">{d.line}</p> },
        { code: "<Screens />", kind: "media", node: <Shot name={d.shot} /> },
        { code: "<Why />", node: <p><b>Why.</b> {d.why}</p> },
        card("<Results />", <dl className="results">{d.results.slice(0, 3).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>),
        { code: "<How />", node: <p><b>How.</b> {d.how}</p> },
        card("<Stack />", <Chips items={d.tech.split(", ")} />),
        card("<Links />", (
          <p className="links">
            <Link className="solid" href={`/projects/${d.slug}`}>Read the full story</Link>
            {p.link && <a href={p.link}>Try it</a>}
            {p.code && <a href={p.code}>Source code</a>}
            {p.award && <span>{p.award}</span>}
          </p>
        )),
      ]}
    />
  );
}

export default function Page() {
  const photo = existsSync(`public/${PHOTO}`);
  return (
    <>
      <Bar />
      <main>
        <Block
          id="about" layout="split" file="about" tag="About" attr='name="Mallank Gogri"'
          title={<Title text="Mallank Gogri" tail="Gogri" top />}
          parts={[
            { code: "<Headline />", node: <p className="headline">I build backends and AI agent systems.</p> },
            { code: `<Photo src="${PHOTO}" />`, kind: "media", node: (
              <figure className="media photo">
                {/* eslint-disable-next-line @next/next/no-img-element -- optional file, not there until added */}
                {photo ? <img src={`/${PHOTO}`} alt="Mallank Gogri" /> : <figcaption>Your photo goes here</figcaption>}
              </figure>
            ) },
            { code: "<Story />", node: <p className="lead">I am doing my M.S. in Computer Science at the University of Southern California, after a B.Tech in Information Technology from DJ Sanghvi College of Engineering in Mumbai.</p> },
            card("<Now />", <dl className="results"><div><dt>Researching</dt><dd>AI transparency at USC&apos;s AI Trust Lab</dd></div><div><dt>Away from the keyboard</dt><dd>Hiking, sports and music</dd></div></dl>),
            { code: "<Work />", node: <p>I have interned on market data pipelines and on health signals from earbuds. I now like the hard middle of a system: queues, memory, permissions and measurement, mostly in C++ and Python.</p> },
            card("<Links />", <p className="links"><a className="solid" href={LINKS.resume}>Resume</a><a href={LINKS.github}>GitHub</a><a href={LINKS.linkedin}>LinkedIn</a><a href="#contact">Contact</a></p>),
          ]}
        />

        <Block
          id="education" layout="edu" file="education" tag="Education" attr='schools="2"'
          title={<Title text="Education" />}
          parts={[
            card('<School name="USC" />', <School s={usc} />),
            card('<Role at="USC ITS" />', <Roles list={usc.roles} />),
            card('<School name="DJSCE" />', <School s={djsce} />),
            card("<Leadership />", <Roles list={djsce.roles} />),
          ]}
        />

        <Block
          id="experience" file="experience" layout="two" tag="Experience" attr='type="internships"'
          title={<Title text="Experience" />}
          parts={INTERNSHIPS.map((e) => card(`<Intern at="${e.org}" />`, <Entry {...e} />))}
        />

        <Block
          id="skills" layout="five" file="skills" tag="Skills" attr={`groups="${SKILLS.length}"`}
          title={<Title text="Skills" />}
          parts={SKILLS.map((g) => card(`<Group name="${g.group.split(" ")[0]}" />`, <div className="card"><h3>{g.group}</h3><ul className="stacked">{g.items.map((x) => <li key={x}>{x}</li>)}</ul></div>))}
        />

        {DEEP.map((d, i) => <Project key={d.slug} d={d} first={i === 0} />)}
        <Block
          layout="four" file="projects/more" tag="Archive" attr={`count="${REST.length}"`}
          title={<Title text="More work" tail="work" />}
          parts={REST.map((p, i) => card(`<Item n="${i + 1}" />`, (
            <div className="card small">
              <h3>{p.name}</h3>
              <p>{p.why}</p>
              <p className="when">{p.did[0]}</p>
              <p className="links">{p.link && <a href={p.link}>Try it</a>}{p.code && <a href={p.code}>Source code</a>}</p>
            </div>
          )))}
        />

        <Block
          id="research" layout="two" file="research" tag="Research" attr='at="USC"'
          title={<Title text="Research" />}
          parts={RESEARCH_ROLES.map((r) => card(`<Lab name="${r.title.includes("Trust") ? "AI Trust" : "CEE"}" />`, <Entry {...r} />))}
        />
        <Block
          layout="two" file="research/papers" tag="Papers" attr={`count="${RESEARCH.length}"`}
          title={<Title text="Papers" />}
          parts={RESEARCH.map((r, i) => card(`<Paper n="${i + 1}" />`, <div className="card"><h3 className="paper">{r.link ? <a href={r.link}>{r.title}</a> : r.title}</h3><p>{r.about}</p><p className="when">{r.note}</p></div>))}
        />

        <Block
          id="extras" layout="two" file="extracurricular" tag="Extracurricular" attr={`wins="${ACHIEVEMENTS.length}"`}
          title={<Title text="Beyond class" tail="class" />}
          parts={[
            card("<Hackathons />", <div className="card"><h3>Hackathons</h3><Bullets items={ACHIEVEMENTS.slice(0, 6)} /></div>),
            card("<Learning />", <div className="card"><h3>Certificates and community</h3><Bullets items={ACHIEVEMENTS.slice(6)} /></div>),
          ]}
        />
        <Block
          layout="two" file="off-hours" tag="OffHours" attr='likes="3"'
          title={<Title text="Off hours" tail="hours" />}
          parts={[
            { code: "<Likes />", node: <p className="headline">Hiking, sports and music.</p> },
            card('<Player source="Spotify" />', <Listening />),
          ]}
        />
        <Block
          id="contact" file="contact" tag="Contact" attr='open="true"'
          title={<Title text="Say hello" tail="hello" />}
          parts={[
            { code: "<Invite />", node: <p className="headline">Building something, or hiring? Write to me.</p> },
            card("<Email />", <a className="mail" href={`mailto:${LINKS.email}`}>{LINKS.email}</a>),
            card("<Links />", <p className="links"><CopyEmail email={LINKS.email} /><a href={LINKS.linkedin}>LinkedIn</a><a href={LINKS.github}>GitHub</a><a href={LINKS.resume}>Resume</a></p>),
          ]}
        />
      </main>
      <Build />
    </>
  );
}
