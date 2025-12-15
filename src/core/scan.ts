import fs from "node:fs";
import path from "node:path";
import { loadConfig } from "../config/loadConfig";
import { detectPackageManager } from "../detect/packageManager";
import { detectFrameworks } from "../detect/framework";
import { readJsonFile, type PackageJson, type RepoContext } from "./context";
import { runRules } from "../rules/ruleRunner";
import { RULES } from "../rules/index";
import { loadExternalRules } from "../rules/loadExternalRules";
import { calculateScore } from "../report/score";
import { renderReportJson } from "../report/renderJson";
import { renderReportMarkdown } from "../report/renderMarkdown";
import { stableStringify } from "../report/stableStringify";

export type ScanOptions = {
  repoPath: string;
  configPath?: string;
  outDir?: string;
  output?: {
    json?: string | false;
    md?: string | false;
  };
  rules?: {
    sources?: string[];
    strict?: boolean;
  };
};

export type RepoDoctorReport = {
  tool: { name: "repodoctor"; version: string };
  repo: {
    path: string;
    packageManager: ReturnType<typeof detectPackageManager>;
    frameworks: ReturnType<typeof detectFrameworks>;
    packageJsonName?: string;
  };
  run: {
    outputs: { json?: string; md?: string };
    externalRuleSources: string[];
  };
  score: ReturnType<typeof calculateScore>;
  findings: ReturnType<typeof runRules>;
};

export async function scanRepo(options: ScanOptions): Promise<RepoDoctorReport> {
  const repoRoot = path.resolve(process.cwd(), options.repoPath);
  const config = loadConfig(repoRoot, options.configPath);
  const outDir = options.outDir ? path.resolve(process.cwd(), options.outDir) : repoRoot;

  const packageJsonPath = path.join(repoRoot, "package.json");
  let packageJson: PackageJson | undefined;
  if (fs.existsSync(packageJsonPath)) {
    try {
      packageJson = readJsonFile<PackageJson>(packageJsonPath);
    } catch {
      // Keep deterministic: surface as a finding instead of throwing.
      packageJson = undefined;
    }
  }

  const detections = {
    packageManager: detectPackageManager(repoRoot, packageJson),
    frameworks: detectFrameworks(packageJson),
  };

  const ctx: RepoContext = {
    repoRoot,
    config,
    packageJsonPath,
    packageJson,
    detections,
  };

  const externalSources = [...(config.rules.sources ?? []), ...(options.rules?.sources ?? [])];
  const strictExternal = Boolean(options.rules?.strict);
  const external = await loadExternalRules(repoRoot, externalSources, strictExternal);

  const ruleFindings = runRules([...RULES, ...external.rules], ctx);
  const allFindings = [...external.findings, ...ruleFindings]
    .map((f) => ({ ...f, level: config.levelOverrides[f.id] ?? f.level }))
    .slice()
    .sort((a, b) => a.id.localeCompare(b.id));

  const score = calculateScore(allFindings, config);

  const report: RepoDoctorReport = {
    tool: { name: "repodoctor", version: "0.1.0" },
    repo: {
      path: options.repoPath,
      packageManager: detections.packageManager,
      frameworks: detections.frameworks,
      packageJsonName: packageJson?.name,
    },
    run: {
      outputs: {},
      externalRuleSources: external.loadedFrom,
    },
    score,
    findings: allFindings,
  };

  const jsonName = options.output?.json === undefined ? config.output.json : options.output.json;
  const mdName = options.output?.md === undefined ? config.output.md : options.output.md;

  const jsonPath = jsonName === false ? undefined : path.join(outDir, jsonName);
  const mdPath = mdName === false ? undefined : path.join(outDir, mdName);

  if (jsonPath || mdPath) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  if (jsonPath) {
    fs.writeFileSync(jsonPath, stableStringify(renderReportJson(report), 2), "utf8");
    report.run.outputs.json = path.relative(repoRoot, jsonPath) || path.basename(jsonPath);
  }
  if (mdPath) {
    fs.writeFileSync(mdPath, renderReportMarkdown(report), "utf8");
    report.run.outputs.md = path.relative(repoRoot, mdPath) || path.basename(mdPath);
  }

  return report;
}
