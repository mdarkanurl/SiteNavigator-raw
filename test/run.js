import {
  runParserTests,
  runParserClassTests,
  runParserNoMatchTests,
} from "./parser.test.js";
import { runEngineCaptureTests, runEngineClickTests } from "./engine.test.js";

const tests = [
  ["parser: id selector", runParserTests],
  ["parser: class selector", runParserClassTests],
  ["parser: no match", runParserNoMatchTests],
  ["engine: click navigation", runEngineClickTests],
  ["engine: capture", runEngineCaptureTests],
];

let failed = 0;
for (const [name, fn] of tests) {
  try {
    await fn();
    console.log(`PASS ${name}`);
  } catch (error) {
    failed += 1;
    console.error(`FAIL ${name}`);
    console.error(error.stack || error.message);
  }
}

if (failed > 0) {
  process.exitCode = 1;
  console.error(`\n${failed} test(s) failed.`);
} else {
  console.log(`\nAll ${tests.length} tests passed.`);
}

