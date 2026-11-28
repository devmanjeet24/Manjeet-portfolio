"use client";

import { useEffect, type RefObject } from "react";

/**
 * On small screens, pin a bottom-sheet panel to the visual viewport so the
 * mobile keyboard does not cover the composer. Desktop is left alone.
 * Does not lock page scroll.
 */
export function useVisualViewportSheet(
  panel: RefObject<HTMLElement | null>,
  active: boolean,
) {
  useEffect(() => {
    if (!active) return;
    const el = panel.current;
    const vv = window.visualViewport;
    if (!el || !vv) return;

    const sync = () => {
      const mobile = window.matchMedia("(max-width: 767px)").matches;
      if (!mobile) {
        el.style.height = "";
        el.style.bottom = "";
        el.style.top = "";
        return;
      }
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      el.style.height = `${Math.round(vv.height)}px`;
      el.style.bottom = `${Math.round(inset)}px`;
      el.style.top = "auto";
    };

    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      el.style.height = "";
      el.style.bottom = "";
      el.style.top = "";
    };
  }, [active, panel]);
}
