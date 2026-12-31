import { AGENTS } from "@/lib/agents";

/** One screen, pinned while it is built: an editor panel beside the page it builds. Each part has one line of code. */
export type Part = { code: string; node: React.ReactNode; kind?: "box" | "media" };

const tint = (code: string) => code.split(/("[^"]*")/).map((s, i) => (s.startsWith('"') ? <em key={i}>{s}</em> : s));

/** A title split into letters so it can be typed; `tail` is drawn in outline. */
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


export default function Block({ id, file, tag, attr, title, parts, layout }: { id?: string; file: string; tag: string; attr: string; title: React.ReactNode; parts: Part[]; layout?: "split" | "two" | "three" | "five" | "edu" | "research" | "hours" }) {
  return (
    <section id={id} className={layout ? `block ${layout}` : "block"} data-build>
      <div className="frame">
      <div className="editor" aria-hidden="true">
        <p className="file">{file}.tsx</p>
        <pre className="code">
          <span className="line"><span data-line>&lt;{tag} <em>{attr}</em>&gt;</span></span>
          {parts.map((p, i) => <span key={i} className="line in"><span data-line>{tint(p.code)}</span></span>)}
          <span className="line">&lt;/{tag}&gt;</span>
        </pre>
        <ul className="crew">{AGENTS.map((a, i) => (
          <li key={a.name}>
            <svg width="13" height="13" viewBox="0 0 12 12" style={{ color: a.colour }}><path d={a.mark} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <b>{a.name}<small>{a.role}</small></b><span data-status={i}>ready</span>
          </li>
        ))}</ul>
      </div>
      <div className="stage">
        <div className="title" data-part="title">{title}</div>
        <div className="out">
          {parts.map((p, i) => <div key={i} data-part={p.kind ?? "text"}>{p.node}</div>)}
        </div>
      </div>
      </div>
    </section>
  );
}
