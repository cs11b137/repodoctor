import type { Rule } from "../types";

export const RD007_scriptLint: Rule = {
  id: "RD007",
  title: "package.json has lint script",
  run: (ctx) => {
    const lint = ctx.packageJson?.scripts?.lint;
    if (typeof lint === "string" && lint.trim().length > 0) {
      return [
        { id: "RD007", level: "info", scoreImpact: 0, message: "lint script found", evidence: { value: lint } },
      ];
    }
    return [
      {
        id: "RD007",
        level: "warn",
        scoreImpact: 5,
        message: "Missing scripts.lint in package.json",
        evidence: { field: "scripts.lint" },
      },
    ];
  },
};
