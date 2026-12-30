"use client";
import { useEffect } from "react";

/** Draws each line drawing once, as it comes into view. Without JS the drawings are simply there. */
export default function Draw() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.replace("wait", "draw");
      seen.unobserve(e.target);
    }), { threshold: 0.3 });
    document.querySelectorAll("[data-art]").forEach((el) => { el.classList.add("wait"); seen.observe(el); });
    return () => seen.disconnect();
  }, []);
  return null;
}
