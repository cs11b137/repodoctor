#!/usr/bin/env node
import { scanRepo } from "./core/scan";

type ParsedArgs = {
  command?: string;
  path?: string;
  configPath?: string;
  failUnder?: number;
  outDir?: string;
  jsonOut?: string;
  mdOut?: string;
  noJson?: boolean;
  noMd?: boolean;
  rules: string[];
  strict?: boolean;
  help?: boolean;
};

function printHelp(): void {
  // Stable output: no colors, no locale-dependent text.
  process.stdout.write(
    [
      "RepoDoctor",
      "",
      "Usage:",
      "  repodoctor scan <path> [--config <path>] [--fail-under <n>] [--out-dir <path>]",
      "                     [--json <name>] [--md <name>] [--no-json] [--no-md]",
      "                     [--rules <src>]... [--strict]",
      "",
      "Outputs (written into <path> by default):",
      "  report.json",
      "  REPORT.md",
      "",
    ].join("\n"),
  );
}

function parseArgs(argv: string[]): ParsedArgs {
  const args: ParsedArgs = { rules: [] };
  const positional: string[] = [];

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token) continue;

    if (token === "-h" || token === "--help") {
      args.help = true;
      continue;
    }

    if (token === "--config") {
      const next = argv[i + 1];
      if (!next) throw new Error("Missing value for --config");
      args.configPath = next;
      i++;
      continue;
    }

    if (token === "--out-dir") {
      const next = argv[i + 1];
      if (!next) throw new Error("Missing value for --out-dir");
      args.outDir = next;
      i++;
      continue;
    }

    if (token === "--json") {
      const next = argv[i + 1];
      if (!next) throw new Error("Missing value for --json");
      args.jsonOut = next;
      i++;
      continue;
    }

    if (token === "--md") {
      const next = argv[i + 1];
      if (!next) throw new Error("Missing value for --md");
      args.mdOut = next;
      i++;
      continue;
    }

    if (token === "--no-json") {
      args.noJson = true;
      continue;
    }

    if (token === "--no-md") {
      args.noMd = true;
      continue;
    }

    if (token === "--rules") {
      const next = argv[i + 1];
      if (!next) throw new Error("Missing value for --rules");
      args.rules.push(next);
      i++;
      continue;
    }

    if (token === "--strict") {
      args.strict = true;
      continue;
    }

    if (token === "--fail-under") {
      const next = argv[i + 1];
      if (!next) throw new Error("Missing value for --fail-under");
      const n = Number(next);
      if (!Number.isFinite(n)) throw new Error("Invalid value for --fail-under");
      args.failUnder = n;
      i++;
      continue;
    }

    if (token.startsWith("-")) {
      throw new Error(`Unknown option: ${token}`);
    }

    positional.push(token);
  }

  args.command = positional[0];
  args.path = positional[1];
  return args;
}

async function main(): Promise<void> {
  const parsed = parseArgs(process.argv.slice(2));

  if (parsed.help || !parsed.command) {
    printHelp();
    process.exit(parsed.command ? 0 : 1);
  }

  if (parsed.command !== "scan") {
    process.stderr.write(`Unknown command: ${parsed.command}\n`);
    printHelp();
    process.exit(1);
  }

  if (!parsed.path) {
    process.stderr.write("Missing <path>\n");
    printHelp();
    process.exit(1);
  }

  const result = await scanRepo({
    repoPath: parsed.path,
    configPath: parsed.configPath,
    outDir: parsed.outDir,
    output: {
      json: parsed.noJson ? false : parsed.jsonOut,
      md: parsed.noMd ? false : parsed.mdOut,
    },
    rules: {
      sources: parsed.rules,
      strict: Boolean(parsed.strict),
    },
  });

  process.stdout.write(
    `RepoDoctor score: ${result.score.total}/100 (findings: ${result.findings.length})\n`,
  );

  if (typeof parsed.failUnder === "number" && result.score.total < parsed.failUnder) {
    process.stderr.write(
      `Score ${result.score.total} is below --fail-under ${parsed.failUnder}\n`,
    );
    process.exit(2);
  }
}

main().catch((err) => {
  const message = err instanceof Error ? err.message : String(err);
  process.stderr.write(`repodoctor: ${message}\n`);
  process.exit(1);
});
