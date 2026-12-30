"use client";

export default function Theme() {
  const flip = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    localStorage.setItem("theme", next);
  };
  return (
    <button type="button" className="theme" onClick={flip} aria-label="Switch between light and dark">
      <span className="to-light">Light</span>
      <span className="to-dark">Dark</span>
    </button>
  );
}
