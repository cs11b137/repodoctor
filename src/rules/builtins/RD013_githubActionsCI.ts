import type { Rule } from "../types";
import path from "node:path";
import { listFiles } from "../../core/context";

export const RD013_githubActionsCI: Rule = {
  id: "RD013",
  title: "GitHub Actions workflow exists",
  run: (ctx) => {
    const workflowFiles = listFiles(ctx.repoRoot, path.join(".github", "workflows")).filter(
      (f) => f.endsWith(".yml") || f.endsWith(".yaml"),
    );

    if (workflowFiles.length > 0) {
      return [
        {
          id: "RD013",
          level: "info",
          scoreImpact: 0,
          message: "GitHub Actions workflow found",
          evidence: { files: workflowFiles },
        },
      ];
    }

    return [
      {
        id: "RD013",
        level: "warn",
        scoreImpact: 3,
        message: "No GitHub Actions workflow found (.github/workflows/*.yml)",
        evidence: { expectedDir: ".github/workflows" },
      },
    ];
  },
};
