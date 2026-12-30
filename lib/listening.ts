export type Track = { title: string; artist: string; art?: string; url?: string };
export type Listening = { configured: boolean; playing?: boolean; now?: Track; recent?: Track[]; top?: { name: string; url?: string }[] };
