import assert from "node:assert/strict";
import { createStateStore } from "../src/application/stateStore.js";
import { createScraperEngine } from "../src/application/scraperEngine.js";

function createMockHttpClient() {
  return {
    async request(_state, { method = "GET", url }) {
      if (url === "https://example.com/") {
        return {
          finalUrl: url,
          status: 200,
          contentType: "text/html",
          body: `<html><body><a id="next" href="/next">Next</a></body></html>`,
        };
      }

      if (url === "https://example.com/next" && method === "GET") {
        return {
          finalUrl: url,
          status: 200,
          contentType: "text/html",
          body: "<html><body>Arrived</body></html>",
        };
      }

      throw new Error(`Unexpected URL ${url}`);
    },
  };
}

export async function runEngineClickTests() {
  const engine = createScraperEngine({
    stateStore: createStateStore(),
    httpClient: createMockHttpClient(),
  });

  await engine.navigate("https://example.com/");
  const result = await engine.clickOn("#next");

  assert.equal(result.url, "https://example.com/next");
  assert.equal(engine.status().historyCount, 1);
}

export async function runEngineCaptureTests() {
  const engine = createScraperEngine({
    stateStore: createStateStore(),
    httpClient: createMockHttpClient(),
  });

  await engine.navigate("https://example.com/");
  const captured = engine.capture("a");
  assert.equal(captured.count, 1);
  assert.match(captured.first, /id="next"/);
}
