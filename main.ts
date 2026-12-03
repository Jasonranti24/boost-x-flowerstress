// Entry program for a make.fun boost-posts bounty (Node 22, standard library only).
// The entry is the X posts themselves: POSTS.json at the repository root lists their
// addresses. This program reads that file, checks every address is a well-formed
// https://x.com/<handle>/status/<id> link, and copies it to the output directory,
// where the house reads it. Nothing this program writes is scored.
//
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR stand in
// for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_FILE = 'POSTS.json';

const POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/[0-9]+$/;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });

let raw: string;
try {
  raw = readFileSync(join(BOT_DIR, POSTS_FILE), 'utf8');
} catch (err) {
  fail(`${POSTS_FILE} could not be read from ${BOT_DIR}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`${POSTS_FILE} is not valid JSON: ${(err as Error).message}`);
}

if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { posts?: unknown }).posts)) {
  fail(`${POSTS_FILE} must be an object with a "posts" array.`);
}
const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length < 1 || posts.length > 4) {
  fail(`${POSTS_FILE} must list between 1 and 4 posts, found ${posts.length}.`);
}
for (const post of posts) {
  if (typeof post !== 'string' || !POST_URL.test(post)) {
    fail(`${POSTS_FILE} holds an address that is not a plain x.com post link: ${String(post)}`);
  }
}

try {
  copyFileSync(join(BOT_DIR, POSTS_FILE), join(OUTPUT_DIR, POSTS_FILE));
} catch (err) {
  fail(`${POSTS_FILE} could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
}

console.log(`OK: ${posts.length} post address(es) handed in.`);
