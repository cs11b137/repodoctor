export type FindingLevel = "info" | "warn" | "error";

export type RepoDoctorConfig = {
  ruleWeights?: Record<string, number>;
  levelOverrides?: Record<string, FindingLevel>;
  rules?: {
    sources?: string[];
  };
  output?: {
    json?: string;
    md?: string;
  };
};

export type ResolvedRepoDoctorConfig = {
  ruleWeights: Record<string, number>;
  levelOverrides: Record<string, FindingLevel>;
  rules: {
    sources: string[];
  };
  output: {
    json: string;
    md: string;
  };
};
