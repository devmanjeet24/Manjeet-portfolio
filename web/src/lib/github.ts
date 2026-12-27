import { cacheLife } from "next/cache";
import { profile } from "@/data/profile";

/**
 * Public GitHub numbers for the "Building in public" section. Read-only, no token, fetched on
 * the server and cached for an hour. Anything that fails or looks wrong returns `null`, and the
 * section then simply does not render. Only numbers, dates and language names are kept; nothing
 * from GitHub is ever rendered as markup.
 */

export interface ContributionDay {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  count: number;
  /** 0 (none) to 4 (most), as GitHub levels them. */
  level: 0 | 1 | 2 | 3 | 4;
}

export interface GithubActivity {
  username: string;
  profileUrl: string;
  repositories: number;
  commits: number;
  contributionsLastYear: number;
  topLanguage: string | null;
  days: ContributionDay[];
}

const GITHUB_HEADERS = { Accept: "application/vnd.github+json" } as const;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null;
const isCount = (v: unknown): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= 0 && v < 1_000_000;

async function getJson(url: string, headers?: HeadersInit): Promise<unknown> {
  const res = await fetch(url, {
    headers,
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

/** "https://github.com/name" -> "name". */
function usernameFromProfile(): string | null {
  const link = profile.socials.find((s) => s.icon === "github");
  const match = link?.url.match(/^https:\/\/github\.com\/([A-Za-z0-9-]{1,39})\/?$/);
  return match ? match[1] : null;
}

function parseDays(raw: unknown): ContributionDay[] {
  if (!isRecord(raw) || !Array.isArray(raw.contributions)) return [];
  const days: ContributionDay[] = [];
  for (const entry of raw.contributions) {
    if (!isRecord(entry)) continue;
    const { date, count, level } = entry;
    if (typeof date !== "string" || !ISO_DATE.test(date) || !isCount(count)) continue;
    const lvl = typeof level === "number" && level >= 0 && level <= 4 ? level : 0;
    days.push({ date, count, level: lvl as ContributionDay["level"] });
  }
  return days.sort((a, b) => a.date.localeCompare(b.date));
}

function topLanguage(raw: unknown): string | null {
  if (!Array.isArray(raw)) return null;
  const tally = new Map<string, number>();
  for (const repo of raw) {
    if (!isRecord(repo) || repo.fork === true) continue;
    const language = repo.language;
    if (typeof language !== "string" || !/^[\w+#. -]{1,30}$/.test(language)) continue;
    tally.set(language, (tally.get(language) ?? 0) + 1);
  }
  let best: string | null = null;
  let bestCount = 0;
  for (const [language, n] of tally) {
    if (n > bestCount) {
      best = language;
      bestCount = n;
    }
  }
  return best;
}

/**
 * The whole result is cached, a failure included. Caching only the requests is not enough: a
 * refused one (GitHub limits shared CI and hosting addresses) is never stored, which makes the
 * home page dynamic and stops the build.
 */
export async function getGithubActivity(): Promise<GithubActivity | null> {
  "use cache";
  const activity = await loadGithubActivity();
  if (activity) cacheLife("hours");
  else cacheLife("minutes"); // try again soon
  return activity;
}

async function loadGithubActivity(): Promise<GithubActivity | null> {
  const username = usernameFromProfile();
  if (!username) return null;
  try {
    const [user, commits, repos, calendar] = await Promise.all([
      getJson(`https://api.github.com/users/${username}`, GITHUB_HEADERS),
      getJson(
        `https://api.github.com/search/commits?q=author:${username}&per_page=1`,
        GITHUB_HEADERS,
      ),
      getJson(
        `https://api.github.com/users/${username}/repos?per_page=100&type=owner`,
        GITHUB_HEADERS,
      ),
      getJson(`https://github-contributions-api.jogruber.de/v4/${username}?y=last`),
    ]);

    const repositories = isRecord(user) ? user.public_repos : undefined;
    const commitCount = isRecord(commits) ? commits.total_count : undefined;
    const days = parseDays(calendar);
    if (!isCount(repositories) || !isCount(commitCount) || days.length < 28) return null;

    return {
      username,
      profileUrl: `https://github.com/${username}`,
      repositories,
      commits: commitCount,
      contributionsLastYear: days.reduce((sum, d) => sum + d.count, 0),
      topLanguage: topLanguage(repos),
      days,
    };
  } catch {
    return null;
  }
}
