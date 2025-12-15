import fs from "node:fs";
import path from "node:path";
import { DEFAULT_CONFIG } from "./defaultConfig";
import type { RepoDoctorConfig, ResolvedRepoDoctorConfig } from "./schema";

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function loadConfig(repoRoot: string, configPath?: string): ResolvedRepoDoctorConfig {
  const resolvedPath = configPath
    ? path.resolve(repoRoot, configPath)
    : path.resolve(repoRoot, "repodoctor.config.json");

  if (!fs.existsSync(resolvedPath)) return DEFAULT_CONFIG;

  const raw = fs.readFileSync(resolvedPath, "utf8");
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`Invalid JSON config: ${path.relative(repoRoot, resolvedPath)}`);
  }

  if (!isPlainObject(parsed)) throw new Error("Config must be an object");

  const cfg: RepoDoctorConfig = {};

  if ("ruleWeights" in parsed) {
    if (!isPlainObject(parsed.ruleWeights)) throw new Error("ruleWeights must be an object");
    cfg.ruleWeights = {};
    for (const [key, value] of Object.entries(parsed.ruleWeights)) {
      const num = Number(value);
      if (!Number.isFinite(num) || num < 0) throw new Error(`Invalid weight for ${key}`);
      cfg.ruleWeights[key] = num;
    }
  }

  if ("levelOverrides" in parsed) {
    if (!isPlainObject(parsed.levelOverrides)) throw new Error("levelOverrides must be an object");
    cfg.levelOverrides = {};
    for (const [key, value] of Object.entries(parsed.levelOverrides)) {
      if (value !== "info" && value !== "warn" && value !== "error") {
        throw new Error(`Invalid level override for ${key}`);
      }
      cfg.levelOverrides[key] = value;
    }
  }

  if ("output" in parsed) {
    if (!isPlainObject(parsed.output)) throw new Error("output must be an object");
    cfg.output = {};
    if ("json" in parsed.output) {
      if (typeof parsed.output.json !== "string") throw new Error("output.json must be string");
      cfg.output.json = parsed.output.json;
    }
    if ("md" in parsed.output) {
      if (typeof parsed.output.md !== "string") throw new Error("output.md must be string");
      cfg.output.md = parsed.output.md;
    }
  }

  if ("rules" in parsed) {
    if (!isPlainObject(parsed.rules)) throw new Error("rules must be an object");
    cfg.rules = {};
    if ("sources" in parsed.rules) {
      if (!Array.isArray(parsed.rules.sources)) throw new Error("rules.sources must be an array");
      const sources: string[] = [];
      for (const item of parsed.rules.sources) {
        if (typeof item !== "string" || item.trim().length === 0) throw new Error("rules.sources items must be strings");
        sources.push(item);
      }
      cfg.rules.sources = sources;
    }
  }

  return {
    ruleWeights: { ...DEFAULT_CONFIG.ruleWeights, ...(cfg.ruleWeights ?? {}) },
    levelOverrides: { ...DEFAULT_CONFIG.levelOverrides, ...(cfg.levelOverrides ?? {}) },
    rules: { ...DEFAULT_CONFIG.rules, ...(cfg.rules ?? {}), sources: (cfg.rules?.sources ?? DEFAULT_CONFIG.rules.sources).slice() },
    output: { ...DEFAULT_CONFIG.output, ...(cfg.output ?? {}) },
  };
}
