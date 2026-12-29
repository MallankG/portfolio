import Link from "next/link";
import { Stand } from "@/components/exhibit";
import Header from "@/components/header";
import type { Drawing } from "@/lib/drawings";
import { ACHIEVEMENTS, LEADERSHIP, LINKS, RESEARCH, SKILLS } from "@/lib/profile";
import { PROJECTS, slug } from "@/lib/projects";
import { SHOTS } from "@/lib/shots";

type Item = { name: string; line: string; meta: string; art?: Drawing; shot?: keyof typeof SHOTS; href?: string; link?: [string, string] };

/** A project on the home page: one plain line, with the full story one click away. */
const project = (name: string, line: string, extra: Partial<Item> = {}): Item => {
  const p = PROJECTS.find((x) => x.name === name)!;
  const link: Item["link"] = p.link ? ["Try it", p.link] : p.code ? ["Source", p.code] : undefined;
  const meta = [p.award, p.status === "Building" ? "Still building" : p.status, p.ai && "built with AI agents"].filter(Boolean).join(", ");
  return { name, line, meta, link, href: `/projects#${slug(name)}`, shot: name in SHOTS ? (name as Item["shot"]) : undefined, ...extra };
};

const MUMBAI: Item[] = [
  { name: "DJ Sanghvi College of Engineering", art: "college", line: "B.Tech in Information Technology, with Honors in DevOps.", meta: "CGPA 9.05 out of 10. Nov 2022 to May 2026" },
  { name: "Quickyearning", art: "market", line: "Software engineer intern. Built pipelines over NSE and BSE market data at 150 ms P80 latency, up to 3,000 instruments per stream.", meta: "Jul to Sep 2025" },
  { name: "Research", art: "papers", line: "Led a 4-member research team at DJ InIT.ai. First-author benchmark on multilingual LLM evaluation accepted at MAI-2026.", meta: "2025 to 2026" },
];

const USC: Item[] = [
  project("Trojan Connect", "Campus agents negotiate bookings while code enforces the rules. A club request is confirmed in 4.5 s.", { art: "campus" }),
  project("TraceLayer", "Follows money through millions of transfers. I built the graph engine, on a team of 4.", { art: "trace" }),
  project("Zirccle", "An AI wardrobe app. Photos get tagged and a style assistant answers questions.", { art: "wardrobe" }),
];

const NOW: Item[][] = [
  [
    project("ScrollXiv", "Swipe through short animated explainers of new AI papers. Every sentence links to its source."),
    project("memory-aware", "A local model server that reserves memory before a request starts and says why you are waiting."),
  ],
  [
    project("LatencyEngine", "A small exchange and trader in C++20. A match command takes 41 ns on a shared 4-vCPU cloud VM.", { art: "exchange" }),
    project("AgentWidget", "Desktop pets that show what your coding agents are doing and let you approve them."),
    project("Wayfare", "Specialist agents plan a group trip within budget, over web and chat apps.", { art: "route" }),
  ],
  [
    project("Juno", "A phone assistant with long-term memory and voice that drafts, and asks before it acts."),
    project("Relay", "Agents for hospital busywork that cannot approve their own requests. Synthetic data only."),
  ],
];

function Row({ items, className = "" }: { items: Item[]; className?: string }) {
  return (
    <div className={`row ${className}`} style={{ "--n": items.length } as React.CSSProperties}>
      {items.map((item) => (
        <article key={item.name} className="exhibit" data-floor>
          <Stand art={item.art} shot={item.shot} alt={`Drawing for ${item.name}`} />
          <div className="caption" data-card>
            <h3 data-job>{item.href ? <Link href={item.href}>{item.name}</Link> : item.name}</h3>
            <p data-job>{item.line}</p>
            <p className="meta" data-job>{item.meta}{item.link && <>. <a href={item.link[1]}>{item.link[0]}</a></>}</p>
          </div>
        </article>
      ))}
    </div>
  );
}

