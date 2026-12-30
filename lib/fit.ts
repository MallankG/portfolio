// Make each screen fit the window, then pin it. A screen still too tall (phones) scrolls until its end, then pins.
export function fit() {
  const run = () => {
    const nav = document.querySelector<HTMLElement>(".bar")?.offsetHeight ?? 0;
    const room = window.innerHeight - nav;
    const floor = window.innerWidth > 900 ? 0.68 : 0.9; // never shrink text past this
    document.querySelectorAll<HTMLElement>(".frame").forEach((frame) => {
      const stage = frame.querySelector<HTMLElement>(".stage")!;
      stage.style.zoom = "";
      let zoom = 1;
      for (let i = 0; i < 6 && frame.offsetHeight > room + 1 && zoom > floor; i++) {
        zoom = Math.max(floor, zoom * Math.max(0.9, room / frame.offsetHeight));
        stage.style.zoom = String(zoom);
      }
      frame.style.top = `${Math.min(nav, window.innerHeight - frame.offsetHeight)}px`;
    });
  };
  run();
  document.fonts.ready.then(run);
  window.addEventListener("resize", run);
  return () => window.removeEventListener("resize", run);
}
