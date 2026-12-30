"use client";
import { useEffect, useRef, useState } from "react";
import { AGENTS, startBuild } from "@/lib/build";

export default function Build() {
  const layer = useRef<HTMLDivElement>(null);
  const [skipped, setSkipped] = useState(false);
  useEffect(() => {
    if (skipped || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined, gone = false;
    document.fonts.ready.then(() => { if (!gone) stop = startBuild(layer.current!); });
    return () => { gone = true; stop?.(); };
  }, [skipped]);
  return (
    <>
      <div className="agents" ref={layer} aria-hidden="true">
        {AGENTS.map((a) => <div key={a.name} data-frame className="frame" style={{ color: a.colour }}><i /><i /><i /><i /></div>)}
        {AGENTS.map((a) => (
          <div key={a.name} data-agent className="agent">
            <svg width="22" height="24" viewBox="0 0 22 24"><path d="M2 2l17 9-7.5 1.8L8 20z" fill={a.colour} stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
            <span style={{ background: a.colour }}>{a.name}</span>
          </div>
        ))}
      </div>
      <button type="button" className="skip" aria-pressed={skipped} onClick={() => setSkipped(!skipped)}>{skipped ? "Watch agents build" : "Skip the build"}</button>
    </>
  );
}
