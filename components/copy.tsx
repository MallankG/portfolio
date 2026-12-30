"use client";
import { useState } from "react";

export default function CopyEmail({ email }: { email: string }) {
  const [done, setDone] = useState(false);
  const copy = () => navigator.clipboard.writeText(email).then(() => setDone(true), () => window.location.assign(`mailto:${email}`));
  return <button type="button" className="ghost" onClick={copy} aria-live="polite">{done ? "Email copied" : "Copy email"}</button>;
}
