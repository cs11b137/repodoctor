import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import type { Finding, Rule } from "./types";

export type ExternalRulesLoadResult = {
  rules: Rule[];
  findings: Finding[];
  loadedFrom: string[];
};

const dynamicImport: (specifier: string) => Promise<unknown> = new Function(
  "specifier",
  "return import(specifier)",
) as unknown as (specifier: string) => Promise<unknown>;

function isRule(value: unknown): value is Rule {
  return Boolean(value) && typeof value === "object" && typeof (value as Rule).id === "string" && typeof (value as Rule).run === "function";
}

function extractRules(value: unknown): Rule[] {
  if (!value) return [];
  if (isRule(value)) return [value];
  if (Array.isArray(value)) return value.flatMap(extractRules);

  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    // Support: {rules}, {rule}, {default}
    if ("rules" in obj || "rule" in obj || "default" in obj) {
      return [
        ...extractRules(obj.default),
        ...extractRules(obj.rules),
        ...extractRules(obj.rule),
      ];
    }
  }

  return [];
}

function toRuleArray(mod: unknown): Rule[] {
  // Support ESM namespace object and CJS-imported-as-default patterns.
  const out = extractRules(mod);
  return out.filter((r) => isRule(r));
}

function isProbablyPath(source: string): boolean {
  return source.startsWith(".") || source.startsWith("/") || source.includes(path.sep);
}

function stableSortStrings(items: string[]): string[] {
  return items.slice().sort((a, b) => a.localeCompare(b));
}

async function importSource(repoRoot: string, source: string): Promise<{ rules: Rule[]; loadedFrom: string }> {
  if (isProbablyPath(source)) {
    const abs = path.resolve(repoRoot, source);
    const stat = fs.existsSync(abs) ? fs.statSync(abs) : undefined;

    if (!stat) throw new Error(`Not found: ${source}`);

    if (stat.isDirectory()) {
      const entries = stableSortStrings(fs.readdirSync(abs));
      const files = entries
        .filter((f) => f.endsWith(".js") || f.endsWith(".cjs") || f.endsWith(".mjs"))
        .map((f) => path.join(abs, f));

      const all: Rule[] = [];
      for (const file of files) {
        const url = pathToFileURL(file).toString();
        const mod = await dynamicImport(url);
        all.push(...toRuleArray(mod));
      }
      return { rules: all, loadedFrom: source };
    }

    const url = pathToFileURL(abs).toString();
    const mod = await dynamicImport(url);
    return { rules: toRuleArray(mod), loadedFrom: source };
  }

  const mod = await dynamicImport(source);
  return { rules: toRuleArray(mod), loadedFrom: source };
}

export async function loadExternalRules(repoRoot: string, sources: string[], strict: boolean): Promise<ExternalRulesLoadResult> {
  const uniqueSources = Array.from(new Set(sources)).filter((s) => s.trim().length > 0);
  const orderedSources = stableSortStrings(uniqueSources);

  const loadedFrom: string[] = [];
  const loadedRules: Rule[] = [];
  const findings: Finding[] = [];

  for (const source of orderedSources) {
    try {
      const { rules, loadedFrom: lf } = await importSource(repoRoot, source);
      loadedFrom.push(lf);
      for (const rule of rules) loadedRules.push(rule);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const finding: Finding = {
        id: "RD900",
        level: strict ? "error" : "warn",
        scoreImpact: strict ? 20 : 5,
        message: `Failed to load external rules: ${source}`,
        evidence: { source, error: message },
      };
      findings.push(finding);
      loadedFrom.push(source);
      if (strict) return { rules: [], findings, loadedFrom };
    }
  }

  const deduped: Rule[] = [];
  const seen = new Set<string>();
  for (const rule of loadedRules) {
    if (seen.has(rule.id)) continue;
    seen.add(rule.id);
    deduped.push(rule);
  }

  return { rules: deduped, findings, loadedFrom };
}
