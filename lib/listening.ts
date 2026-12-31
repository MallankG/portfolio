export type Track = { title: string; artist: string; art?: string; url?: string };
export type Artist = { name: string; url?: string; art?: string };
export type Listening = {
  configured: boolean;
  playing?: boolean;
  now?: Track;
  recent?: Track[];
  topTracks?: Track[];
  top?: Artist[];
  allTime?: Artist;
  genres?: string[];
  stats?: { plays: number; minutes: number; artists: number };
};
