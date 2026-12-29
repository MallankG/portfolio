// Screenshots and launch art from the project repos (all public). Imported so the path works under any base path.
import agentwidget from "@/assets/shots/agentwidget.webp";
import juno from "@/assets/shots/juno.webp";
import memory from "@/assets/shots/memory.webp";
import relay from "@/assets/shots/relay.webp";
import scrollxiv from "@/assets/shots/scrollxiv.webp";

export const SHOTS = {
  "memory-aware": { img: memory, alt: "The memory-aware status page listing waiting requests and why each one waits" },
  AgentWidget: { img: agentwidget, alt: "AgentWidget's desktop pets asking to allow a command" },
  ScrollXiv: { img: scrollxiv, alt: "ScrollXiv on a phone: animated paper explainers, their sources and search" },
  Juno: { img: juno, alt: "Juno's launch card: a personal assistant that gets to know you" },
  Relay: { img: relay, alt: "Relay's launch card: care, coordinated" },
};
