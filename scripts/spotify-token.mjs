// One-time: gets the refresh token for the Spotify panel. Run on your own computer:
//   SPOTIFY_CLIENT_ID=... SPOTIFY_CLIENT_SECRET=... node scripts/spotify-token.mjs
// The app's redirect URI in the Spotify dashboard must be exactly the one below.
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";

const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
if (!id || !secret) throw new Error("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET first.");
const redirect = "http://127.0.0.1:8888/callback";
const state = randomUUID();

createServer(async (req, res) => {
  const url = new URL(req.url, redirect);
  if (url.pathname !== "/callback" || url.searchParams.get("state") !== state) return res.writeHead(404).end();
  const r = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}` },
    body: new URLSearchParams({ grant_type: "authorization_code", code: url.searchParams.get("code") ?? "", redirect_uri: redirect }),
  });
  const body = await r.json();
  res.end("Done. Go back to the terminal.");
  console.log(body.refresh_token ? `\nSPOTIFY_REFRESH_TOKEN=${body.refresh_token}\n\nPaste it into Vercel. Do not commit it.` : body);
  process.exit();
}).listen(8888, "127.0.0.1", () => {
  const scope = "user-read-currently-playing user-read-recently-played user-top-read";
  console.log(`Open this and agree:\n\nhttps://accounts.spotify.com/authorize?${new URLSearchParams({ client_id: id, response_type: "code", redirect_uri: redirect, scope, state })}\n`);
});
