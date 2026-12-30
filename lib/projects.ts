// Every project from 25 Jun to 25 Dec 2026. `why` is the Situation and Task; `did` pairs Action with Result.
export type Pet = "owl" | "beaver" | "pecker" | "jelly";
export type Project = { name: string; tag: string; status: "Building" | "Shipped" | "Live" | "Live demo"; lead: Pet; stack: string; why: string; did: string[]; ai?: boolean; link?: string; code?: string; award?: string };
export const PROJECTS: Project[] = [
  {
    "name": "LatencyEngine",
    "tag": "Systems",
    "status": "Live demo",
    "lead": "beaver",
    "ai": true,
    "stack": "C++20, CMake, GoogleTest, libFuzzer, AF_XDP, Docker",
    "link": "https://latencyengine.vercel.app",
    "code": "https://github.com/MallankG/LatencyEngine",
    "why": "Set out to learn low-latency trading systems by building an exchange and a trader from scratch.",
    "did": [
      "Built a matching engine with array-indexed price levels and lock-free queues, running at 42 ns per command against 256 ns for a std::map version (100,000 orders, 100 stocks, shared 4-vCPU cloud VM).",
      "Rebuilt order books from Nasdaq ITCH data at 8.0M messages/s against 1.1M/s for the standard library version, and replayed a full real trading day (268.7M messages, 8,906 stocks) in 30 to 35 s with no errors.",
      "Added packet-loss recovery, fuzzing and 31 decision records, reaching 38 µs p99 tick-to-trade in the demo over kernel sockets."
    ]
  },
  {
    "name": "memory-aware",
    "tag": "AI infrastructure",
    "status": "Building",
    "lead": "owl",
    "ai": true,
    "stack": "Python, MLX-LM, FastAPI-style OpenAI API, Prometheus",
    "code": "https://github.com/MallankG/memory-aware",
    "why": "A long local LLM job blocks short questions, can run out of memory mid-reply, and never says why you are waiting.",
    "did": [
      "Designed a model server that reserves each request's full memory before it starts, with fair interactive, normal and background classes and a visible reason for every wait.",
      "Found MLX-LM's batch cache exceeding the calculated reservation in 425 of 720 random steps (up to 1.67x) and replaced it with a whole-block cache.",
      "Shipped all 25 planned work packages with about 1,190 test functions. Tested with simulated and tiny models on Linux; one speed test on a MacBook Air M4 passed on its second, easier workload."
    ]
  },
  {
    "name": "QuantBench",
    "tag": "Systems",
    "status": "Live demo",
    "lead": "beaver",
    "ai": true,
    "stack": "C++20, AVX2, Python, PyTorch, React, TypeScript",
    "link": "https://quantbench-one.vercel.app",
    "code": "https://github.com/MallankG/quantbench",
    "why": "It is easy to write a backtester or an options pricer, and hard to know that it is right.",
    "did": [
      "Built a compressed tick database, query engine, backtester and options pricer in C++ on top of LatencyEngine.",
      "Checked each part against published numbers or known tools, and listed the misses next to the passes.",
      "Lost no logged message across 1,000 kills of the recorder, and stored an 80-byte market event in 6.45 bytes."
    ]
  },
  {
    "name": "AgentWidget",
    "tag": "Developer tools",
    "status": "Building",
    "lead": "jelly",
    "ai": true,
    "stack": "Rust, Tauri, TypeScript, browser extension",
    "code": "https://github.com/MallankG/AgentWidget",
    "why": "With several coding agents running, the one stuck waiting for a yes is always in the window you are not looking at.",
    "did": [
      "Built desktop pets that show each agent's state and let you approve Claude Code and Codex CLI requests from a bubble, plus a Chrome and Edge extension for three chat sites.",
      "Made every failure fall back to the agent's own prompt, so a crash never counts as a yes, then fixed the findings of a security review.",
      "Wrote about 440 test functions, including runs against the real CLIs with a fake model. Verified on Linux; Mac and Windows builds have not run yet."
    ]
  },
  {
    "name": "ScrollXiv",
    "tag": "AI product",
    "status": "Live demo",
    "lead": "pecker",
    "ai": true,
    "stack": "React, Cloudflare Workers, D1, R2, Python, Manim, Kokoro",
    "link": "https://scrollxiv.vercel.app",
    "code": "https://github.com/MallankG/ScrollXiv",
    "why": "Hundreds of AI papers appear daily, and a summary you cannot check is a risk.",
    "did": [
      "Built a swipe feed of short animated paper explainers where every sentence links to the source passage it came from.",
      "Moved ranking into the browser to fit a 10 ms server budget, which also keeps reading history private.",
      "Built a paper-to-video pipeline with fact and layout checks and human approval, covered by about 600 test functions, running on free tiers."
    ]
  },
  {
    "name": "Juno",
    "tag": "AI product",
    "status": "Live",
    "lead": "jelly",
    "ai": true,
    "stack": "eve, Effect, TypeScript, Groq, Supermemory, Deepgram, Vercel",
    "link": "https://juno-mallank.vercel.app",
    "code": "https://github.com/MallankG/Juno",
    "why": "Chat assistants forget you between sessions and wait to be asked.",
    "did": [
      "Built a phone assistant with per-user long-term memory and voice that reads calendar and mail and drafts replies.",
      "Kept the user in control: it only saves Gmail drafts and needs approval before creating any calendar event.",
      "Scheduled a morning brief, a weekly review and a nightly memory clean-up that learns from corrections."
    ]
  },
  {
    "name": "Relay",
    "tag": "Agents in healthcare",
    "status": "Live demo",
    "lead": "owl",
    "ai": true,
    "code": "https://github.com/MallankG/healthcare-agent-fleet",
    "stack": "FastAPI, Google ADK, Gemini, FHIR R4, Firestore, Next.js, Terraform",
    "link": "https://relay-care-demo.vercel.app",
    "why": "Hospitals lose patients in gaps between systems, but an agent must never exceed its authority. Synthetic data only.",
    "did": [
      "Built four agents for booking, recovery follow-up, billing review and supplies, with identity taken from the login token and a human making every clinical or financial call.",
      "Scored 95% (52/55) on an evaluation suite with real Gemini, with zero privacy or safety failures.",
      "Held one booking when 20 patients raced for a slot, and served ~150 ms p50 with 0 errors at 8 requests/s on a free 0.1-CPU plan."
    ]
  },
  {
    "name": "Wayfare",
    "tag": "Multi-agent",
    "status": "Building",
    "lead": "pecker",
    "stack": "Next.js, FastAPI, LangGraph, Groq, Postgres, Redis, MapLibre",
    "code": "https://github.com/MallankG/wayfare",
    "why": "Planning a group trip means juggling budgets and opinions across chats, on free hosting with 512 MB of memory.",
    "did": [
      "Built specialist agents that plan budget-checked itineraries over web, Telegram, Discord and iMessage, with code computing all times and costs.",
      "Cut stress-test peak memory from an out-of-memory crash at 589 MB to 163 MB.",
      "Cut repeat map lookups from 836 ms to 26 ms with a two-level cache (local test)."
    ]
  },
  {
    "name": "Trojan Connect",
    "tag": "Hackathon",
    "status": "Shipped",
    "lead": "beaver",
    "stack": "Next.js, FastAPI, Supabase, pgvector, Gemini, Slack",
    "award": "Top 10 in AI of 90+ teams",
    "code": "https://github.com/MallankG/TrojanConnect",
    "why": "A USC club officer can face seven offices and forms to run one event. Built by a team of 4.",
    "did": [
      "Co-built agents that negotiate bookings while backend code enforces permissions, taking a club request to confirmed booking in 4.5 s with no unauthorized confirmations.",
      "Built live club data, the student-government assistant (17 of 20 answered from approved pages, 3 correctly refused) and the Slack bot.",
      "Made 1,999 clubs searchable in 0.8 s and added CSRF protection and role checks."
    ]
  },
  {
    "name": "TraceLayer",
    "tag": "Hackathon, FinTech",
    "status": "Shipped",
    "lead": "pecker",
    "stack": "Python, FastAPI, Next.js, LangGraph, PyTorch, XGBoost, Supabase",
    "award": "Top 3, Financial track",
    "code": "https://github.com/MallankG/TrojanHacks2026",
    "why": "Investigators must trace laundering through millions of transfers and justify every alert. Built by a team of 4.",
    "did": [
      "Built the graph engine: time-respecting money paths and bounded cycle, fan-in, fan-out and split-merge detection.",
      "Our temporal graph neural network reached 61.33 AUPRC on 5.08M IBM AML transactions under a strict no-future-data split (paper: 64.85 with a looser one, single seed).",
      "Our leak-free XGBoost scored 44.92 AUPRC against the paper's 38.46."
    ]
  },
  {
    "name": "Zirccle",
    "tag": "Mobile and backend",
    "status": "Building",
    "lead": "beaver",
    "stack": "FastAPI, PostgreSQL, Redis, React Native, Expo, FAISS, AWS",
    "why": "People own more clothes than they can keep track of, and the app must stay usable on slow networks.",
    "did": [
      "Built a backend with 91 API operations and 36 tables behind a cache-first mobile app, with 237 automated tests.",
      "Added photo tagging with a hosted vision-language model and a rule-based fallback, plus a style assistant over 400 curated Q&A pairs.",
      "Reached 714 requests/s at 132 ms p95 in a local simulation of 1,800 users on 4 vCPUs."
    ]
  },
  {
    "name": "Learning How to Ask",
    "tag": "ML research code",
    "status": "Building",
    "lead": "owl",
    "ai": true,
    "stack": "Python, PyTorch, GRPO, vLLM",
    "code": "https://github.com/MallankG/learning-how-to-ask",
    "why": "A 2026 paper on teaching assistants to ask better questions had no released training code.",
    "did": [
      "Reimplemented BluePen from the paper: the GRPO plus self-critique loss, three tasks and the baselines.",
      "Built data for two tasks with 800 training and 200 test users each and wrote 75 test functions.",
      "Ran a small CPU experiment and documented every unclear choice. The paper's results are not reproduced."
    ]
  },
  {
    "name": "Earthquake response study",
    "tag": "Research data",
    "status": "Building",
    "lead": "jelly",
    "stack": "Python, Bluesky, YouTube, GDELT, Streamlit, transformer models",
    "code": "https://github.com/MallankG/earthquake-sentiment-analysis",
    "why": "Needed a clean record of how the public reacted to the November 2026 Los Angeles earthquakes.",
    "did": [
      "Built a resumable multi-source collector with per-source coverage reports and audit samples.",
      "Produced 16,359 posts and 34,599 replies after removing duplicates and off-topic items.",
      "Added relevance, sentiment and emotion models and a dashboard comparing the week with a baseline day."
    ]
  },
  {
    "name": "Upscore",
    "tag": "Hackathon",
    "status": "Shipped",
    "lead": "pecker",
    "stack": "Python standard library, SQLite, Slack, Telegram, email",
    "code": "https://github.com/MallankG/upscore",
    "why": "Built for Fly.io Hacksgiving: people hurt their credit score by missing dates they never see.",
    "did": [
      "Built an agent that turns forwarded card alerts and plain-English spending into a dated payoff plan.",
      "Kept every number computed by code, with the model only reading and writing through tools.",
      "Added streaks, a growing mascot and 19 achievements to make the habit stick."
    ]
  },
  {
    "name": "Perch",
    "tag": "macOS",
    "status": "Building",
    "lead": "beaver",
    "stack": "Swift, AppKit, Accessibility API",
    "why": "macOS scatters windows when monitors are unplugged or wake late.",
    "did": [
      "Built a menu bar window manager that saves a layout for each monitor set and restores it on plug and wake.",
      "Added snapping, keyboard moves between monitors and undo.",
      "Kept layout logic separate from AppKit so 25 tests run without a Mac."
    ]
  },
  {
    "name": "LLM from scratch",
    "tag": "Study repo",
    "status": "Shipped",
    "lead": "owl",
    "stack": "Python, PyTorch, NumPy",
    "why": "Wanted to re-derive post-training and serving ideas with runnable proof.",
    "did": [
      "Wrote 18 commented scripts covering a tokenizer, KV cache, RoPE, MoE, LoRA, QLoRA, PPO, DPO, GRPO, inference, evals and retrieval.",
      "Trained a ~100k-parameter transformer on noisy addition to compare the methods on a laptop CPU."
    ]
  }
];
export const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
