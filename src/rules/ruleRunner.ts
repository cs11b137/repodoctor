import type { Finding, Rule, RuleContext } from "./types";

export function runRules(rules: Rule[], ctx: RuleContext): Finding[] {
  const findings: Finding[] = [];
  for (const rule of rules) {
    const produced = rule.run(ctx);
    for (const finding of produced) {
      findings.push({
        ...finding,
        id: finding.id || rule.id,
      });
    }
  }
  return findings;
}
