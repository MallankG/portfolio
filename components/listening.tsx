"use client";
import { useEffect, useState } from "react";
import type { Listening as Data, Track } from "@/lib/listening";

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
  const { recent = [], topTracks = [], top = [], genres = [], stats, allTime } = data ?? {};

  // The lists arrive after the screens were sized, so size them again when their shape changes.
  const shape = [!!now, recent.length, topTracks.length, top.length, !!stats, genres.length].join();
  useEffect(() => {
    window.dispatchEvent(new Event("resize"));
  }, [shape]);

  const rows = (list: Track[]) => (
    <ul>
      {list.map((t) => (
        <li key={t.url ?? t.title}>
          <a href={t.url}>{t.title}</a> <span>{t.artist}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="player" data-playing={data?.playing || undefined}>
      <div className="playing">
        <div className="record" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element -- art comes from Spotify at run time */}
          <div className="label">{now?.art && <img src={now.art} alt="" />}</div>
        </div>
        <div>
          <div className="bars" aria-hidden="true">{[0, 1, 2, 3, 4].map((i) => <i key={i} />)}</div>
          {now ? (
            <>
              <p className="state">{data?.playing ? "Playing right now" : "Last played"} on Spotify</p>
              <p className="song">{now.url ? <a href={now.url}>{now.title}</a> : now.title}</p>
              <p className="by">{now.artist}</p>
            </>
          ) : (
            <p className="state">{data ? "Spotify isn’t connected yet." : "Tuning in…"}</p>
          )}
        </div>
      </div>
      {!!recent.length && <section><h4>Just before</h4>{rows(recent)}</section>}
      {!!topTracks.length && <section><h4>Top songs this month</h4>{rows(topTracks)}</section>}
      {!!top.length && (
        <section>
          <h4>Top artists this month</h4>
          <ol className="artists">
            {top.map((a) => (
              <li key={a.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {a.art && <img src={a.art} alt="" />}
                <a href={a.url}>{a.name}</a>
              </li>
            ))}
          </ol>
        </section>
      )}
      {stats && (
        <dl className="numbers">
          <div><dt>Minutes in my last {stats.plays} plays</dt><dd>{stats.minutes}</dd></div>
          <div><dt>Different artists in them</dt><dd>{stats.artists}</dd></div>
          {allTime && <div><dt>Most played artist, long run</dt><dd><a href={allTime.url}>{allTime.name}</a></dd></div>}
          {!!genres.length && <div><dt>Leaning towards</dt><dd>{genres.join(", ")}</dd></div>}
        </dl>
      )}
    </div>
  );
}
