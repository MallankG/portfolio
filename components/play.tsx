"use client";
import { useEffect, useState } from "react";
import { pet } from "@/lib/crew";
import type { Pet } from "@/lib/projects";

const SAYS: Record<Pet, [name: string, line: string, href: string]> = {
  owl: ["owl", "I drew the plans. Start with the work?", "#work"],
  beaver: ["beaver", "Internships are over here.", "#experience"],
  pecker: ["woodpecker", "I peck at research papers.", "#research"],
  jelly: ["jellyfish", "Come hear what’s playing.", "#music"],
};

/** A pet that hops and says something when poked. */
export function Buddy({ who, className = "" }: { who: Pet; className?: string }) {
  const [on, setOn] = useState(false);
  const [name, line, href] = SAYS[who];
  return (
    <span className={`buddy ${className}`} data-on={on || undefined} onMouseLeave={() => setOn(false)}>
      <button type="button" aria-label={`Poke the ${name}`} aria-expanded={on} onClick={() => setOn(!on)}>
        <svg viewBox="-48 -96 100 102" dangerouslySetInnerHTML={{ __html: pet(who) }} />
      </button>
      {on && <a className="bubble" href={href} onClick={() => setOn(false)}>{line}</a>}
    </span>
  );
}

export function CopyEmail({ email }: { email: string }) {
  const [done, setDone] = useState(0);
  const copy = () => navigator.clipboard.writeText(email).then(() => setDone((n) => n + 1), () => window.location.assign(`mailto:${email}`));
  return (
    <span className="copy">
      <button type="button" onClick={copy}>{done ? "Copied!" : "Copy email"}</button>
      {done > 0 && (
        <span key={done} className="confetti" aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ "--a": `${i * 15}deg`, "--d": `${60 + (i % 4) * 26}px` } as React.CSSProperties} />)}
        </span>
      )}
    </span>
  );
}

/** Reveal on scroll, the current section in the nav, and how far down you are. The page is complete without it. */
export function Motion() {
  useEffect(() => {
    const root = document.documentElement;
    const scroll = () => root.style.setProperty("--read", String(window.scrollY / Math.max(1, root.scrollHeight - window.innerHeight)));
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    const links = [...document.querySelectorAll<HTMLAnchorElement>(".bar nav a")];
    const here = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.toggleAttribute("data-here", a.hash === `#${e.target.id}`));
    }), { rootMargin: "-45% 0px -54% 0px" });
    document.querySelectorAll("main > [id]").forEach((s) => here.observe(s));
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.replace("wait", "in");
      seen.unobserve(e.target);
    }), { threshold: 0.12 });
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.querySelectorAll("[data-pop]").forEach((el) => {
        if (el.getBoundingClientRect().top > window.innerHeight) { el.classList.add("wait"); seen.observe(el); }
      });
    }
    return () => { window.removeEventListener("scroll", scroll); here.disconnect(); seen.disconnect(); };
  }, []);
  return null;
}
