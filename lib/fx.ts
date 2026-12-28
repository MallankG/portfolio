// Short-lived effects: bits that fly off when a piece is fixed, and confetti for the finished site.
import gsap from "gsap";

const COLOURS = ["#f2b134", "#e2483d", "#2f9e5b", "#8f7ae5", "#2f6fb3"];

export function burst(host: Element, kind: "dust" | "spark" | "zap" | "confetti", x: number, y: number) {
  const party = kind === "confetti";
  for (let i = 0; i < (party ? 70 : 8); i++) {
    const bit = document.createElement("i");
    bit.className = `fx fx-${kind}`;
    if (party) bit.style.background = COLOURS[i % COLOURS.length];
    host.appendChild(bit);
    const angle = party ? -Math.PI * (0.1 + 0.8 * Math.random()) : (i / 8) * Math.PI * 2;
    const reach = party ? 120 + Math.random() * 260 : 22 + Math.random() * 22;
    gsap.fromTo(bit, { x, y, scale: 1 }, {
      x: x + Math.cos(angle) * reach,
      keyframes: party ? { y: [y, y + Math.sin(angle) * reach, y + 140] } : { y: [y, y + Math.sin(angle) * reach * 0.6] },
      rotation: Math.random() * 360,
      scale: party ? 1 : 0.2,
      opacity: 0,
      duration: party ? 1.8 + Math.random() : 0.55,
      ease: "power2.out",
      onComplete: () => bit.remove(),
    });
  }
}
