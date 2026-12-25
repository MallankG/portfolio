import BuildEngine from "@/components/build-engine";
import Rooms from "@/components/rooms";
import { ACHIEVEMENTS, EXPERIENCE, LEADERSHIP, RESEARCH, SKILLS } from "@/lib/profile";
import { SCENES, sceneSvg } from "@/lib/scenes";

export default function Page() {
  const floors = SCENES.slice(0, -1), roof = SCENES[SCENES.length - 1];
  const floor = (s: (typeof SCENES)[number], i: number) => (
    <section key={s.id} id={s.id} className="scene">
      <div className="stage">
        <svg viewBox="0 0 800 430" role="img" aria-label={s.alt} dangerouslySetInnerHTML={{ __html: sceneSvg(s) }} />
        <div className="card">
          {i === 0 ? <><h1>Mallank Gogri</h1><h2>{s.title}</h2></> : <h2>{s.title}</h2>}
          <p>{s.text}</p>
          <ul className="chips">{s.chips.map((c) => <li key={c} className="chip">{c}</li>)}</ul>
          {s.links && <p className="links">{s.links.map(([label, href]) => <a key={label} href={href}>{label}</a>)}</p>}
        </div>
        <p className="log mono" aria-hidden="true">&gt; {s.log[4]}</p>
      </div>
    </section>
  );

  return (
    <>
      <header className="bar">
        <a href="#home" className="brand">Mallank Gogri</a>
        <nav aria-label="Jump to">
          <a href="#projects">Projects</a>
          <a href="#ledger">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
        <BuildEngine />
        <div className="meter" aria-hidden="true" />
      </header>
      <main>
        {floors.map(floor)}

        <section id="projects" className="plain">
          <h2>Every room in the building</h2>
          <p>Everything from the last six months, including what is still being built.</p>
          <Rooms />
        </section>

        <section id="ledger" className="plain">
          <h2>Experience</h2>
          {EXPERIENCE.map((e) => (
            <article key={e.title} className="room">
              <h3>{e.title}</h3>
              <p className="mono">{e.place} · {e.when}</p>
              <ul>{e.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </article>
          ))}

          <h2>Research</h2>
          <ul>{RESEARCH.map((r) => <li key={r.title}><strong>{r.link ? <a href={r.link}>{r.title}</a> : r.title}</strong><br />{r.note}</li>)}</ul>

          <h2>Toolbox</h2>
          <dl>{Object.entries(SKILLS).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

          <h2>Plaques on the wall</h2>
          <ul>{ACHIEVEMENTS.map((a) => <li key={a}>{a}</li>)}</ul>

          <h2>Running the crew</h2>
          <ul>{LEADERSHIP.map((l) => <li key={l}>{l}</li>)}</ul>
        </section>

        {floor(roof, floors.length)}
      </main>
    </>
  );
}
