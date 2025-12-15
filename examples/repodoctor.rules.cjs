/**
 * Example external rules module (CommonJS).
 * Usage:
 *   repodoctor scan . --rules ./examples/repodoctor.rules.cjs
 */

/** @type {import('../dist/rules/types').Rule} */
const exampleRule = {
  id: "EXT001",
  title: "Example: .editorconfig exists",
  run: (ctx) => {
    const fs = require("fs");
    const path = require("path");
    const exists = fs.existsSync(path.join(ctx.repoRoot, ".editorconfig"));
    return [
      exists
        ? {
            id: "EXT001",
            level: "info",
            scoreImpact: 0,
            message: ".editorconfig found",
            evidence: { file: ".editorconfig" },
          }
        : {
            id: "EXT001",
            level: "warn",
            scoreImpact: 2,
            message: ".editorconfig missing",
            evidence: { expected: [".editorconfig"] },
          },
    ];
  },
};

module.exports = {
  rules: [exampleRule],
};

