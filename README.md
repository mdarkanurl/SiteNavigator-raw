# site-nav

CLI-based web scraper with interactive navigation and content extraction.

## What It Does

- Navigate to pages from a terminal REPL.
- Show full HTML of the current page.
- Capture HTML by CSS selector.
- Simulate clicks on links and forms.
- Track history, current status, cookies, and session settings.

## Commands

- `navigate <url>`: Load a new page and set it as current.
- `show code`: Print full HTML of current page.
- `capture <css_selector>`: Return first matching HTML snippet and total match count.
- `click on <css_selector>`: Simulate click behavior.
- `back`: Return to previous page in history.
- `history`: Show visited pages in this session.
- `status`: Show current URL, HTTP status, content type, history size, cookie summary.
- `set ua <user_agent>`: Set User-Agent header for requests.
- `set rate-limit <ms>`: Set delay between requests.
- `help`: Show command list.
- `exit`: Quit CLI.

## Supported Selector Types

Current parser supports:

- `tag`
- `.class`
- `#id`
- `tag.class`
- `[attr]`
- `[attr=value]`

It does not yet support full CSS combinators or pseudo selectors.

## Click Semantics

- Clicking `<a>` follows its `href` (relative URLs resolved against current page URL).
- Clicking `<form>` submits available `<input name=...>` fields:
- `GET` forms append query params.
- `POST` forms send `application/x-www-form-urlencoded` body.
- Other element types return an error for explicit behavior.

## Architecture

Clean separation by layer:

- `src/interfaces`: CLI and command parsing.
- `src/application`: scraper use-cases and state orchestration.
- `src/infrastructure`: HTTP and HTML parser adapters.
- `src/domain`: core state and models.
- `src/shared`: utility functions.

### State Model

Session state includes:

- `currentPage`
- `history`
- `cookieJar` (domain-scoped)
- `userAgent`
- `rateLimitMs`
- `lastRequestAt`

## Project Structure

```text
src/
  index.js
  domain/
    models.js
  application/
    scraperEngine.js
    stateStore.js
  infrastructure/
    http/
      httpClient.js
    parser/
      htmlParser.js
  interfaces/
    cli/
      repl.js
  shared/
    time.js
    url.js
test/
  run.js
  engine.test.js
  parser.test.js
```

## Run

Requirements:

- Node.js 18+ (fetch API available in runtime)

Install and start:

```bash
npm start
```

Then in CLI:

```text
site-nav> help
site-nav> navigate https://example.com
site-nav> capture a
site-nav> click on #main-link
site-nav> show code
site-nav> exit
```

## Test

```bash
npm test
```

Tests are deterministic and avoid live network usage by mocking HTTP behavior in engine tests.

## Error Handling

Implemented handling for:

- Invalid URLs
- Network failures
- Unsupported or invalid selectors
- Missing matches
- Non-HTML page operations (`show code`, `capture`, `click on`)
- Unsupported click targets

## Security and Ethics

Use responsibly:

- Respect target site Terms of Service.
- Add robots.txt checks before scraping protected paths.
- Keep conservative rate limits.
- Use clear User-Agent identification.
- Avoid abusive or high-volume scraping.

## Current Trade-Offs

- Uses built-in Node fetch + custom parser to keep dependencies minimal.
- Selector engine is intentionally limited.
- Dynamic JS-rendered pages are not executed.

## Suggested Next Steps

1. Add `cheerio` adapter for full CSS selector support.
2. Add `playwright` adapter for JS-rendered pages and richer click semantics.
3. Persist session state (history/cookies/settings) to disk.
4. Add non-interactive script mode for automation pipelines.
5. Add robots.txt enforcement and per-host concurrency controls.

