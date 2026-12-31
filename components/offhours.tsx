/** A ridge line: the peak already climbed, and the one still to do. */
export function Trail() {
  return (
    <div className="card trail">
      <h3>Hiking</h3>
      <p>I love it. Sandstone Peak is done, the list of treks is long, and Half Dome is the big one.</p>
      <svg viewBox="0 0 800 210" role="img" aria-label="A trail line from Sandstone Peak, climbed, up to Half Dome, the goal">
        <path className="ground" d="M0 190 L70 160 L120 172 L200 105 L235 122 L275 112 L340 170 L430 150 L500 178 L560 130 C575 60 615 30 660 34 C692 38 704 60 706 86 L712 176 L760 168 L800 186" pathLength="1" />
        <path className="route" d="M200 105 C280 200 420 195 500 178 C560 160 570 90 650 34" />
        <circle className="done" cx="200" cy="105" r="7" />
        <path className="flag" d="M660 34V6l26 8-26 9" />
        <text x="200" y="80" textAnchor="middle">Sandstone Peak, 3,111 ft</text>
        <text x="200" y="62" textAnchor="middle" className="small">climbed</text>
        <text x="545" y="30" textAnchor="end">Half Dome, Yosemite</text>
        <text x="545" y="50" textAnchor="end" className="small">the goal</text>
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
