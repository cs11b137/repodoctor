import type { Rule } from "./types";
import { RD001_packageJsonExists } from "./builtins/RD001_packageJsonExists";
import { RD002_lockfileExists } from "./builtins/RD002_lockfileExists";
import { RD003_multipleLockfiles } from "./builtins/RD003_multipleLockfiles";
import { RD004_packageManagerField } from "./builtins/RD004_packageManagerField";
import { RD005_nodeEngines } from "./builtins/RD005_nodeEngines";
import { RD006_scriptBuild } from "./builtins/RD006_scriptBuild";
import { RD007_scriptLint } from "./builtins/RD007_scriptLint";
import { RD008_tsconfigForTypescript } from "./builtins/RD008_tsconfigForTypescript";
import { RD009_eslintConfig } from "./builtins/RD009_eslintConfig";
import { RD010_prettierConfig } from "./builtins/RD010_prettierConfig";
import { RD011_readmeExists } from "./builtins/RD011_readmeExists";
import { RD012_licenseExists } from "./builtins/RD012_licenseExists";
import { RD013_githubActionsCI } from "./builtins/RD013_githubActionsCI";

export const RULES: Rule[] = [
  RD001_packageJsonExists,
  RD002_lockfileExists,
  RD003_multipleLockfiles,
  RD004_packageManagerField,
  RD005_nodeEngines,
  RD006_scriptBuild,
  RD007_scriptLint,
  RD008_tsconfigForTypescript,
  RD009_eslintConfig,
  RD010_prettierConfig,
  RD011_readmeExists,
  RD012_licenseExists,
  RD013_githubActionsCI,
];
