export class NavigationEntry {
  constructor({ url, status, contentType, body, fetchedAt }) {
    this.url = url;
    this.status = status;
    this.contentType = contentType;
    this.body = body;
    this.fetchedAt = fetchedAt;
  }
}

export class AppState {
  constructor() {
    this.currentPage = null;
    this.history = [];
    this.userAgent = "site-nav/1.0 (+https://local.cli)";
    this.rateLimitMs = 0;
    this.lastRequestAt = 0;
    this.cookieJar = new Map();
  }
}

