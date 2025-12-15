import type { Rule } from "../types";

export const RD006_scriptBuild: Rule = {
  id: "RD006",
  title: "package.json has build script",
  run: (ctx) => {
    const build = ctx.packageJson?.scripts?.build;
    if (typeof build === "string" && build.trim().length > 0) {
      return [
        { id: "RD006", level: "info", scoreImpact: 0, message: "build script found", evidence: { value: build } },
      ];
    }
    return [
      {
        id: "RD006",
        level: "warn",
        scoreImpact: 5,
        message: "Missing scripts.build in package.json",
        evidence: { field: "scripts.build" },
      },
    ];
  },
};
