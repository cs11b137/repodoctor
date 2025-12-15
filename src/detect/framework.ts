import type { PackageJson } from "../core/context";

export type Framework = "React" | "Vue" | "Next" | "Nuxt" | "Uniapp";

export type FrameworkDetection = {
  detected: Framework[];
  signals: Array<{ framework: Framework; dependency: string }>;
};

function hasDep(pkg: PackageJson | undefined, name: string): boolean {
  if (!pkg) return false;
  return Boolean(pkg.dependencies?.[name] ?? pkg.devDependencies?.[name]);
}

export function detectFrameworks(packageJson?: PackageJson): FrameworkDetection {
  const signals: FrameworkDetection["signals"] = [];

  if (hasDep(packageJson, "next")) signals.push({ framework: "Next", dependency: "next" });
  if (hasDep(packageJson, "nuxt")) signals.push({ framework: "Nuxt", dependency: "nuxt" });

  if (hasDep(packageJson, "@dcloudio/uni-app")) {
    signals.push({ framework: "Uniapp", dependency: "@dcloudio/uni-app" });
  }
  if (hasDep(packageJson, "@dcloudio/vite-plugin-uni")) {
    signals.push({ framework: "Uniapp", dependency: "@dcloudio/vite-plugin-uni" });
  }

  if (hasDep(packageJson, "react") || hasDep(packageJson, "react-dom")) {
    signals.push({ framework: "React", dependency: hasDep(packageJson, "react") ? "react" : "react-dom" });
  }
  if (hasDep(packageJson, "vue")) signals.push({ framework: "Vue", dependency: "vue" });

  const detectedSet = new Set(signals.map((s) => s.framework));
  // Derived frameworks: Next implies React, Nuxt implies Vue.
  if (detectedSet.has("Next")) detectedSet.delete("React");
  if (detectedSet.has("Nuxt")) detectedSet.delete("Vue");

  const priority: Framework[] = ["Next", "Nuxt", "Uniapp", "React", "Vue"];
  const detected = Array.from(detectedSet).sort((a, b) => priority.indexOf(a) - priority.indexOf(b));

  const stableSignals = signals
    .slice()
    .sort((a, b) => (a.framework + ":" + a.dependency).localeCompare(b.framework + ":" + b.dependency));

  return { detected, signals: stableSignals };
}
