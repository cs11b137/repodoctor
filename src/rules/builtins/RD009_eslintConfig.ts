import type { Rule } from "../types";
import fs from "node:fs";
import path from "node:path";

function hasDep(deps: Record<string, string> | undefined, name: string): boolean {
  return Boolean(deps?.[name]);
}

function hasAnyEslintConfig(repoRoot: string): boolean {
  const candidates = [
    ".eslintrc",
    ".eslintrc.json",
    ".eslintrc.yaml",
    ".eslintrc.yml",
    ".eslintrc.js",
    ".eslintrc.cjs",
    "eslint.config.js",
    "eslint.config.mjs",
    "eslint.config.cjs",
  ];
  return candidates.some((f) => fs.existsSync(path.join(repoRoot, f)));
}

export const RD009_eslintConfig: Rule = {
  id: "RD009",
  title: "ESLint config present when linting",
  run: (ctx) => {
    const lintScript = ctx.packageJson?.scripts?.lint;
    const usesEslint =
      hasDep(ctx.packageJson?.devDependencies, "eslint") ||
      hasDep(ctx.packageJson?.dependencies, "eslint") ||
      (typeof lintScript === "string" && lintScript.includes("eslint"));

    const hasConfig = Boolean(ctx.packageJson?.eslintConfig) || hasAnyEslintConfig(ctx.repoRoot);

    if (usesEslint && !hasConfig) {
      return [
        {
          id: "RD009",
          level: "warn",
          scoreImpact: 5,
          message: "ESLint detected but no ESLint config found",
          evidence: { files: ["package.json"], expected: [".eslintrc.*", "eslint.config.*", "package.json eslintConfig"] },
        },
      ];
    }

    return [
      {
        id: "RD009",
        level: "info",
        scoreImpact: 0,
        message: usesEslint ? "ESLint config detected" : "ESLint not detected",
        evidence: { usesEslint, hasConfig },
      },
    ];
  },
};
