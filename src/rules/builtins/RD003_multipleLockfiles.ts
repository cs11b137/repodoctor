import type { Rule } from "../types";

export const RD003_multipleLockfiles: Rule = {
  id: "RD003",
  title: "No multiple lockfiles",
  run: (ctx) => {
    const lockfiles = ctx.detections.packageManager.lockfiles;
    if (lockfiles.length <= 1) {
      return [
        {
          id: "RD003",
          level: "info",
          scoreImpact: 0,
          message: "No multiple lockfiles",
          evidence: { files: lockfiles },
        },
      ];
    }
    return [
      {
        id: "RD003",
        level: "warn",
        scoreImpact: 10,
        message: "Multiple lockfiles found; keep only one to ensure reproducible installs",
        evidence: { files: lockfiles },
      },
    ];
  },
};
