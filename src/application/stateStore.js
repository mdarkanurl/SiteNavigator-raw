import { AppState } from "../domain/models.js";

export function createStateStore() {
  const state = new AppState();

  return {
    getState() {
      return state;
    },
    pushPage(entry) {
      if (state.currentPage) {
        state.history.push(state.currentPage);
      }
      state.currentPage = entry;
    },
    popPage() {
      const previous = state.history.pop() ?? null;
      state.currentPage = previous;
      return previous;
    },
    setRateLimitMs(value) {
      state.rateLimitMs = Math.max(0, value);
    },
    setUserAgent(value) {
      if (value && value.trim()) {
        state.userAgent = value.trim();
      }
    },
  };
}

