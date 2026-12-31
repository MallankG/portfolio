// The long write-ups. Every number comes from the project's own README or docs.
import type { SHOTS } from "@/lib/shots";

export type Deep = {
  slug: string;
  name: string; // matches PROJECTS
  tail: string; // the half of the title set in outline
  shot: keyof typeof SHOTS;
  line: string;
  why: string;
  how: string; // one or two sentences for the home page
  tech: string;
  flow: [string, string][]; // what happens, in order
  choices: [string, string][];
  results: [string, string][];
  note: string; // credit, limits
  more?: { label: string; href: string }[];
};

export const DEEP: Deep[] = [
  {
    slug: "latencyengine", name: "LatencyEngine", tail: "Engine", shot: "LatencyEngine",
    line: "A small stock exchange and a trader, written from scratch in C++20 for low latency.",
    why: "To learn how low-latency systems work by building every part: memory layout, lock-free queues, binary protocols, loss recovery and honest measurement.",
    how: "Orders arrive over TCP, one thread matches them, and every change goes out over UDP in Nasdaq's ITCH format to a trader that rebuilds the book.",
    tech: "C++20, lock-free queues, AF_XDP, ITCH 5.0, WebAssembly, libFuzzer",
    flow: [
      ["IO thread", "Reads an order from TCP, checks the login and limits, and puts it in a queue."],
      ["Matching thread", "Writes it to the journal and matches it. It does nothing else."],
      ["Market data", "Sends each change over two UDP feeds; lost packets are repaired or re-requested."],
      ["Trader", "Rebuilds the order book, decides, checks its risk and sends an order back."],
    ],
    choices: [
      ["A price is an array index", "Finding the best price is two bit scans, not a tree walk."],
      ["Order memory reserved at the start", "No allocation while matching."],
      ["Queues without locks", "No thread waits for another."],
      ["A second, simple engine", "Both get the same random orders and every event must match."],
      ["Same C++ in the browser", "Compiled to WebAssembly, with a test that it gives the same result as Linux."],
    ],
    results: [
      ["Matching, 100,000 orders in 100 stocks", "42 ns per command (std::map version: 256 ns)"],
      ["Rebuilding books from ITCH", "8.0 million messages/s (standard library: 1.1 million)"],
      ["Passing an item between threads", "9.7 ns (with a mutex: 195 ns)"],
      ["A full real Nasdaq day", "268.7 million messages in 30 to 35 s, no errors"],
      ["Tick-to-trade, kernel sockets", "7.3 µs p50, 38 µs p99"],
    ],
    note: "Built with AI agents as a learning project on a shared 4-vCPU cloud machine. It connects to no real market. Kernel bypass was tested on a virtual cable only.",
  },
  {
    slug: "quantbench", name: "QuantBench", tail: "Bench", shot: "QuantBench",
    line: "A research platform in C++20 that stores market days, tests strategies on them and prices options.",
    why: "It is easy to write a backtester or a pricer and hard to know it is right, so every part is checked against a paper, a public dataset or a known tool.",
    how: "A decoder or recorder fills a compressed column store; the query engine, backtester and pricer read it, and a read-only server feeds the website.",
    tech: "C++20, AVX2, memory-mapped columns, PyTorch, MCP, React",
    flow: [
      ["Ingest", "Decodes a Nasdaq day file, or records LatencyEngine's live feed, logging first."],
      ["Tick database", "One file per column with its own bit-packing, memory-mapped."],
      ["Query and backtest", "Typed JSON query plans; the backtester keeps our place in the queue, delay and fees."],
      ["Pricer", "Black-Scholes, trees, grid, Monte Carlo, Longstaff-Schwartz and a hedging lab."],
    ],
    choices: [
      ["Separate from LatencyEngine", "One handles single events fast; the other reads millions at once. It pins one commit."],
      ["A slow twin for each fast part", "Query engine, bit-packing and model runner must agree with a simple version."],
      ["The model never sends an order", "A language model can only ask with a typed plan and propose settings for approval."],
      ["Rules written before scores", "How the neural network could lose was fixed in code before the test days were opened."],
    ],
    results: [
      ["Recorder killed 1,000 times", "0 logged messages lost"],
      ["One market event, 80 bytes unpacked", "6.45 bytes stored"],
      ["MLPLOB on FI-2010, F1", "80.91% (paper: 81.64%)"],
      ["Same question on 38 million rows", "51.7 ms (DuckDB: 48.6 ms)"],
      ["Missed: American put by simulation", "best error 0.56%, goal 0.01%"],
    ],
    note: "Built with AI agents as a learning project. The live site runs on a made-up market, and nothing here says a strategy makes money.",
  },
  {
    slug: "memory-aware", name: "memory-aware", tail: "aware", shot: "memory-aware",
    line: "A local model server that answers a short question while a long job runs, and says why anything waits.",
    why: "A long code review blocks a short editor question, memory can run out halfway through a reply, and nothing tells you why you are waiting.",
    how: "A gateway takes OpenAI-style requests; a worker per model reserves each request's full memory, picks who runs next and takes one step at a time.",
    tech: "Python, MLX, llama.cpp, OpenAI-compatible API, Prometheus",
    flow: [
      ["Gateway", "Checks the key, streams replies and serves the status page."],
      ["Ledger", "Reserves the highest memory a request can use before it starts."],
      ["Policy", "Gives interactive work four of seven turns, normal two, background one."],
      ["Engine", "Runs one model step, reads memory pressure, then decides again."],
    ],
    choices: [
      ["Reserve before running", "A request that can never fit is refused at once, not halfway through."],
      ["A pure-function policy", "The same state always gives the same decision, each with a reason code."],
      ["One process per model", "A model crash does not take down the API."],
      ["Its own cache class", "MLX-LM's batch cache went over the calculated reservation in 425 of 720 random steps."],
    ],
    results: [
      ["First text, 95th percentile", "3.5 s (simple queue: 7.6 s, plain MLX-LM: 51.4 s)"],
      ["Slowest long review", "108 s (simple queue: 49 s)"],
      ["Tokens per second, many equal jobs", "4.9% below a simple queue"],
      ["Time to decide who runs next", "99 in 100 within 2.3 ms, 1,000 requests waiting (simulated load)"],
      ["8-hour run with a 7B model", "memory changed by 0.14%"],
      ["Work packages", "all 25 built and merged"],
    ],
    note: "The speed test ran on a MacBook Air M4 and passed at the second attempt, on an easier workload chosen after the first failed. The whole service has run with a real model on that Mac only: with Open WebUI after a settings change, and with the Continue editor extension, where most requests expired while memory was short. Linux, Windows and NVIDIA GPUs are still untested. Built with AI agents.",
    more: [{ label: "Rust version, by Priyansh Shah", href: "https://github.com/shahpriyansh04/memory-aware-rust" }],
  },
  {
    slug: "trojan-connect", name: "Trojan Connect", tail: "Connect", shot: "Trojan Connect",
    line: "A network of campus agents for USC: clubs book rooms, students find clubs, student government answers from its own pages.",
    why: "One club event can mean seven offices and forms, each with a deadline, and students have about 2,000 clubs to choose from.",
    how: "Agents understand, negotiate and recommend; deterministic backend code enforces permissions; an authorised person makes each real decision.",
    tech: "Next.js, FastAPI, Supabase, pgvector, Gemini, Slack",
    flow: [
      ["Session", "Role and club come from the server, never from the client or the model."],
      ["Agent", "Proposes tool calls; every tool is a validated backend function."],
      ["Venue agent", "Answers from the venue's rules and proposes or counter-proposes."],
      ["Reviewer", "A person approves, and only then is a booking confirmed."],
    ],
    choices: [
      ["One agent loop", "Each agent is a fixed identity and tool list, not its own process."],
      ["Embed only the query", "Club vectors are stored once, so search stays at 0.8 s."],
      ["A rule-based fallback", "Every flow still works when the model is down or out of quota."],
      ["No model for government answers", "It quotes an approved source or says it cannot verify."],
    ],
    results: [
      ["Club request to confirmed booking", "4.5 s over 9 API calls"],
      ["Unauthorised confirmations", "0"],
      ["Government questions", "17 of 20 answered, 3 correctly refused"],
      ["Club directory", "1,999 clubs, search in 0.8 s"],
      ["AI at USC hackathon", "Top 10 of 90 projects"],
    ],
    note: "A team of 4. My part: live club data, the government assistant, club outreach, the Slack bot, chat streaming, CSRF and role checks, and deployment. Not an official USC product.",
    more: [{ label: "Demo video", href: "https://youtu.be/jTQyJYumv5U" }],
  },
  {
    slug: "tracelayer", name: "TraceLayer", tail: "Layer", shot: "TraceLayer",
    line: "An investigation tool that follows suspicious money between accounts and keeps a person in charge of every decision.",
    why: "Investigators trace laundering through millions of transfers across many tools, and have to justify every alert.",
    how: "Models and rules rank risk, a graph engine finds money paths and patterns, and LangGraph agents draft the case for a person to decide.",
    tech: "Python, FastAPI, Next.js, LangGraph, PyTorch, XGBoost, Supabase",
    flow: [
      ["Ingest", "Checks data quality and records where each row came from."],
      ["Risk", "Rules, anomaly detection, XGBoost and a temporal graph network score it."],
      ["Money graph", "Finds time-ordered paths, cycles, fan-in, fan-out and split-merge."],
      ["Case", "Agents draft the write-up; a reviewer signs off, and each step is logged."],
    ],
    choices: [
      ["Bounded graph search", "Hop limit, node cap, time window and timeout, and it says when it was cut short."],
      ["No future data", "A model may only learn from transactions before the one it scores."],
      ["Reproduce the baseline first", "The paper's XGBoost was matched before trying to beat it."],
      ["Templates when the model fails", "Output is checked against a schema, with a fixed fallback."],
    ],
    results: [
      ["Temporal graph network, 5.08M transactions", "61.33 AUPRC (paper: 64.85 with a looser split, single seed)"],
      ["Leak-free XGBoost", "44.92 AUPRC (paper: 38.46)"],
      ["TrojanHacks 2026", "Top 3, Financial track"],
    ],
    note: "A team of 4. My part was the graph engine. All demo data is synthetic.",
  },
  {
    slug: "relay", name: "Relay", tail: "", shot: "Relay",
    line: "Four AI agents for a hospital's busywork, where tested code decides access and a person makes every clinical or money call.",
    why: "Hospitals lose patients in the gaps between systems: a hard booking, a missed check-in, a duplicate charge, gloves running out.",
    how: "Booking, recovery, billing and supply agents share one identity, approval and audit layer on FastAPI, with FHIR for appointments.",
    tech: "FastAPI, Google ADK, Gemini, FHIR R4, Firestore, Pub/Sub, Terraform",
    flow: [
      ["Sign-in", "The signed token says who the patient is. The model cannot."],
      ["Agent", "Finds slots, checks bills or drafts orders through fixed tools."],
      ["Approval", "An agent can request a review but never approve one."],
      ["Audit", "Every read and write of patient data is logged."],
    ],
    choices: [
      ["Safety in code, not prompts", "Booking by chat needs the patient's own yes."],
      ["Replay-safe handlers", "A redelivered message never sends a second text or order."],
      ["One versioned transaction", "Two patients can never take the same slot."],
      ["Free to run", "Rate limiter keeps the assistant inside Gemini's free quota."],
    ],
    results: [
      ["Evaluation suite on real Gemini", "95% (52/55), no privacy or safety failures"],
      ["20 patients racing for one slot", "exactly 1 booking"],
      ["On a free 0.1-CPU plan", "about 150 ms p50, 0 errors at 8 requests/s"],
    ],
    note: "Synthetic data only. Not a medical device. Built with AI agents.",
  },
  {
    slug: "scrollxiv", name: "ScrollXiv", tail: "Xiv", shot: "ScrollXiv",
    line: "Short animated videos that explain arXiv papers, where every sentence links to the passage it came from.",
    why: "Hundreds of AI papers appear daily, and a summary you cannot check is a risk.",
    how: "A daily job collects papers; a pipeline writes a script, checks facts and layout, voices and animates it; a person approves it before it goes live.",
    tech: "React, Cloudflare Workers, D1, R2, Python, Manim, Kokoro",
    flow: [
      ["Collect", "GitHub Actions gathers, tags and embeds new papers once a day."],
      ["Make", "Script, fact check, voice, animation and a layout check."],
      ["Approve", "A person reviews every video before it is published."],
      ["Watch", "The browser ranks the feed and works offline."],
    ],
    choices: [
      ["Rank in the browser", "Fits a 10 ms server budget and keeps reading history private."],
      ["Voice before animation", "It is easier to fit a picture to a sentence than the reverse."],
      ["Check layouts with maths", "Comparing boxes finds overlapping text without rendering a frame."],
      ["Locked-down rendering", "Animation code runs inside its own Docker image."],
    ],
    results: [
      ["Videos to start with", "99"],
      ["Test functions", "about 600"],
      ["Running cost", "free plans only"],
    ],
    note: "Built with AI agents. The free demo server sleeps after 15 quiet minutes, so a first visit can take a minute.",
  },
];
