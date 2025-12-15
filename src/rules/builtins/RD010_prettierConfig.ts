import type { Rule } from "../types";
import fs from "node:fs";
import path from "node:path";

function hasDep(deps: Record<string, string> | undefined, name: string): boolean {
  return Boolean(deps?.[name]);
}

function hasAnyPrettierConfig(repoRoot: string): boolean {
  const candidates = [
    ".prettierrc",
    ".prettierrc.json",
    ".prettierrc.yaml",
    ".prettierrc.yml",
    ".prettierrc.js",
    ".prettierrc.cjs",
    ".prettierrc.mjs",
    "prettier.config.js",
    "prettier.config.cjs",
    "prettier.config.mjs",
  ];
  return candidates.some((f) => fs.existsSync(path.join(repoRoot, f)));
}

export const RD010_prettierConfig: Rule = {
  id: "RD010",
  title: "Prettier config present when using Prettier",
  run: (ctx) => {
    const usesPrettier =
      hasDep(ctx.packageJson?.devDependencies, "prettier") ||
      hasDep(ctx.packageJson?.dependencies, "prettier") ||
      (typeof ctx.packageJson?.scripts?.format === "string" && ctx.packageJson.scripts.format.includes("prettier"));

    const hasConfig = hasAnyPrettierConfig(ctx.repoRoot);

    if (usesPrettier && !hasConfig) {
      return [
        {
          id: "RD010",
          level: "warn",
          scoreImpact: 2,
          message: "Prettier detected but no Prettier config found",
          evidence: { expected: [".prettierrc*", "prettier.config.*"] },
        },
      ];
    }

    return [
      {
        id: "RD010",
        level: "info",
        scoreImpact: 0,
        message: usesPrettier ? "Prettier config detected" : "Prettier not detected",
        evidence: { usesPrettier, hasConfig },
      },
    ];
  },
};
