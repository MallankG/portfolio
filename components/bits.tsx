import Image from "next/image";
import Link from "next/link";
import Theme from "@/components/theme";
import { SHOTS } from "@/lib/shots";

export const Bullets = ({ items }: { items: string[] }) => <ul className="did">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

export const Chips = ({ items }: { items: string[] }) => <ul className="chips">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

export const Entry = ({ title, org, when, points, stack }: { title: string; org: string; when: string; points: string[]; stack?: string[] }) => (
  <div className="card">
    <h3>{org}</h3>
    <p className="role">{title}</p>
    <p className="when">{when}</p>
    {points.length > 0 && <Bullets items={points} />}
    {stack && <Chips items={stack} />}
  </div>
);

export const Shot = ({ name, priority }: { name: keyof typeof SHOTS; priority?: boolean }) => (
  <figure className="media"><Image src={SHOTS[name].img} alt={SHOTS[name].alt} sizes="(max-width: 900px) 100vw, 560px" priority={priority} /></figure>
);

const NAV = [["about", "About"], ["education", "Education"], ["experience", "Experience"], ["skills", "Skills"], ["projects", "Projects"], ["research", "Research"], ["extras", "Extras"], ["contact", "Contact"]];

export const Bar = () => (
  <header className="bar">
    <Link className="me" href="/#about">Mallank Gogri</Link>
    <nav aria-label="Jump to">
      {NAV.map(([id, label]) => <Link key={id} href={`/#${id}`}>{label}</Link>)}
    </nav>
    <Theme />
  </header>
);
