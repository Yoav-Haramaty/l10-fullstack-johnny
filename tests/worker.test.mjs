// Run: node --test tests/worker.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../worker/worker.js", import.meta.url), "utf8");
const { default: worker } = await import(
  "data:text/javascript;base64," + Buffer.from(src).toString("base64")
);
const ask = (query = "", init) => worker.fetch(new Request("https://kitchen.test/" + query, init));

test("each dish gets its own answer", async () => {
  const slips = await Promise.all([1, 2, 3].map(async (n) => (await ask("?dish=" + n)).json()));
  assert.deepEqual(slips.map((s) => s.nuts), [true, false, true]);
  assert.equal(new Set(slips.map((s) => s.answer)).size, 3);
});

test("the answer is JSON and readable from another site (CORS)", async () => {
  const res = await ask("?dish=1");
  assert.match(res.headers.get("content-type"), /application\/json/);
  assert.equal(res.headers.get("access-control-allow-origin"), "*");
});

test("unknown dishes get a 404 with a Hebrew error", async () => {
  for (const q of ["?dish=9", "?dish=", "?dish=constructor", "?dish=<script>"]) {
    const res = await ask(q);
    assert.equal(res.status, 404, q);
    assert.match((await res.json()).error, /אין מנה כזאת/);
  }
});

test("only questions are accepted", async () => {
  assert.equal((await ask("?dish=1", { method: "POST" })).status, 405);
});

test("the dining room does not know the answers", () => {
  const html = readFileSync(new URL("../site/index.html", import.meta.url), "utf8");
  for (const secret of ["פיסטוק", "קמח שקדים"]) assert.ok(!html.includes(secret), secret);
});
