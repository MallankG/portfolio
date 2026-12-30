import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Bar, Chips, Shot } from "@/components/bits";
import Block, { Title } from "@/components/block";
import Build from "@/components/build";
import { DEEP } from "@/lib/deep";
import { PROJECTS } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => DEEP.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const d = DEEP.find((x) => x.slug === slug);
  return d ? { title: `${d.name} | Mallank Gogri`, description: d.line } : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const at = DEEP.findIndex((x) => x.slug === slug);
  if (at < 0) notFound();
  const d = DEEP[at];
  const next = DEEP[(at + 1) % DEEP.length];
  const p = PROJECTS.find((x) => x.name === d.name)!;
  return (
    <>
      <Bar />
      <main key={slug}>
        <Block
          layout="split" file={`projects/${d.slug}`} tag="Project" attr={`name="${d.name}"`} title={<Title text={d.name} tail={d.tail} top />}
          parts={[
            { code: "<Summary />", node: <p className="headline">{d.line}</p> },
            { code: "<Screens />", kind: "media", node: <Shot name={d.shot} priority /> },
            { code: "<Stack />", kind: "box", node: <Chips items={p.stack.split(", ")} /> },
            { code: "<Links />", kind: "box", node: (
              <p className="links">
                {p.link && <a className="solid" href={p.link}>Try it</a>}
                {p.code && <a href={p.code}>Source code</a>}
                {d.more?.map((m) => <a key={m.href} href={m.href}>{m.label}</a>)}
                <span>{p.award ?? p.status}</span>
              </p>
            ) },
          ]}
        />
        <Block
          file={`${d.slug}/why`} tag="Why" attr='problem="true"' title={<Title text="Why I built it" tail="built it" />}
          parts={[{ code: "<Problem />", node: <p className="headline long">{d.why}</p> }, { code: "<Approach />", node: <p className="lead">{d.how}</p> }]}
        />
        <Block
          layout="two" file={`${d.slug}/how`} tag="How" attr={`steps="${d.flow.length}"`} title={<Title text="How it works" tail="works" />}
          parts={d.flow.map(([name, what], i) => ({ code: `<Step n="${i + 1}" />`, kind: "box", node: <div className="card"><h3>{name}</h3><p>{what}</p></div> }))}
        />
        <Block
          layout="three" file={`${d.slug}/choices`} tag="Decisions" attr={`count="${d.choices.length}"`} title={<Title text="Choices" />}
          parts={d.choices.map(([what, why], i) => ({ code: `<Choice n="${i + 1}" />`, kind: "box", node: <div className="card"><h3>{what}</h3><p>{why}</p></div> }))}
        />
        <Block
          file={`${d.slug}/results`} tag="Results" attr='measured="true"' title={<Title text="Results" />}
          parts={[
            { code: "<Table />", kind: "box", node: <dl className="results wide">{d.results.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> },
            { code: "<Notes />", node: <p className="note">{d.note}</p> },
            { code: "<Next />", kind: "box", node: <p className="links"><Link className="solid" href={`/projects/${next.slug}`}>Next: {next.name}</Link><Link href="/#projects">All projects</Link></p> },
          ]}
        />
      </main>
      <Build />
    </>
  );
}
