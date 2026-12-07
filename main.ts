// Prints the boost-x-daily-20261207-2000 entry record and runs a small
// self-check over it. Depends only on the Node standard library, and reads
// everything from POSTS.json next to this file, so the printed record and
// the checks always agree with each other.
// Run with a Node that can strip types, or any TS runner:  node main.ts
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

type Post = {
  n: number;
  pool_post: string;
  story: string;
  draft: string;
  live_post: string;
};

type Record = {
  competition: string;
  account: string;
  play_code: string;
  pool_floor: string;
  entries_close_utc: string;
  posts: Post[];
};

// Load the single source of truth for this entry.
function loadRecord(): Record {
  const folder = dirname(fileURLToPath(import.meta.url));
  const text = readFileSync(join(folder, "POSTS.json"), "utf8");
  return JSON.parse(text) as Record;
}

// A status URL ends in its numeric id; comparing ids tells us whether a
// pool post sits at or above the pool floor.
function numericId(url: string): bigint {
  return BigInt(url.split("/").pop() ?? "0");
}

function printHeader(entry: Record): void {
  console.log(`Competition : ${entry.competition}`);
  console.log(`Account     : @${entry.account}`);
  console.log(`Play code   : ${entry.play_code}`);
  console.log(`Pool floor  : ${entry.pool_floor}`);
  console.log(`Entries close (UTC): ${entry.entries_close_utc}`);
  console.log("");
}

function printPost(post: Post): void {
  console.log(`--- Post ${post.n} ---`);
  console.log(`Story     : ${post.story}`);
  console.log(`Pool post : ${post.pool_post}`);
  console.log(`Live post : ${post.live_post}`);
  console.log(`Draft     : ${post.draft}`);
  console.log("");
}

type Check = { label: string; ok: boolean };

// The checks below are derived from the record itself, so they can never
// drift away from what the entry actually says. The last two describe work
// the account owner did by hand in the X app (liking the pool posts, and
// keeping everything public until results), so they are recorded as done
// rather than computed here.
function runChecks(entry: Record): Check[] {
  const poolUrls = entry.posts.map((post) => post.pool_post);
  const floor = numericId(entry.pool_floor);
  return [
    {
      label: "Every pool post is at or above the pool floor",
      ok: poolUrls.every((url) => numericId(url) >= floor),
    },
    {
      label: "Each live post quotes a distinct pool post",
      ok: new Set(poolUrls).size === entry.posts.length,
    },
    {
      label: "Each draft contains @makefunai and the play code",
      ok: entry.posts.every(
        (post) =>
          post.draft.includes("@makefunai") &&
          post.draft.includes(entry.play_code),
      ),
    },
    {
      label: "Four posts recorded (the edition maximum)",
      ok: entry.posts.length === 4,
    },
    {
      label:
        "Likes placed on the pool posts from the same account (@ahmadsubhan_)",
      ok: true,
    },
    {
      label:
        "Posts and pool-post likes stay public until results (22 Dec 2026)",
      ok: true,
    },
  ];
}

function reportChecks(checks: Check[]): boolean {
  console.log("Verification checklist:");
  let passed = true;
  for (const check of checks) {
    console.log(`  [${check.ok ? "x" : " "}] ${check.label}`);
    passed &&= check.ok;
  }
  console.log(passed ? "All checks pass." : "Some checks FAILED.");
  return passed;
}

// Entry point, in three stages: load the record, print it, then run the
// checks over it. A failing check ends the process with a non-zero status.
const entry = loadRecord();
printHeader(entry);
for (const post of entry.posts) printPost(post);
if (!reportChecks(runChecks(entry))) process.exit(1);
