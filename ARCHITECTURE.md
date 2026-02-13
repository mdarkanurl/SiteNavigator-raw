# Architecture

## Overview

This project follows a clean architecture style for maintainability and extensibility.

## Layers

### `interfaces`

- File: `src/interfaces/cli/repl.js`
- Responsibilities:
- Interactive REPL loop.
- Command parsing and validation.
- Printing user-facing output.

### `application`

- Files:
- `src/application/scraperEngine.js`
- `src/application/stateStore.js`
- Responsibilities:
- Core use-cases (`navigate`, `show code`, `capture`, `click on`, `back`, `status`, `history`).
- Session state orchestration.

### `domain`

- File: `src/domain/models.js`
- Responsibilities:
- Domain entities and state models (`NavigationEntry`, `AppState`).

### `infrastructure`

- Files:
- `src/infrastructure/http/httpClient.js`
- `src/infrastructure/parser/htmlParser.js`
- Responsibilities:
- HTTP transport, redirect handling, cookie storage integration.
- HTML matching and extraction logic.

### `shared`

- Files:
- `src/shared/url.js`
- `src/shared/time.js`
- Responsibilities:
- URL normalization/resolution.
- Rate-limit utility (`sleep`).

## Current Design Choices

- HTTP: native `fetch` to minimize dependencies.
- Parser: lightweight selector engine supporting common selectors.
- Session: in-memory state for current process.

## Extension Points

- Replace parser adapter with `cheerio` for full CSS selector support.
- Add browser adapter (`playwright`) for dynamic JS-rendered pages.
- Add persistent state adapter (save/load cookies, history, settings).
- Add non-interactive batch/script mode via separate command interface.

