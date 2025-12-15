import type { Finding } from "../rules/types";
import type { ResolvedRepoDoctorConfig } from "../config/schema";

export type ScoreSummary = {
  total: number;
  max: 100;
  deductions: Array<{
    id: string;
    level: Finding["level"];
    baseImpact: number;
    weight: number;
    weightedImpact: number;
  }>;
};

export function calculateScore(findings: Finding[], config: ResolvedRepoDoctorConfig): ScoreSummary {
  const deductions = findings
    .filter((f) => f.scoreImpact > 0)
    .map((f) => {
      const weight = config.ruleWeights[f.id] ?? 1;
      const weightedImpact = Math.round(f.scoreImpact * weight);
      return {
        id: f.id,
        level: f.level,
        baseImpact: f.scoreImpact,
        weight,
        weightedImpact,
      };
    })
    .sort((a, b) => a.id.localeCompare(b.id));

  const totalDeduction = deductions.reduce((sum, d) => sum + d.weightedImpact, 0);
  const total = Math.max(0, Math.min(100, 100 - totalDeduction));
  return { total, max: 100, deductions };
}
