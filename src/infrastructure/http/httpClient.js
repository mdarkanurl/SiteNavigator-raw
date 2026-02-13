import { sleep } from "../../shared/time.js";

function getDomainCookieBucket(state, url) {
  const host = new URL(url).hostname;
  if (!state.cookieJar.has(host)) {
    state.cookieJar.set(host, new Map());
  }
  return state.cookieJar.get(host);
}

function buildCookieHeader(state, url) {
  const host = new URL(url).hostname;
  const bucket = state.cookieJar.get(host);
  if (!bucket || bucket.size === 0) {
    return null;
  }
  return Array.from(bucket.entries())
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
}

function parseSetCookieValue(value) {
  const [pair] = value.split(";");
  const separatorIndex = pair.indexOf("=");
  if (separatorIndex <= 0) {
    return null;
  }
  const name = pair.slice(0, separatorIndex).trim();
  const cookieValue = pair.slice(separatorIndex + 1).trim();
  if (!name) {
    return null;
  }
  return { name, value: cookieValue };
}

function persistResponseCookies(state, url, headers) {
  const bucket = getDomainCookieBucket(state, url);
  const setCookies =
    typeof headers.getSetCookie === "function"
      ? headers.getSetCookie()
      : headers.get("set-cookie")
      ? [headers.get("set-cookie")]
      : [];

  for (const setCookie of setCookies) {
    const parsed = parseSetCookieValue(setCookie);
    if (parsed) {
      bucket.set(parsed.name, parsed.value);
    }
  }
}

export function createHttpClient() {
  return {
    async request(state, { method = "GET", url, body, headers = {} }) {
      const now = Date.now();
      const elapsed = now - state.lastRequestAt;
      const waitMs = Math.max(0, state.rateLimitMs - elapsed);
      if (waitMs > 0) {
        await sleep(waitMs);
      }

      const outboundHeaders = {
        "user-agent": state.userAgent,
        ...headers,
      };
      const cookieHeader = buildCookieHeader(state, url);
      if (cookieHeader) {
        outboundHeaders.cookie = cookieHeader;
      }

      let response;
      try {
        response = await fetch(url, {
          method,
          headers: outboundHeaders,
          body,
          redirect: "follow",
        });
      } catch (error) {
        throw new Error(`Network request failed: ${error.message}`);
      } finally {
        state.lastRequestAt = Date.now();
      }

      persistResponseCookies(state, url, response.headers);
      const contentType = response.headers.get("content-type") ?? "";
      const text = await response.text();

      return {
        finalUrl: response.url,
        status: response.status,
        ok: response.ok,
        contentType,
        body: text,
      };
    },
  };
}

