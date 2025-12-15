import type { Rule } from "../types";
import fs from "node:fs";

export const RD001_packageJsonExists: Rule = {
  id: "RD001",
  title: "package.json exists",
  run: (ctx) => {
    const ok = fs.existsSync(ctx.packageJsonPath) && Boolean(ctx.packageJson);
    if (ok) {
      return [
        {
          id: "RD001",
          level: "info",
          scoreImpact: 0,
          message: "package.json found",
          evidence: { file: "package.json" },
        },
      ];
    }
    return [
      {
        id: "RD001",
        level: "error",
        scoreImpact: 100,
        message: "package.json missing or unreadable",
        evidence: { file: "package.json" },
      },
    ];
  },
};
