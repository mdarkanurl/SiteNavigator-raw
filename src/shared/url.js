export function resolveUrl(baseUrl, href) {
  return new URL(href, baseUrl).toString();
}

export function normalizeUrl(rawUrl) {
  try {
    return new URL(rawUrl).toString();
  } catch {
    throw new Error(`Invalid URL: ${rawUrl}`);
  }
}

