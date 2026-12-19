import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const marker = readFileSync(new URL("./release.txt", import.meta.url), "utf8").trim();

export function createPilotServer(env = process.env) {
  const release = {
    marker,
    branch: env.RAILWAY_GIT_BRANCH ?? null,
    commit: env.RAILWAY_GIT_COMMIT_SHA ?? null,
  };

  return createServer((request, response) => {
    const body = request.method === "GET"
      ? { "/health": { status: "ok" }, "/release": release }[request.url]
      : undefined;
    response.writeHead(body ? 200 : 404, {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    });
    response.end(JSON.stringify(body ?? { error: "not_found" }));
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createPilotServer().listen(Number(process.env.PORT ?? 3000), "0.0.0.0");
}
