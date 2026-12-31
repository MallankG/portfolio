"use client";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Chips, Shot } from "@/components/bits";
import { Title } from "@/components/block";
import Sketch, { SKETCHES } from "@/components/sketch";
import { DEEP } from "@/lib/deep";
import { PROJECTS, type Project } from "@/lib/projects";
import { SHOTS } from "@/lib/shots";

// the deep ones first, then the rest
const ALL = [...DEEP.map((d) => PROJECTS.find((p) => p.name === d.name)!), ...PROJECTS.filter((p) => !DEEP.some((d) => d.name === p.name))];
const shot = (p: Project) => (p.name in SHOTS ? (p.name as keyof typeof SHOTS) : null);

const WHOLE: string[] = ["Upscore", "Learning How to Ask", "Wayfare"]; // text and charts, never cropped

/** A project's own screen, shown over the page. */
function Peek({ p }: { p: Project }) {
  const d = DEEP.find((x) => x.name === p.name);
  const picture = shot(p);
  return (
    <div className="peek">
      <Title text={p.name} tail={d?.tail} />
      <div className="peek-cols">
        <div>
          <p className="lead">{d?.line ?? p.why}</p>
          {d ? <><p><b>Why.</b> {d.why}</p><p><b>How.</b> {d.how}</p></> : <ul className="did">{p.did.map((x) => <li key={x}>{x}</li>)}</ul>}
          <Chips items={(d?.tech ?? p.stack).split(", ")} />
        </div>
        <div>
          {picture && <Shot name={picture} />}
          {!picture && p.name in SKETCHES && <div className="art"><Sketch name={p.name} /></div>}
          {d && <dl className="results">{d.results.slice(0, 3).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
        </div>
      </div>
      <p className="links">
        {d && <Link className="solid" href={`/projects/${d.slug}`}>Read the full story</Link>}
        {p.link && <a href={p.link}>Try it</a>}
        {p.code && <a href={p.code}>Source code</a>}
        {p.award && <span>{p.award}</span>}
      </p>
    </div>
  );
}

export default function Carousel() {
  const rail = useRef<HTMLUListElement>(null);
  const box = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState<Project | null>(null);
  const show = (p: Project) => { setOpen(p); box.current!.showModal(); box.current!.scrollTop = 0; };
  const move = (way: number) => rail.current!.scrollBy({ left: way * (rail.current!.clientWidth + 18), behavior: "smooth" });
  return (
    <div className="carousel">
      <ul ref={rail}>
        {ALL.map((p) => {
          const picture = shot(p);
          return (
            <li key={p.name}>
              <button type="button" className="tile" onClick={() => show(p)} aria-haspopup="dialog">
                <span className="art">
                  {picture ? <Image src={SHOTS[picture].img} alt="" sizes="360px" data-whole={WHOLE.includes(picture) || undefined} /> : <Sketch name={p.name} />}
                </span>
                <strong>{p.name}</strong>
                <span className="about">{DEEP.find((d) => d.name === p.name)?.line ?? p.why}</span>
                <span className="tags">{p.stack.split(", ").slice(0, 3).join(" · ")}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="arrows">
        <button type="button" className="ghost" onClick={() => move(-1)}>Previous</button>
        <button type="button" className="ghost" onClick={() => move(1)}>Next</button>
        <span>Open a card to see the project.</span>
      </p>
      <dialog ref={box} onClose={() => setOpen(null)} onClick={(e) => { if (e.target === box.current) box.current.close(); }} aria-label={open?.name}>
        {open && (
          <>
            <button type="button" className="ghost close" onClick={() => box.current!.close()}>Close</button>
            <Peek key={open.name} p={open} />
          </>
        )}
      </dialog>
    </div>
  );
}
