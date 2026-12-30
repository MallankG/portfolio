import { existsSync } from "node:fs";
import Link from "next/link";
import { Bar, Bullets, Shot } from "@/components/bits";
import Block, { Title, type Part } from "@/components/block";
import Build from "@/components/build";
import CopyEmail from "@/components/copy";
import Listening from "@/components/listening";
import { DEEP, type Deep } from "@/lib/deep";
import { ACHIEVEMENTS, EDUCATION, INTERNSHIPS, LEADERSHIP, LINKS, RESEARCH, ROLES, SKILLS } from "@/lib/profile";
import { PROJECTS } from "@/lib/projects";

const REST = PROJECTS.filter((p) => !DEEP.some((d) => d.name === p.name));
const PHOTO = "photo.jpg"; // put your picture at public/photo.jpg
// short place names, so the code column never cuts a line off
const SHORT: Record<string, string> = { "University of Southern California": "USC", "DJ Sanghvi College of Engineering": "DJSCE", "USC Civil and Environmental Engineering": "USC CEE" };
const short = (place: string) => { const name = place.split(",")[0]; return SHORT[name] ?? name; };

const Entry = ({ title, place, when, points }: { title: string; place: string; when: string; points: string[] }) => (
  <div className="entry">
    <h3>{title}</h3>
    <p className="when">{place}, {when}</p>
    <Bullets items={points} />
  </div>
);

const role = (e: (typeof INTERNSHIPS)[number]): Part => ({ code: `<Role at="${short(e.place)}" />`, kind: "box", node: <Entry {...e} /> });

function Project({ d, first }: { d: Deep; first?: boolean }) {
  const p = PROJECTS.find((x) => x.name === d.name)!;
  return (
    <Block
      id={first ? "projects" : undefined} layout="split" tag="Project" attr={`name="${d.name}"`}
      title={<Title text={d.name} tail={d.tail} />}
      parts={[
        { code: "<Summary />", node: <p className="lead">{d.line}</p> },
        { code: "<Screens />", kind: "media", node: <Shot name={d.shot} /> },
        { code: "<Why />", kind: "box", node: <p><b>Why.</b> {d.why}</p> },
        { code: "<How />", kind: "box", node: <p><b>How.</b> {d.how}</p> },
        { code: "<Stack />", kind: "box", node: <p className="stack"><b>Tech.</b> {d.tech}</p> },
        { code: "<Links />", node: (
          <p className="links">
            <Link className="solid" href={`/projects/${d.slug}`}>Read the full story</Link>
            {p.link && <a href={p.link}>Try it</a>}
            {p.code && <a href={p.code}>Source code</a>}
            {p.award && <span>{p.award}</span>}
          </p>
        ) },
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
          id="about" layout="split" tag="About" attr='name="Mallank Gogri"'
          title={<Title text="Mallank Gogri" tail="Gogri" top />}
          parts={[
            { code: "<Headline />", node: <p className="headline">I build backends and AI agent systems.</p> },
            { code: `<Photo src="${PHOTO}" />`, kind: "media", node: (
              <figure className="media photo">
                {/* eslint-disable-next-line @next/next/no-img-element -- optional file, not there until added */}
                {photo ? <img src={`/${PHOTO}`} alt="Mallank Gogri" /> : <figcaption>Your photo goes here</figcaption>}
              </figure>
            ) },
            { code: "<Story />", node: <p>I am doing my M.S. in Computer Science at the University of Southern California, after a B.Tech in Information Technology from DJ Sanghvi College of Engineering in Mumbai. I have interned on market data pipelines and on health signals from earbuds, and I now like the hard middle of a system: queues, memory, permissions and measurement.</p> },
            { code: "<Off />", node: <p>Away from the keyboard: hiking, sports and music.</p> },
            { code: "<Links />", node: <p className="links"><a className="solid" href={LINKS.resume}>Resume</a><a href={LINKS.github}>GitHub</a><a href={LINKS.linkedin}>LinkedIn</a><a href="#contact">Contact</a></p> },
          ]}
        />
        <Block
          id="education" tag="Education" attr={`count="${EDUCATION.length}"`} title={<Title text="Education" />}
          parts={EDUCATION.map((e) => ({ code: `<Degree at="${short(e.place)}" />`, kind: "box", node: <Entry {...e} /> }))}
        />
        <Block id="experience" tag="Experience" attr='type="internships"' title={<Title text="Experience" />} parts={INTERNSHIPS.map(role)} />
        <Block tag="Experience" attr='type="now"' title={<Title text="Right now" tail="now" />} parts={ROLES.map(role)} />

        {DEEP.map((d, i) => <Project key={d.slug} d={d} first={i === 0} />)}
        <Block
          tag="Archive" attr={`count="${REST.length}"`} title={<Title text="More work" tail="work" />}
          parts={[{ code: "<List />", kind: "box", node: <div className="list">{REST.map((p) => (
            <details key={p.name} name="more">
              <summary><b>{p.name}</b><span>{p.why}</span></summary>
              <Bullets items={p.did} />
              <p className="stack">{p.stack}</p>
              {(p.link || p.code) && <p className="links">{p.link && <a href={p.link}>Try it</a>}{p.code && <a href={p.code}>Source code</a>}</p>}
            </details>
          ))}</div> }]}
        />

        <Block
          id="research" tag="Research" attr={`papers="${RESEARCH.length}"`} title={<Title text="Research" />}
          parts={RESEARCH.map((r, i) => ({ code: `<Paper n="${i + 1}" />`, kind: "box", node: <div className="entry"><h3>{r.link ? <a href={r.link}>{r.title}</a> : r.title}</h3><p className="when">{r.note}</p></div> }))}
        />
        <Block
          id="leadership" tag="Leadership" attr={`teams="${LEADERSHIP.length}"`} title={<Title text="Leadership" />}
          parts={LEADERSHIP.map((l) => {
            const [name, org, years] = l.split(". ")[0].split(", ");
            return { code: `<Lead as="${name}" />`, kind: "box", node: <div className="entry"><h3>{name}</h3><p className="when">{org}, {years}</p><p>{l.split(". ").slice(1).join(". ")}</p></div> };
          })}
        />
        <Block
          id="extras" tag="Extracurricular" attr={`wins="${ACHIEVEMENTS.length}"`} title={<Title text="Beyond class" tail="class" />}
          parts={[
            { code: "<Hackathons />", kind: "box", node: <Bullets items={ACHIEVEMENTS.slice(0, 6)} /> },
            { code: "<More />", node: <details><summary>Certificates and community</summary><Bullets items={ACHIEVEMENTS.slice(6)} /></details> },
            { code: "<Skills />", node: <details><summary>Skills</summary><Bullets items={Object.entries(SKILLS).map(([k, v]) => `${k}: ${v}`)} /></details> },
          ]}
        />
        <Block
          tag="OffHours" attr='likes="3"' title={<Title text="Off hours" tail="hours" />}
          parts={[
            { code: "<Likes />", node: <p className="headline">Hiking, sports and music.</p> },
            { code: '<Player source="Spotify" />', kind: "box", node: <Listening /> },
          ]}
        />
        <Block
          id="contact" tag="Contact" attr='open="true"' title={<Title text="Say hello" tail="hello" />}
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
