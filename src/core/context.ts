import fs from "node:fs";
import path from "node:path";
import type { ResolvedRepoDoctorConfig } from "../config/schema";
import type { PackageManagerDetection } from "../detect/packageManager";
import type { FrameworkDetection } from "../detect/framework";

export type PackageJson = {
  name?: string;
  private?: boolean;
  packageManager?: string;
  engines?: Record<string, string>;
  scripts?: Record<string, string>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  eslintConfig?: unknown;
};

export type RepoContext = {
  repoRoot: string;
  config: ResolvedRepoDoctorConfig;
  packageJsonPath: string;
  packageJson?: PackageJson;
  detections: {
    packageManager: PackageManagerDetection;
    frameworks: FrameworkDetection;
  };
};

export function readJsonFile<T>(filePath: string): T {
  const raw = fs.readFileSync(filePath, "utf8");
  return JSON.parse(raw) as T;
}

export function fileExists(repoRoot: string, relativePath: string): boolean {
  return fs.existsSync(path.join(repoRoot, relativePath));
}

export function listFiles(repoRoot: string, relativeDir: string): string[] {
  const abs = path.join(repoRoot, relativeDir);
  if (!fs.existsSync(abs)) return [];
  const stat = fs.statSync(abs);
  if (!stat.isDirectory()) return [];
  return fs
    .readdirSync(abs)
    .slice()
    .sort((a, b) => a.localeCompare(b))
    .map((name) => path.join(relativeDir, name));
}
