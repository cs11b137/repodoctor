import type { Rule } from "../types";

export const RD002_lockfileExists: Rule = {
  id: "RD002",
  title: "Lockfile exists",
  run: (ctx) => {
    const lockfiles = ctx.detections.packageManager.lockfiles;
    if (lockfiles.length > 0) {
      return [
        {
          id: "RD002",
          level: "info",
          scoreImpact: 0,
          message: "Lockfile found",
          evidence: { files: lockfiles },
        },
      ];
    }
    return [
      {
        id: "RD002",
        level: "warn",
        scoreImpact: 10,
        message: "No lockfile found (package-lock.json / yarn.lock / pnpm-lock.yaml)",
        evidence: { files: [] },
      },
    ];
  },
};
