import type { ResolvedRepoDoctorConfig } from "./schema";

export const DEFAULT_CONFIG: ResolvedRepoDoctorConfig = {
  ruleWeights: {},
  levelOverrides: {},
  rules: {
    sources: [],
  },
  output: {
    json: "report.json",
    md: "REPORT.md",
  },
};
