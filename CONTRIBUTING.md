# Contributing

## Development Setup

1. Install Node.js 18+.
2. Install dependencies:

```bash
npm install
```

3. Run the CLI:

```bash
npm start
```

4. Run tests:

```bash
npm test
```

## Coding Guidelines

- Keep clean architecture boundaries:
- `interfaces` for input/output concerns.
- `application` for use-case orchestration.
- `domain` for core models/state.
- `infrastructure` for external adapters (HTTP/parser/etc.).
- Prefer small, testable functions.
- Add tests for command behavior and parser edge cases when modifying logic.

## Pull Request Checklist

- Tests pass locally (`npm test`).
- User-facing behavior changes are reflected in `README.md`.
- New commands include help text in `src/interfaces/cli/repl.js`.
- Avoid breaking existing CLI command contract without discussion.

