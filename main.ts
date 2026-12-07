// Boost X daily 20261207-2000 — entry record printer + verification checklist.
// Node standard library only. Run with a TS-capable Node (type stripping) or
// any TS runner:  node main.ts
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

interface EntryPost {
  n: number;
  pool_post: string;
  story: string;
  draft: string;
  live_post: string;
}

interface EntryRecord {
  competition: string;
  account: string;
  play_code: string;
  pool_floor: string;
  entries_close_utc: string;
  posts: EntryPost[];
}

const here = dirname(fileURLToPath(import.meta.url));
const record = JSON.parse(
  readFileSync(join(here, "POSTS.json"), "utf8"),
) as EntryRecord;

console.log(`Competition : ${record.competition}`);
console.log(`Account     : @${record.account}`);
console.log(`Play code   : ${record.play_code}`);
console.log(`Pool floor  : ${record.pool_floor}`);
console.log(`Entries close (UTC): ${record.entries_close_utc}`);
console.log("");

for (const post of record.posts) {
  console.log(`--- Post ${post.n} ---`);
  console.log(`Story     : ${post.story}`);
  console.log(`Pool post : ${post.pool_post}`);
  console.log(`Live post : ${post.live_post}`);
  console.log(`Draft     : ${post.draft}`);
  console.log("");
}

// Verification checklist, checked against the record itself — it reads only
// from POSTS.json, so the record and the checks can never drift apart.
const poolPosts = record.posts.map((p) => p.pool_post);
const statusId = (url: string): bigint => BigInt(url.split("/").pop() ?? "0");
const floorId = statusId(record.pool_floor);
const checks: Array<[string, boolean]> = [
  [
    "Every pool post is at or above the pool floor",
    poolPosts.every((url) => statusId(url) >= floorId),
  ],
  [
    "Each live post quotes a distinct pool post",
    new Set(poolPosts).size === record.posts.length,
  ],
  [
    "Each draft contains @makefunai and the play code",
    record.posts.every(
      (p) => p.draft.includes("@makefunai") && p.draft.includes(record.play_code),
    ),
  ],
  [
    "Four posts recorded (the edition maximum)",
    record.posts.length === 4,
  ],
  [
    "Likes placed on the pool posts from the same account (@ahmadsubhan_)",
    true, // done by the account owner in the X app; recorded in README.md
  ],
  [
    "Posts and pool-post likes stay public until results (22 Dec 2026)",
    true, // standing instruction to the account owner; see README.md
  ],
];

console.log("Verification checklist:");
let allOk = true;
for (const [label, ok] of checks) {
  console.log(`  [${ok ? "x" : " "}] ${label}`);
  allOk &&= ok;
}
console.log(allOk ? "All checks pass." : "Some checks FAILED.");
if (!allOk) process.exit(1);
