#!/usr/bin/env node
import { createCli } from "./interfaces/cli/repl.js";

async function main() {
  const cli = createCli();
  await cli.start();
}

main().catch((error) => {
  console.error(`Fatal error: ${error.message}`);
  process.exitCode = 1;
});

