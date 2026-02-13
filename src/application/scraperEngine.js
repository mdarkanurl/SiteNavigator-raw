import { NavigationEntry } from "../domain/models.js";
import { normalizeUrl, resolveUrl } from "../shared/url.js";
import {
  extractFirst,
  extractFormFields,
  findMatches,
  parseFirstTag,
} from "../infrastructure/parser/htmlParser.js";

function ensureHtmlPage(page) {
  if (!page) {
    throw new Error("No current page. Use: navigate <url>");
  }
  if (!page.contentType.toLowerCase().includes("html")) {
    throw new Error(
      `Current page is not HTML (content-type: ${page.contentType || "unknown"})`
    );
  }
}

export function createScraperEngine({ stateStore, httpClient }) {
  async function fetchAndSet(url, request = {}) {
    const state = stateStore.getState();
    const normalized = normalizeUrl(url);
    const response = await httpClient.request(state, {
      method: request.method ?? "GET",
      url: normalized,
      body: request.body,
      headers: request.headers,
    });

    const entry = new NavigationEntry({
      url: response.finalUrl,
      status: response.status,
      contentType: response.contentType,
      body: response.body,
      fetchedAt: new Date().toISOString(),
    });
    stateStore.pushPage(entry);
    return entry;
  }

  return {
    async navigate(url) {
      return fetchAndSet(url);
    },

    showCode() {
      const page = stateStore.getState().currentPage;
      ensureHtmlPage(page);
      return page.body;
    },

    capture(selector) {
      const page = stateStore.getState().currentPage;
      ensureHtmlPage(page);
      const matches = findMatches(page.body, selector);
      return {
        count: matches.length,
        first: matches[0]?.outerHTML ?? null,
      };
    },

    async clickOn(selector) {
      const state = stateStore.getState();
      const page = state.currentPage;
      ensureHtmlPage(page);
      const match = extractFirst(page.body, selector);
      if (!match) {
        throw new Error(`No element matched selector: ${selector}`);
      }

      const tag = parseFirstTag(match.outerHTML);
      if (!tag) {
        throw new Error("Matched element could not be parsed.");
      }

      if (tag.tagName === "a") {
        const href = tag.attributes.href;
        if (!href) {
          throw new Error("Anchor has no href.");
        }
        const nextUrl = resolveUrl(page.url, href);
        return fetchAndSet(nextUrl);
      }

      if (tag.tagName === "form") {
        const method = (tag.attributes.method ?? "GET").toUpperCase();
        const action = tag.attributes.action ?? page.url;
        const formUrl = resolveUrl(page.url, action);
        const fields = extractFormFields(match.outerHTML);
        const encoded = new URLSearchParams(
          fields.map((field) => [field.name, field.value])
        ).toString();

        if (method === "GET") {
          const withQuery = encoded
            ? `${formUrl}${formUrl.includes("?") ? "&" : "?"}${encoded}`
            : formUrl;
          return fetchAndSet(withQuery, { method: "GET" });
        }

        return fetchAndSet(formUrl, {
          method: "POST",
          body: encoded,
          headers: { "content-type": "application/x-www-form-urlencoded" },
        });
      }

      throw new Error(
        `Click simulation supports <a> and <form>. Matched: <${tag.tagName}>`
      );
    },

    back() {
      const previous = stateStore.popPage();
      if (!previous) {
        throw new Error("No previous page in history.");
      }
      return previous;
    },

    status() {
      const state = stateStore.getState();
      return {
        currentUrl: state.currentPage?.url ?? null,
        status: state.currentPage?.status ?? null,
        contentType: state.currentPage?.contentType ?? null,
        historyCount: state.history.length,
        cookiesByDomain: Array.from(state.cookieJar.entries()).map(
          ([domain, cookies]) => ({
            domain,
            count: cookies.size,
          })
        ),
      };
    },

    history() {
      return stateStore.getState().history.map((page, index) => ({
        index,
        url: page.url,
        status: page.status,
        fetchedAt: page.fetchedAt,
      }));
    },

    setRateLimit(ms) {
      stateStore.setRateLimitMs(ms);
    },

    setUserAgent(userAgent) {
      stateStore.setUserAgent(userAgent);
    },
  };
}

