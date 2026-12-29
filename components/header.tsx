import Link from "next/link";
import BuildEngine from "@/components/build-engine";

export default function Header() {
  return (
    <header className="bar">
      <Link href="/" className="brand">Mallank Gogri</Link>
      <nav aria-label="Main">
        <Link href="/#story">My story</Link>
        <Link href="/projects">Projects</Link>
        <Link href="/#contact">Contact</Link>
      </nav>
      <BuildEngine />
      <div className="meter" aria-hidden="true" />
    </header>
  );
}
