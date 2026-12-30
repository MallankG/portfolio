/** A full-screen section and the code that builds it. Each part has one line; the agents type it, then draw the part. */
export type Part = { code: string; node: React.ReactNode; kind?: "box" | "media" };

/** Strings inside quotes are tinted. */
const tint = (code: string) => code.split(/("[^"]*")/).map((s, i) => (s.startsWith('"') ? <em key={i}>{s}</em> : s));

/** A title split into letters so it can be set one at a time; `tail` is drawn in outline. */
export function Title({ text, tail = "", top }: { text: string; tail?: string; top?: boolean }) {
  const H = top ? "h1" : "h2";
  const solid = text.length - tail.length;
  const words = text.split(" ");
  const starts = words.map((_, w) => words.slice(0, w).join(" ").length + (w ? 1 : 0)); // to know where the outline half starts
  return (
    <H aria-label={text} data-long={words.some((w) => w.length > 9) || undefined}>
      {words.map((word, w) => (
        <span key={w}>
          {w > 0 && " "}
          <span className="word" aria-hidden="true">
            {[...word].map((c, i) => <span key={i} data-ch className={tail && starts[w] + i >= solid ? "o" : undefined}>{c}</span>)}
          </span>
        </span>
      ))}
    </H>
  );
}

export default function Block({ id, tag, attr, title, parts, layout }: { id?: string; tag: string; attr: string; title: React.ReactNode; parts: Part[]; layout?: "split" }) {
  return (
    <section id={id} className={layout ? `block ${layout}` : "block"} data-build>
      <div className="title" data-part="text">{title}</div>
      <div className="cols">
        <pre className="code" aria-hidden="true">
          <span className="line"><span data-line>&lt;{tag} <em>{attr}</em>&gt;</span></span>
          {parts.map((p, i) => <span key={i} className="line in"><span data-line>{tint(p.code)}</span></span>)}
          <span className="line">&lt;/{tag}&gt;</span>
        </pre>
        <div className="out">
          {parts.map((p, i) => <div key={i} data-part={p.kind ?? "text"}>{p.node}</div>)}
        </div>
      </div>
    </section>
  );
}
