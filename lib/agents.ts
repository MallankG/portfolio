// The four who build the page. Each has its own pointer, mark, way of moving and voice.
export type Agent = {
  name: string; role: string; colour: string;
  pointer: string; mark: string; // svg paths
  says: { come: string; type: string; drag: string };
  remarks: string[]; hello: string;
  move: "arc" | "grid" | "float" | "dash";
};

export const AGENTS: Agent[] = [
  { name: "Claude", role: "writer", colour: "#c65f36", move: "arc",
    pointer: "M3 3Q2 1.500 4 2L18 9.500Q20 11 17.500 11.500L12 13L9.500 19Q8.500 21 8 18.500Z",
    mark: "M6 1v10M1.700 3.500l8.600 5M1.700 8.500l8.600-5",
    says: { come: "on my way", type: "writing", drag: "placing" }, hello: "I'll write it",
    remarks: ["reads well", "checked it", "that's honest", "one more look"] },
  { name: "GPT", role: "planner", colour: "#1f7a62", move: "grid",
    pointer: "M2 2H17L12 7L20 15L15 20L7 12L2 17Z",
    mark: "M6 1l4.300 2.500v5L6 11 1.700 8.500v-5Z",
    says: { come: "next ticket", type: "drafting", drag: "slotting in" }, hello: "I've got the plan",
    remarks: ["on the grid", "ticket closed", "ship it", "as planned"] },
  { name: "Antigravity", role: "lifter", colour: "#4a63d8", move: "float",
    pointer: "M2 2L21 8L11 11L8 21Z",
    mark: "M6 11V2M2 6l4-4.500L10 6",
    says: { come: "floating over", type: "sketching", drag: "lifting" }, hello: "I'll lift",
    remarks: ["weightless", "soft landing", "up it goes", "light work"] },
  { name: "Cursor", role: "finisher", colour: "#6d6f77", move: "dash",
    pointer: "M2 2L18 16H10.500L14 22.500L10.500 24L7 17L2 21Z",
    mark: "M6 1v10M3.500 1h5M3.500 11h5",
    says: { come: "jumping", type: "autocompleting", drag: "snapping" }, hello: "tab, tab, tab",
    remarks: ["accepted", "tab", "done already", "lint clean"] },
];
