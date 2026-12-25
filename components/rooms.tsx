"use client";

import { useState } from "react";
import { pet } from "@/lib/crew";
import { PROJECTS } from "@/lib/projects";

const FILTERS = ["All", "Building", "Shipped or live"] as const;

export default function Rooms() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      <div className="rooms">
        {PROJECTS.filter((p) => filter === "All" || (filter === "Building") === (p.status === "Building")).map((p) => (
          <article key={p.name} className="room" data-flow>
            <header data-part>
              <svg viewBox="-45 -95 90 100" aria-hidden="true" dangerouslySetInnerHTML={{ __html: pet(p.lead) }} />
              <div>
                <h3>{p.name}</h3>
                <p className="mono">{[p.tag, p.status, p.award, p.ai && "built with AI agents"].filter(Boolean).join(" · ")}</p>
              </div>
            </header>
            <p data-part>{p.why}</p>
            <ul>{p.did.map((d) => <li key={d} data-part>{d}</li>)}</ul>
            <p className="mono" data-part>{p.stack}</p>
            {(p.link || p.code) && (
              <p className="links" data-part>
                {p.link && <a href={p.link}>Try it</a>}
                {p.code && <a href={p.code}>Code</a>}
              </p>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
