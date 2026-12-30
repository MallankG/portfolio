"use client";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AGENTS, startBuild } from "@/lib/build";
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
          <div key={a.name} data-agent className="agent" style={{ color: a.colour }}>
            <u />
            <svg width="26" height="28" viewBox="0 0 22 24"><path d="M2 2l17 9-7.5 1.8L8 20z" fill="currentColor" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" /></svg>
            <span style={{ background: a.colour }}>{a.name}<em /></span>
          </div>
        ))}
      </div>
      <button type="button" className="skip" suppressHydrationWarning onClick={() => { skip = !skipped; setSkipped(skip); }}>{skipped ? "Watch agents build" : "Skip the build"}</button>
    </>
  );
}
