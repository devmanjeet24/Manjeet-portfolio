/**
 * Slow, soft accent glows drifting behind the whole site (CSS only, transform animation).
 * Sits under the cursor spotlight and the film grain; frozen by the reduced-motion rule.
 */
export function AmbientBackground() {
  return (
    <div aria-hidden className="ambient">
      <span className="ambient-blob" />
      <span className="ambient-blob" />
      <span className="ambient-blob" />
    </div>
  );
}
