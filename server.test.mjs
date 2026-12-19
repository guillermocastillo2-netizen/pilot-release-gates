import assert from "node:assert/strict";
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createPilotServer } from "./server.mjs";

test("the deployment identifies its commit and serves a health check", async (t) => {
  const commit = "1234567890123456789012345678901234567890";
  const server = createPilotServer({
    RAILWAY_GIT_BRANCH: "main",
    RAILWAY_GIT_COMMIT_SHA: commit,
  });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const url = `http://127.0.0.1:${server.address().port}`;
  const health = await fetch(`${url}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });

  const release = await fetch(`${url}/release`);
  const marker = readFileSync(new URL("./release.txt", import.meta.url), "utf8").trim();
  assert.match(marker, /^(baseline|candidate-[a-z0-9-]+)$/);
  assert.deepEqual(await release.json(), { marker, branch: "main", commit });
  assert.equal((await fetch(`${url}/missing`)).status, 404);
  assert.equal((await fetch(`${url}/release`, { method: "POST" })).status, 404);
});