function Chapter({ id, title, when, children }: { id: string; title: string; when: string; children: React.ReactNode }) {
  return (
    <div id={id} className="chapter" data-floor>
      <div data-card>
        <h2 data-job>{title}</h2>
        <p className="meta" data-job>{when}</p>
      </div>
      <div data-card>
        <p className="lede" data-job>{children}</p>
      </div>
    </div>
  );
}

const MAP: [string, Drawing, string, string][] = [
  ["mumbai", "bridge", "Mumbai", "College, an internship and the first papers"],
  ["usc", "tommy", "Los Angeles", "My master’s at USC and two hackathons"],
  ["now", "bench", "On the bench", "What I am building now"],
];

export default function Page() {
  return (
    <>
      <Header />
      <main>
        <section className="hero">
          <div data-floor>
            <div data-card>
              <h1 data-job>I’m Mallank. I build backends and AI agent systems.</h1>
            </div>
          </div>
          <div className="map">
            <div className="intro" data-floor>
              <div data-card>
                <p data-job>I’m a master’s student in computer science at the University of Southern California. Four small builders put this page together as you scroll.</p>
                <p data-job><a href={LINKS.resume}>Resume</a> <a href={LINKS.github}>GitHub</a> <a href={LINKS.linkedin}>LinkedIn</a></p>
              </div>
            </div>
            {MAP.map(([id, art, title, line]) => (
              <div key={id} className="exhibit" data-floor>
                <Stand art={art} alt={`Drawing for ${title}`} />
                <div className="caption" data-card>
                  <h2 data-job><a href={`#${id}`}>{title}</a></h2>
                  <p data-job>{line}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="story">
          <Chapter id="mumbai" title="Mumbai" when="2022 to 2026">
            I studied information technology, interned on stock market data and started doing research. I also marketed for Google Developer Groups DJSCE, where our team secured INR 1 lakh+ in sponsorships.
          </Chapter>
          <Row items={MUMBAI} />

          <Chapter id="usc" title="Los Angeles" when="August 2026 to May 2028">
            I moved to USC for a master’s in computer science. I have taken Analysis of Algorithms and Database Systems, and I work in LE Tech at USC ITS.
          </Chapter>
          <Row items={USC} />

          <Chapter id="now" title="On the bench" when="The last six months">
            Most of these are still being built. Where AI agents wrote much of the code, it says so.
          </Chapter>
          {NOW.map((items, i) => <Row key={i} items={items} />)}
          <p className="more" data-flow><Link href="/projects">See how each project works</Link></p>
        </section>

        <section className="facts">
          <h2 data-flow>The rest of the blueprint</h2>
          <dl>
            <div data-flow><dt>Research</dt><dd>{RESEARCH.map((r) => <p key={r.title}>{r.link ? <a href={r.link}>{r.title}</a> : r.title}. <span>{r.note}</span></p>)}</dd></div>
            <div data-flow><dt>Toolbox</dt><dd>{Object.entries(SKILLS).map(([k, v]) => <p key={k}>{k}: <span>{v}</span></p>)}</dd></div>
            <div data-flow><dt>Wins and badges</dt><dd>{ACHIEVEMENTS.map((a) => <p key={a}>{a}</p>)}</dd></div>
            <div data-flow><dt>Teams I led</dt><dd>{LEADERSHIP.map((l) => <p key={l}>{l}</p>)}</dd></div>
          </dl>
        </section>

        <section id="contact" className="contact">
          <div className="exhibit" data-floor>
            <Stand art="envelope" alt="Drawing of an envelope" />
          </div>
          <div data-floor>
            <div data-card>
              <h2 data-job>The page is built. Come say hi.</h2>
              <p data-job>Want to talk about something you are building, or a role? Write to me.</p>
              <p className="mail" data-job><a href={`mailto:${LINKS.email}`}>{LINKS.email}</a></p>
              <p data-job><a href={LINKS.linkedin}>LinkedIn</a> <a href={LINKS.github}>GitHub</a> <a href={LINKS.resume}>Resume</a></p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
