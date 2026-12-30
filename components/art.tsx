// The four builders as single-weight line drawings, each making one thing. Shapes with `a` take the accent.
// Every shape has pathLength 1 so CSS can draw it in once (see globals.css).
type Shape = [d: string, accent?: boolean];
const circle = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const move = (dx: number, dy: number, shapes: Shape[]) => ({ dx, dy, shapes });

// Each pet stands on y = 0 and faces right.
const owl: Shape[] = [
  ["M-20-8c-6-12-6-30 0-40l-2-16 12 8c6-3 14-3 20 0l12-8-2 16c6 10 6 28 0 40-8 10-32 10-40 0z"],
  [circle(-9, -42, 8)], [circle(9, -42, 8)], [circle(-8, -42, 1.5)], [circle(8, -42, 1.5)],
  ["M-3-33l3 5 3-5", true], ["M-20-30c6 4 9 12 8 20"], ["M-8 0v-6M8 0v-6"],
];
const beaver: Shape[] = [
  ["M-16-4c-8-14-4-34 8-40h18c10 8 12 28 4 40z"], ["M-12-46c0-10 6-16 14-16s14 6 14 16"], ["M-16-46h36", true], ["M-8-54c2-4 6-7 10-7", true],
  [circle(8, -38, 1.5)], ["M14-32h5v6h-5z"], ["M-16-6c-14-6-24-2-24 4s14 8 26 3"], ["M8-20l14-4"], ["M22-24l12-24", true], ["M27-52l14 8-5 8-14-8z", true], ["M-8 0h8M6 0h8"],
];
const pecker: Shape[] = [
  ["M-12-12c-6-14-2-32 10-38 0-10 10-16 18-10 6 4 6 12 2 18 4 14-2 30-14 34z"], ["M18-54l22 5-22 4"], ["M0-62c2-8 10-10 16-5", true], [circle(9, -53, 1.5)],
  ["M-6-38c8 4 8 16 2 22"], ["M-10-12l-12 14"], ["M2-8v8h8M-6-10v10h-6"],
];
const jelly: Shape[] = [
  ["M-24-30c0-42 48-42 48 0-8 6-40 6-48 0z"], [circle(-8, -40, 1.5)], [circle(8, -40, 1.5)], ["M-4-33c2 3 6 3 8 0", true],
  ["M-16-27c-6 10 6 14 0 25"], ["M-5-26c-6 10 6 16 0 28"], ["M6-26c-6 10 6 14 0 24"], ["M17-27c-6 8 6 14 0 24"],
];

const SCENES = {
  // all four putting up a window
  hero: { box: "0 0 520 190", parts: [
    move(44, 184, owl),
    move(128, 184, beaver),
    move(0, 0, [["M192 36h190v148H192z"], ["M192 62h190"], [circle(206, 49, 3)], [circle(218, 49, 3)], [circle(230, 49, 3)], ["M212 88h96", true], ["M212 108h148M212 124h122"], ["M212 146h60v20h-60z", true], ["M0 184h520"]]),
    move(420, 176, pecker),
    move(470, 96, jelly),
  ] },
  work: { box: "0 0 180 130", parts: [move(46, 124, beaver), move(0, 0, [["M108 124V46h62v78"], ["M108 68h62"], ["M118 86h40M118 100h28", true], ["M0 124h180"]])] },
  experience: { box: "0 0 180 130", parts: [move(40, 124, owl), move(0, 0, [["M78 124V94h92v30"], ["M96 94V58h56v36"], ["M108 70h30M108 80h18", true], ["M0 124h180"]])] },
  research: { box: "0 0 180 130", parts: [move(44, 120, pecker), move(0, 0, [["M92 124V20h16v104"], ["M118 124h54v-14h-48v-14h44V82h-50z"], ["M128 89h16M134 103h20M126 117h18", true], ["M0 124h180"]])] },
  life: { box: "0 0 180 130", parts: [move(36, 80, jelly), move(0, 0, [["M62 124l36-62 22 38 14-22 30 46"], ["M88 79l10-6 8 8", true], [circle(32, 112, 11)], ["M26 108l6-4 6 4-2 8h-8z", true], ["M150 40v-24l18-4v24"], [circle(145, 40, 5), true], [circle(163, 36, 5), true], ["M0 124h180"]])] },
};

export default function Art({ scene }: { scene: keyof typeof SCENES }) {
  const { box, parts } = SCENES[scene];
  let n = 0;
  return (
    <svg className={`art art-${scene}`} viewBox={box} aria-hidden="true" data-art>
      {parts.map((part, i) => (
        <g key={i} transform={`translate(${part.dx} ${part.dy})`}>
          {part.shapes.map(([d, accent]) => (
            <path key={d} d={d} pathLength={1} className={accent ? "a" : undefined} style={{ animationDelay: `${n++ * 45}ms` }} />
          ))}
        </g>
      ))}
    </svg>
  );
}
