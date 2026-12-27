/** Stand-in hosts and paths used in `data/` until the real links exist. */
const PLACEHOLDER =
  /^https?:\/\/([^/]+\.)?example\.(com|org|net)(\/|$)|\/your-username(\/|$)/i;

/**
 * The URL, or undefined when it is missing or still a placeholder. Every project button goes
 * through this, so a stand-in link in the data files never reaches the page.
 */
export function realUrl(url: string | undefined): string | undefined {
  return url && !PLACEHOLDER.test(url) ? url : undefined;
}
