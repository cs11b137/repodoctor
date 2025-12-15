import type { Rule } from "../types";

export const RD005_nodeEngines: Rule = {
  id: "RD005",
  title: "package.json has engines.node",
  run: (ctx) => {
    const node = ctx.packageJson?.engines?.node;
    if (typeof node === "string" && node.trim().length > 0) {
      return [
        { id: "RD005", level: "info", scoreImpact: 0, message: "engines.node found", evidence: { value: node } },
      ];
    }
    return [
      {
        id: "RD005",
        level: "warn",
        scoreImpact: 5,
        message: "Missing engines.node in package.json (pin Node.js range for CI/dev consistency)",
        evidence: { field: "engines.node" },
      },
    ];
  },
};
