import * as brand from "simple-icons";

const BRANDS: Record<string, brand.SimpleIcon> = {
  Python: brand.siPython, "C++": brand.siCplusplus, TypeScript: brand.siTypescript, JavaScript: brand.siJavascript, Java: brand.siOpenjdk, C: brand.siC,
  LangChain: brand.siLangchain, "Hugging Face": brand.siHuggingface, PyTorch: brand.siPytorch, "scikit-learn": brand.siScikitlearn,
  FastAPI: brand.siFastapi, "Node.js": brand.siNodedotjs, Express: brand.siExpress, PostgreSQL: brand.siPostgresql, MongoDB: brand.siMongodb,
  Supabase: brand.siSupabase, Redis: brand.siRedis, React: brand.siReact, "Next.js": brand.siNextdotjs, Tailwind: brand.siTailwindcss,
  Docker: brand.siDocker, "GitHub Actions": brand.siGithubactions, Git: brand.siGit, Postman: brand.siPostman, Kaggle: brand.siKaggle,
};

// plain line drawings for the things that have no logo
const DRAWN: Record<string, string> = {
  SQL: "M4 6c0-4 16-4 16 0s-16 4-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0",
  RAG: "M5 3h9l4 4v4M5 3v18h6M16.500 13a3.500 3.500 0 1 0 .01 0M19 19l3 3",
  "Multi-agent systems": "M12 3a2.500 2.500 0 1 0 .01 0M5 16a2.500 2.500 0 1 0 .01 0M19 16a2.500 2.500 0 1 0 .01 0M11 8l-5 8M13 8l5 8M8 19h8",
  "LLM evaluation": "M4 4h16v16H4zM8 12l3 3 5-6",
  Pinecone: "M12 2v20M12 6l5-2M12 6 7 4M12 11l7-2M12 11 5 9M12 16l6-2M12 16l-6-2",
  AWS: "M7 18h11a4 4 0 0 0 .500-8 6 6 0 0 0-11.500-1.500A4.800 4.800 0 0 0 7 18z",
};

export default function Logo({ name }: { name: string }) {
  const b = BRANDS[name];
  return (
    <svg className={b ? "logo" : "logo line-art"} viewBox="0 0 24 24" aria-hidden="true">
      <path d={b ? b.path : DRAWN[name]} />
    </svg>
  );
}
