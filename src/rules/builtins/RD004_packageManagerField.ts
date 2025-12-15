import type { Rule } from "../types";

export const RD004_packageManagerField: Rule = {
  id: "RD004",
  title: "package.json has packageManager field",
  run: (ctx) => {
    const value = ctx.packageJson?.packageManager;
    if (typeof value === "string" && value.length > 0) {
      return [
        {
          id: "RD004",
          level: "info",
          scoreImpact: 0,
          message: "packageManager field found",
          evidence: { value },
        },
      ];
    }
    return [
      {
        id: "RD004",
        level: "warn",
        scoreImpact: 5,
        message: "Missing packageManager field in package.json (helps reproducibility)",
        evidence: { field: "packageManager" },
      },
    ];
  },
};
