import type { Rule } from "../types";
import fs from "node:fs";
import path from "node:path";

export const RD011_readmeExists: Rule = {
  id: "RD011",
  title: "README exists",
  run: (ctx) => {
    const candidates = ["README.md", "readme.md", "README.MD"];
    const found = candidates.find((f) => fs.existsSync(path.join(ctx.repoRoot, f)));
    if (found) {
      return [
        {
          id: "RD011",
          level: "info",
          scoreImpact: 0,
          message: "README found",
          evidence: { file: found },
        },
      ];
    }
    return [
      {
        id: "RD011",
        level: "warn",
        scoreImpact: 3,
        message: "README.md missing",
        evidence: { expected: ["README.md"] },
      },
    ];
  },
};
