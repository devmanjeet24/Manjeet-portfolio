/**
 * Coordinates the first-visit preloader with the hero:
 * - the hero reports when the particle portrait is on screen (`markPortraitReady`),
 * - the preloader waits for that, lifts, and then releases the hero intro (`markIntroDone`).
 * Pages without a preloader (repeat visit, reduced motion, other routes) release at once.
 */

/** sessionStorage key: set once the preloader has played in this tab. */
export const PRELOADER_SEEN_KEY = "portfolio:preloader-seen";

/**
 * Runs before first paint (inline in <head>): marks <html data-preloader="skip"> when the
 * preloader must not show, so it never flashes on repeat visits or with reduced motion.
 */
export const PRELOADER_INLINE_SCRIPT = `try{var d=document.documentElement;if(sessionStorage.getItem(${JSON.stringify(
  PRELOADER_SEEN_KEY,
)})||matchMedia("(prefers-reduced-motion: reduce)").matches)d.dataset.preloader="skip";else d.dataset.preloader="show"}catch(e){document.documentElement.dataset.preloader="skip"}`;

type Listener = () => void;

function signal() {
  let fired = false;
  const listeners = new Set<Listener>();
  return {
    fire() {
      if (fired) return;
      fired = true;
      listeners.forEach((l) => l());
      listeners.clear();
    },
    /** Runs `listener` now if already fired, otherwise once when it fires. Returns an unsubscribe. */
    on(listener: Listener): () => void {
      if (fired) {
        listener();
        return () => {};
      }
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    get fired() {
      return fired;
    },
  };
}

const portraitReady = signal();
const introDone = signal();

export const markPortraitReady = () => portraitReady.fire();
export const onPortraitReady = (l: Listener) => portraitReady.on(l);

export const markIntroDone = () => introDone.fire();
export const onIntroDone = (l: Listener) => introDone.on(l);

/** True when this page load shows the preloader (decided by the inline script). */
export function preloaderWillShow(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.dataset.preloader === "show"
  );
}
