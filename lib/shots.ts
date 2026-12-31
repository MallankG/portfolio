// Screenshots and launch art from the project repos (all public). Imported so the path works under any base path.
import agentwidget from "@/assets/shots/agentwidget.webp";
import juno from "@/assets/shots/juno.webp";
import latency from "@/assets/shots/latency.webp";
import quantbench from "@/assets/shots/quantbench.webp";
import memory from "@/assets/shots/memory.webp";
import trojan from "@/assets/shots/trojan.webp";
import tracelayer from "@/assets/shots/tracelayer.webp";
import relay from "@/assets/shots/relay.webp";
import scrollxiv from "@/assets/shots/scrollxiv.webp";
import wayfare from "@/assets/shots/wayfare.webp";
import upscore from "@/assets/shots/upscore.webp";
import learning from "@/assets/shots/learning.webp";

export const SHOTS = {
  LatencyEngine: { img: latency, alt: "LatencyEngine in the browser: order book, price chart, trades and an order form" },
  QuantBench: { img: quantbench, alt: "QuantBench's front page: a mark for every test above a map of how data flows" },
  "Trojan Connect": { img: trojan, alt: "Trojan Connect's event planner with next steps, deadlines and the booking assistant" },
  TraceLayer: { img: tracelayer, alt: "TraceLayer's landing page: see the whole path, trust every number" },
  "memory-aware": { img: memory, alt: "The memory-aware status page listing waiting requests and why each one waits" },
  AgentWidget: { img: agentwidget, alt: "AgentWidget's desktop pets asking to allow a command" },
  ScrollXiv: { img: scrollxiv, alt: "ScrollXiv on a phone: animated paper explainers, their sources and search" },
  Juno: { img: juno, alt: "Juno's launch card: a personal assistant that gets to know you" },
  Wayfare: { img: wayfare, alt: "Wayfare's front page: a group chat asking who will plan a trip" },
  Upscore: { img: upscore, alt: "The dated payment plan Upscore computes for a demo user" },
  "Learning How to Ask": { img: learning, alt: "Chart of the small reproduction: GRPO finished ahead of BluePen on both tasks" },
  Relay: { img: relay, alt: "Relay's launch card: care, coordinated" },
};
