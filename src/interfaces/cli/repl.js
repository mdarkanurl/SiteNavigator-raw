import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { createStateStore } from "../../application/stateStore.js";
import { createScraperEngine } from "../../application/scraperEngine.js";
import { createHttpClient } from "../../infrastructure/http/httpClient.js";

function createCommandRouter(engine) {
  return async function run(commandLine) {
    const raw = commandLine.trim();
    if (!raw) {
      return { type: "noop" };
    }

    if (raw === "help") {
      return {
        type: "text",
        text: [
          "Commands:",
          "  navigate <url>",
          "  show code",
          "  capture <css_selector>",
          "  click on <css_selector>",
          "  back",
          "  history",
          "  status",
          "  set ua <user_agent>",
          "  set rate-limit <ms>",
          "  help",
          "  exit",
        ].join("\n"),
      };
    }

    if (raw === "show code") {
      return { type: "text", text: engine.showCode() };
    }

    if (raw === "back") {
      const page = engine.back();
      return { type: "text", text: `Back to ${page.url} (${page.status})` };
    }

    if (raw === "history") {
      const items = engine.history();
      if (items.length === 0) {
        return { type: "text", text: "History is empty." };
      }
      const lines = items.map(
        (item) => `${item.index + 1}. [${item.status}] ${item.url} (${item.fetchedAt})`
      );
      return { type: "text", text: lines.join("\n") };
    }

    if (raw === "status") {
      const status = engine.status();
      const cookieSummary =
        status.cookiesByDomain.length === 0
          ? "none"
          : status.cookiesByDomain
              .map((item) => `${item.domain}:${item.count}`)
              .join(", ");
      return {
        type: "text",
        text: [
          `URL: ${status.currentUrl ?? "none"}`,
          `HTTP: ${status.status ?? "none"}`,
          `Content-Type: ${status.contentType ?? "none"}`,
          `History: ${status.historyCount}`,
          `Cookies: ${cookieSummary}`,
        ].join("\n"),
      };
    }

    if (raw === "exit" || raw === "quit") {
      return { type: "exit" };
    }

    if (raw.startsWith("navigate ")) {
      const url = raw.slice("navigate ".length).trim();
      const entry = await engine.navigate(url);
      return {
        type: "text",
        text: `Navigated: ${entry.url} (${entry.status}, ${entry.contentType || "unknown"})`,
      };
    }

    if (raw.startsWith("capture ")) {
      const selector = raw.slice("capture ".length).trim();
      const result = engine.capture(selector);
      if (!result.first) {
        return { type: "text", text: "No match found." };
      }
      return {
        type: "text",
        text: `Matches: ${result.count}\n${result.first}`,
      };
    }

    if (raw.startsWith("click on ")) {
      const selector = raw.slice("click on ".length).trim();
      const entry = await engine.clickOn(selector);
      return {
        type: "text",
        text: `Clicked and navigated: ${entry.url} (${entry.status})`,
      };
    }

    if (raw.startsWith("set ua ")) {
      const ua = raw.slice("set ua ".length).trim();
      engine.setUserAgent(ua);
      return { type: "text", text: `User-Agent updated.` };
    }

    if (raw.startsWith("set rate-limit ")) {
      const value = raw.slice("set rate-limit ".length).trim();
      const ms = Number(value);
      if (!Number.isFinite(ms) || ms < 0) {
        throw new Error("Rate limit must be a non-negative number.");
      }
      engine.setRateLimit(ms);
      return { type: "text", text: `Rate limit set to ${ms}ms.` };
    }

    throw new Error("Unknown command. Run: help");
  };
}

export function createCli() {
  const stateStore = createStateStore();
  const httpClient = createHttpClient();
  const engine = createScraperEngine({ stateStore, httpClient });
  const runCommand = createCommandRouter(engine);

  return {
    async start() {
      const rl = readline.createInterface({ input, output });
      console.log("site-nav CLI. Type `help` for commands.");

      try {
        while (true) {
          const line = await rl.question("site-nav> ");
          try {
            const result = await runCommand(line);
            if (result.type === "exit") {
              break;
            }
            if (result.type === "text") {
              console.log(result.text);
            }
          } catch (error) {
            console.error(`Error: ${error.message}`);
          }
        }
      } finally {
        rl.close();
      }
    },
  };
}

