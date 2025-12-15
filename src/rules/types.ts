import type { RepoContext } from "../core/context";

export type FindingLevel = "info" | "warn" | "error";

export type Evidence =
  | string
  | number
  | boolean
  | null
  | Evidence[]
  | {
      [key: string]: Evidence;
    };

export type Finding = {
  id: string;
  level: FindingLevel;
  scoreImpact: number;
  message: string;
  evidence: Evidence;
};

export type RuleContext = RepoContext;

export type Rule = {
  id: string;
  title: string;
  run: (ctx: RuleContext) => Finding[];
};
