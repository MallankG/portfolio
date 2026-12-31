// What I'm listening to. The Spotify keys stay here on the server; the page only gets track names, art and links.
// Setup: README, "Spotify".
import type { Artist, Listening, Track } from "@/lib/listening";

export const dynamic = "force-dynamic";

type Image = { url: string };
type Item = { name: string; duration_ms?: number; artists?: { name: string }[]; album?: { images?: Image[] }; external_urls?: { spotify?: string } };
type ArtistItem = { name: string; images?: Image[]; genres?: string[]; external_urls?: { spotify?: string } };

// Spotify lists images largest first; the second is plenty for a thumbnail.
const thumb = (images?: Image[]) => images?.at(1)?.url ?? images?.[0]?.url;

const track = (t: Item): Track => ({
  title: t.name,
  artist: (t.artists ?? []).map((a) => a.name).join(", "),
  art: thumb(t.album?.images),
  url: t.external_urls?.spotify,
});

const artist = (a: ArtistItem): Artist => ({ name: a.name, url: a.external_urls?.spotify, art: thumb(a.images) });

async function accessToken(id: string, secret: string, refresh: string) {
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}` },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  return ((await res.json()) as { access_token: string }).access_token;
}

export async function GET() {
  const headers = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" };
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = process.env;
  if (!id || !secret || !refresh) return Response.json({ configured: false } satisfies Listening, { headers });
  try {
    const token = await accessToken(id, secret, refresh);
    const get = async <T,>(path: string): Promise<T | undefined> => {
      const res = await fetch(`https://api.spotify.com/v1/me/${path}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
      return res.ok && res.status !== 204 ? ((await res.json()) as T) : undefined;
    };
    const [current, recent, artists, songs, allTime] = await Promise.all([
      get<{ is_playing: boolean; currently_playing_type: string; item?: Item }>("player/currently-playing"),
      get<{ items: { track: Item }[] }>("player/recently-played?limit=50"),
      get<{ items: ArtistItem[] }>("top/artists?limit=5&time_range=short_term"),
      get<{ items: Item[] }>("top/tracks?limit=4&time_range=short_term"),
      get<{ items: ArtistItem[] }>("top/artists?limit=1&time_range=long_term"),
    ]);
    const live = current?.currently_playing_type === "track" && current.item ? track(current.item) : undefined;
    const plays = (recent?.items ?? []).map((r) => r.track);
    const past = plays.map(track).filter((t, i, all) => all.findIndex((o) => o.url === t.url) === i);
    const now = live ?? past[0];
    const genres = [...new Set((artists?.items ?? []).flatMap((a) => a.genres ?? []))].slice(0, 3);
    return Response.json({
      configured: true,
      playing: !!live && current!.is_playing,
      now,
      recent: past.filter((t) => t.url !== now?.url).slice(0, 4),
      topTracks: (songs?.items ?? []).map(track),
      top: (artists?.items ?? []).map(artist),
      allTime: allTime?.items[0] && artist(allTime.items[0]),
      genres,
      stats: plays.length
        ? {
            plays: plays.length,
            minutes: Math.round(plays.reduce((sum, t) => sum + (t.duration_ms ?? 0), 0) / 60_000),
            artists: new Set(plays.flatMap((t) => (t.artists ?? []).map((a) => a.name))).size,
          }
        : undefined,
    } satisfies Listening, { headers });
  } catch {
    return Response.json({ configured: false } satisfies Listening, { headers: { ...headers, "Cache-Control": "no-store" } });
  }
}
