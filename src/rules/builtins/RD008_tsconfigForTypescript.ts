import type { Rule } from "../types";
import fs from "node:fs";
import path from "node:path";

function hasDep(deps: Record<string, string> | undefined, name: string): boolean {
  return Boolean(deps?.[name]);
}

export const RD008_tsconfigForTypescript: Rule = {
  id: "RD008",
  title: "TypeScript projects should have tsconfig.json",
  run: (ctx) => {
    const hasTypescript = hasDep(ctx.packageJson?.devDependencies, "typescript") || hasDep(ctx.packageJson?.dependencies, "typescript");
    const tsconfigPath = path.join(ctx.repoRoot, "tsconfig.json");
    const hasTsconfig = fs.existsSync(tsconfigPath);

    if (hasTypescript && !hasTsconfig) {
      return [
        {
          id: "RD008",
          level: "warn",
          scoreImpact: 5,
          message: "TypeScript dependency detected but tsconfig.json is missing",
          evidence: { files: ["package.json"], missing: "tsconfig.json" },
        },
      ];
    }

    if (!hasTypescript && hasTsconfig) {
      return [
        {
          id: "RD008",
          level: "info",
          scoreImpact: 0,
          message: "tsconfig.json found",
          evidence: { file: "tsconfig.json" },
        },
      ];
    }

    return [
      {
        id: "RD008",
        level: "info",
        scoreImpact: 0,
        message: hasTypescript ? "TypeScript + tsconfig.json found" : "TypeScript not detected",
        evidence: { hasTypescript, hasTsconfig },
      },
    ];
  },
};
