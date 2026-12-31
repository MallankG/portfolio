"use client";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AGENTS } from "@/lib/agents";
import { startBuild } from "@/lib/build";
import { fit } from "@/lib/fit";

const useStart = typeof window === "undefined" ? useEffect : useLayoutEffect;
let skip = false; // remembered while moving between pages

export default function Build() {
  const layer = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const [skipped, setSkipped] = useState(() => skip);
  useStart(() => fit(), [path]);
  useStart(() => {
    if (skipped || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      delete document.documentElement.dataset.live;
      return;
    }
    let stop: (() => void) | undefined, gone = false;
    const go = () => { if (!gone) stop = startBuild(layer.current!); };
    if (document.fonts.status === "loaded") go();
    else document.fonts.ready.then(go);
    return () => { gone = true; stop?.(); };
  }, [skipped, path]);
  return (
    <>
      <div className="agents" ref={layer} aria-hidden="true">
        {AGENTS.map((a) => <div key={a.name} data-slot className="slot" style={{ color: a.colour }} />)}
        {AGENTS.map((a) => <div key={a.name} data-caret className="caret" style={{ background: a.colour }} />)}
        {AGENTS.map((a) => (
          <div key={a.name} data-agent data-move={a.move} className="agent" style={{ color: a.colour }}>
            <u />
            <svg width="28" height="30" viewBox="0 0 24 26"><path d={a.pointer} fill="currentColor" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
            <span style={{ background: a.colour }}>
              <svg width="12" height="12" viewBox="0 0 12 12"><path d={a.mark} fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {a.name}<em />
            </span>
          </div>
        ))}
      </div>
      <button type="button" className="skip" suppressHydrationWarning onClick={() => { skip = !skipped; setSkipped(skip); }}>{skipped ? "Watch agents build" : "Skip the build"}</button>
    </>
  );
}
