import Image from "next/image";
import Link from "next/link";
import { SHOTS } from "@/lib/shots";

export const Bullets = ({ items }: { items: string[] }) => <ul className="did">{items.map((x) => <li key={x}>{x}</li>)}</ul>;

export const Shot = ({ name, priority }: { name: keyof typeof SHOTS; priority?: boolean }) => (
  <figure className="media"><Image src={SHOTS[name].img} alt={SHOTS[name].alt} sizes="(max-width: 900px) 100vw, 640px" priority={priority} /></figure>
);

export const Bar = () => (
  <header className="bar">
    <Link href="/#about">Mallank Gogri</Link>
    <nav aria-label="Jump to">
      {[["about", "About"], ["education", "Education"], ["experience", "Experience"], ["projects", "Projects"], ["research", "Research"], ["leadership", "Leadership"], ["extras", "Extras"], ["contact", "Contact"]].map(([id, label]) => (
        <Link key={id} href={`/#${id}`}>{label}</Link>
      ))}
    </nav>
  </header>
);
