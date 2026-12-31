// Projects with no screenshot to show get a drawing of how they work instead.
export const SKETCHES: Record<string, string[]> = {
  Zirccle: ["Photo of a garment", "Tagged by a vision model", "Your wardrobe", "Style assistant answers"],
  "LLM from scratch": ["Tokenizer", "Attention and KV cache", "Supervised fine-tuning", "PPO, DPO and GRPO"],
};

export default function Sketch({ name }: { name: string }) {
  return (
    <span className="sketch" role="img" aria-label={`How ${name} works: ${SKETCHES[name].join(", then ")}`}>
      {SKETCHES[name].map((step) => <span key={step}>{step}</span>)}
    </span>
  );
}
