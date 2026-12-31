/** A ridge line: the peak already climbed, and the one still to do. */
export function Trail() {
  return (
    <div className="card trail">
      <h3>Hiking</h3>
      <p>Point Dume and Sandstone Peak are done, Eagle Peak is next, and Half Dome is the big one.</p>
      <svg viewBox="0 0 800 210" role="img" aria-label="A trail line: Point Dume and Sandstone Peak climbed, Eagle Peak next, Half Dome the goal">
        <path className="ground" d="M0 190 L45 162 L95 158 L125 178 L200 105 L235 122 L275 112 L340 170 L425 98 L470 150 L500 178 L560 130 C575 60 615 30 660 34 C692 38 704 60 706 86 L712 176 L760 168 L800 186" pathLength="1" />
        <path className="route" d="M70 160 C100 190 170 160 200 105 C250 200 360 180 425 98 C470 200 560 120 650 34" />
        <circle className="done" cx="70" cy="160" r="7" />
        <circle className="done" cx="200" cy="105" r="7" />
        <circle className="next" cx="425" cy="98" r="7" />
        <path className="flag" d="M660 34V6l26 8-26 9" />
        <text x="70" y="136" textAnchor="middle">Point Dume</text>
        <text x="70" y="118" textAnchor="middle" className="small">done</text>
        <text x="200" y="80" textAnchor="middle">Sandstone Peak</text>
        <text x="200" y="62" textAnchor="middle" className="small">done, 3,111 ft</text>
        <text x="425" y="74" textAnchor="middle">Eagle Peak</text>
        <text x="425" y="56" textAnchor="middle" className="small">next up</text>
        <text x="702" y="24">Half Dome</text>
        <text x="702" y="44" className="small">the goal</text>
      </svg>
    </div>
  );
}

export const Sport = () => (
  <div className="card sport">
    <h3>Sports</h3>
    <p>Cricket, and pretty much everything else.</p>
    <svg viewBox="0 0 320 110" aria-hidden="true">
      <path className="pitch" d="M6 100H314M276 100V62M287 100V62M298 100V62M274 62h26" />
      <path className="flight" d="M14 40 Q90 -6 170 96 Q220 46 280 72" />
      <circle className="ball" r="7" />
    </svg>
  </div>
);
