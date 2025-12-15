import type { Rule } from "../types";
import fs from "node:fs";
import path from "node:path";

export const RD012_licenseExists: Rule = {
  id: "RD012",
  title: "LICENSE exists",
  run: (ctx) => {
    const candidates = ["LICENSE", "LICENSE.md", "LICENSE.txt"];
    const found = candidates.find((f) => fs.existsSync(path.join(ctx.repoRoot, f)));
    if (found) {
      return [
        {
          id: "RD012",
          level: "info",
          scoreImpact: 0,
          message: "LICENSE found",
          evidence: { file: found },
        },
      ];
    }
    return [
      {
        id: "RD012",
        level: "warn",
        scoreImpact: 2,
        message: "LICENSE missing",
        evidence: { expected: ["LICENSE"] },
      },
    ];
  },
};
