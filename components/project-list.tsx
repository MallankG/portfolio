"use client";

import { useState } from "react";
import { Stand } from "@/components/exhibit";
import type { Drawing } from "@/lib/drawings";
import { PROJECTS, slug } from "@/lib/projects";
import { SHOTS } from "@/lib/shots";

const FILTERS = ["All", "Building", "Shipped or live"] as const;
const ART: Record<string, Drawing> = { LatencyEngine: "exchange", Wayfare: "route", "Trojan Connect": "campus", TraceLayer: "trace", Zirccle: "wardrobe", "Learning How to Ask": "papers" };

export default function ProjectList() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={f === filter} onClick={() => setFilter(f)}>{f}</button>
        ))}
      </div>
      {PROJECTS.filter((p) => filter === "All" || (filter === "Building") === (p.status === "Building")).map((p) => {
        const shot = p.name in SHOTS ? (p.name as keyof typeof SHOTS) : undefined;
        const art = ART[p.name];
        return (
          <article key={p.name} id={slug(p.name)} className={shot || art ? "entry" : "entry bare"}>
            {(shot || art) && <div className="exhibit" data-floor><Stand art={art} shot={shot} alt={`Drawing for ${p.name}`} /></div>}
            <div className="about" data-floor>
              <div data-card>
                <h2 data-job>{p.name}</h2>
                <p className="meta" data-job>{[p.tag, p.status, p.award, p.ai && "built with AI agents"].filter(Boolean).join(", ")}</p>
                <p className="meta" data-job>{p.stack}</p>
                {(p.link || p.code) && (
                  <p data-job>
                    {p.link && <a href={p.link}>Try it</a>} {p.code && <a href={p.code}>Source</a>}
                  </p>
                )}
              </div>
            </div>
            <div className="story" data-floor>
              <div data-card>
                <p className="lede" data-job>{p.why}</p>
                <ul>{p.did.map((d) => <li key={d} data-job>{d}</li>)}</ul>
              </div>
            </div>
          </article>
        );
      })}
    </>
  );
}
