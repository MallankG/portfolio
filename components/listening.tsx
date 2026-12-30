"use client";
import { useEffect, useState } from "react";
import type { Listening as Data } from "@/lib/listening";

const URL_ = process.env.NEXT_PUBLIC_SPOTIFY_URL || "/api/spotify";

export default function Listening() {
  const [data, setData] = useState<Data>();
  useEffect(() => {
    let stop = false;
    const load = () => {
      if (document.hidden) return;
      fetch(URL_)
        .then((r) => (r.ok ? r.json() : { configured: false }))
        .then((d) => { if (!stop) setData(d); }, () => { if (!stop) setData({ configured: false }); });
    };
    load();
    const every = setInterval(load, 30_000);
    return () => { stop = true; clearInterval(every); };
  }, []);

  const now = data?.now;
  return (
    <div className="player" data-playing={data?.playing || undefined}>
      <div className="record" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- art comes from Spotify at run time */}
        <div className="label">{now?.art && <img src={now.art} alt="" />}</div>
      </div>
      <div>
        <div className="bars" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <i key={i} />)}</div>
        {now ? (
          <>
            <p className="state">{data.playing ? "Playing right now" : "Last played"} on Spotify</p>
            <p className="song">{now.url ? <a href={now.url}>{now.title}</a> : now.title}</p>
            <p>{now.artist}</p>
          </>
        ) : (
          <p className="state">{data ? "Spotify isn’t connected yet." : "Tuning in…"}</p>
        )}
        {!!data?.recent?.length && <ul className="recent">{data.recent.map((t) => <li key={t.url ?? t.title}><a href={t.url}>{t.title}</a> <span>{t.artist}</span></li>)}</ul>}
        {!!data?.top?.length && <p className="top">Lately on repeat: {data.top.map((a) => <a key={a.name} href={a.url}>{a.name}</a>)}</p>}
      </div>
    </div>
  );
}
