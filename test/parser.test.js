import assert from "node:assert/strict";
import { findMatches, extractFirst } from "../src/infrastructure/parser/htmlParser.js";

const html = `
<html>
  <body>
    <a id="main-link" class="nav item" href="/next">Next</a>
    <div class="card"><span data-role="title">Hello</span></div>
  </body>
</html>`;

export function runParserTests() {
  const matches = findMatches(html, "#main-link");
  assert.equal(matches.length, 1);
  assert.match(matches[0].outerHTML, /href="\/next"/);
}

export function runParserClassTests() {
  const matches = findMatches(html, ".card");
  assert.equal(matches.length, 1);
  assert.match(matches[0].outerHTML, /<span data-role="title">Hello<\/span>/);
}

export function runParserNoMatchTests() {
  const match = extractFirst(html, ".not-found");
  assert.equal(match, null);
}
