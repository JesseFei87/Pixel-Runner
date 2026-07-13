import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  return worker.fetch(
    new Request("https://pixel-runner.openai.site/", { headers: { accept: "text/html", host: "pixel-runner.openai.site", "x-forwarded-host": "attacker.example" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the finished Pixel Runner experience", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
  const html = await response.text();
  assert.match(html, /<title>Pixel Runner — Run Fast\. Jump Higher\.<\/title>/i);
  assert.match(html, /PIXEL RUNNER/);
  assert.match(html, /PLAY IN BROWSER/);
  assert.match(html, /FINAL ENCOUNTER/);
  assert.match(html, /src="\/pixel-runner\.html"/);
  assert.match(html, /content="https:\/\/pixel-runner\.openai\.site\/og\.png"/);
  assert.doesNotMatch(html, /attacker\.example/);
  assert.doesNotMatch(html, /codex-preview|Your site is taking shape|react-loading-skeleton/i);
});

test("ships the real game, music, social card, and reduced-motion CSS", async () => {
  const [game, music, css, page] = await Promise.all([
    readFile(new URL("../public/pixel-runner.html", import.meta.url), "utf8"),
    readFile(new URL("../public/pixel-runner-music.js", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    access(new URL("../public/og.png", import.meta.url)),
    ...["green-plains", "mushroom-hills", "sky-bridges", "cave-depths", "boss-run", "final-boss"].map((name) =>
      access(new URL(`../public/gameplay-${name}.png`, import.meta.url)),
    ),
  ]);
  assert.match(game, /<canvas id="game" width="960" height="600"><\/canvas>/);
  assert.match(game, /pixel-runner-music\.js/);
  assert.match(music, /PixelRunnerMusic/);
  assert.match(css, /prefers-reduced-motion:reduce/);
  assert.match(css, /any-pointer:coarse/);
  assert.match(page, /onPointerCancel/);
  assert.match(page, /visibilitychange/);
});
