"use client";

import { useEffect, type RefObject } from "react";

/** Writes the sheet's inline position. A plain helper, so the hook never mutates its argument directly. */
function setSheetStyle(el: HTMLElement, height: string, bottom: string, top: string) {
  el.style.height = height;
  el.style.bottom = bottom;
  el.style.top = top;
}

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
        setSheetStyle(el, "", "", "");
        return;
      }
      const inset = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      setSheetStyle(el, `${Math.round(vv.height)}px`, `${Math.round(inset)}px`, "auto");
    };

    sync();
    vv.addEventListener("resize", sync);
    vv.addEventListener("scroll", sync);
    window.addEventListener("resize", sync);
    return () => {
      vv.removeEventListener("resize", sync);
      vv.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      setSheetStyle(el, "", "", "");
    };
  }, [active, panel]);
}
