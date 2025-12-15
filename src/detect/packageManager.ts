import fs from "node:fs";
import path from "node:path";
import type { PackageJson } from "../core/context";

export type PackageManager = "npm" | "yarn" | "pnpm" | "unknown";

export type PackageManagerDetection = {
  detected: PackageManager;
  signals: Array<{
    kind: "lockfile" | "packageManagerField";
    value: string;
    file?: string;
  }>;
  lockfiles: string[];
};

export function detectPackageManager(repoRoot: string, packageJson?: PackageJson): PackageManagerDetection {
  const candidates: Array<{ file: string; pm: Exclude<PackageManager, "unknown"> }> = [
    { file: "pnpm-lock.yaml", pm: "pnpm" },
    { file: "yarn.lock", pm: "yarn" },
    { file: "package-lock.json", pm: "npm" },
  ];

  const lockfiles = candidates
    .filter((c) => fs.existsSync(path.join(repoRoot, c.file)))
    .map((c) => c.file)
    .slice()
    .sort((a, b) => a.localeCompare(b));

  const signals: PackageManagerDetection["signals"] = [];
  for (const lf of lockfiles) {
    signals.push({ kind: "lockfile", value: lf, file: lf });
  }

  const packageManagerField = packageJson?.packageManager;
  if (typeof packageManagerField === "string" && packageManagerField.length > 0) {
    signals.push({ kind: "packageManagerField", value: packageManagerField });
  }

  const byLockfile = candidates.find((c) => lockfiles.includes(c.file))?.pm;
  const fromField =
    typeof packageManagerField === "string"
      ? packageManagerField.startsWith("pnpm@")
        ? "pnpm"
        : packageManagerField.startsWith("yarn@")
          ? "yarn"
          : packageManagerField.startsWith("npm@")
            ? "npm"
            : undefined
      : undefined;

  const detected = fromField ?? byLockfile ?? "unknown";
  return { detected, signals, lockfiles };
}
