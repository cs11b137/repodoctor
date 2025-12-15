import type { RepoDoctorReport } from "../core/scan";

function mdEscape(text: string): string {
  return text.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

function formatList(items: string[]): string {
  if (items.length === 0) return "-";
  return items.map((x) => `\`${mdEscape(x)}\``).join(", ");
}

function stableInlineJson(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return `[${value.map(stableInlineJson).join(", ")}]`;
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    const keys = Object.keys(obj).sort((a, b) => a.localeCompare(b));
    const parts = keys.map((k) => `${k}:${stableInlineJson(obj[k])}`);
    return `{${parts.join(", ")}}`;
  }
  return String(value);
}

export function renderReportMarkdown(report: RepoDoctorReport): string {
  const lines: string[] = [];
  const repoPath = report.repo.path;
  const pm = report.repo.packageManager.detected;
  const frameworks = report.repo.frameworks.detected;
  const external = report.run.externalRuleSources;

  lines.push("# RepoDoctor Report");
  lines.push("");
  lines.push("## Summary");
  lines.push("");
  lines.push(`- Repo: \`${mdEscape(repoPath)}\``);
  lines.push(`- Package manager: \`${pm}\``);
  lines.push(`- Frameworks: ${formatList(frameworks)}`);
  lines.push(`- Score: **${report.score.total}/100**`);
  lines.push(`- External rules: ${external.length > 0 ? formatList(external) : "-"}`);
  lines.push("");

  lines.push("## Deductions");
  lines.push("");
  lines.push("| Rule | Level | Impact | Message | Evidence |");
  lines.push("|---|---:|---:|---|---|");

  const weightedMap = new Map(report.score.deductions.map((d) => [d.id, d.weightedImpact]));

  for (const finding of report.findings) {
    const weighted = weightedMap.get(finding.id) ?? 0;

    const evidenceSummary = (() => {
      const ev = finding.evidence;
      if (!ev) return "-";
      if (typeof ev === "string") return mdEscape(ev);
      if (typeof ev === "number" || typeof ev === "boolean") return String(ev);
      if (Array.isArray(ev)) return mdEscape(JSON.stringify(ev));
      if (typeof ev === "object") {
        const anyEv = ev as Record<string, unknown>;
        const files = Array.isArray(anyEv.files) ? (anyEv.files as unknown[]).filter((x) => typeof x === "string") : [];
        if (files.length > 0) return files.map((f) => `\`${mdEscape(String(f))}\``).join(", ");
        if ("file" in anyEv && typeof anyEv.file === "string") return `\`${mdEscape(anyEv.file)}\``;
        return mdEscape(stableInlineJson(anyEv));
      }
      return mdEscape(String(ev));
    })();

    lines.push(
      `| \`${finding.id}\` | \`${finding.level}\` | ${weighted} | ${mdEscape(finding.message)} | ${evidenceSummary} |`,
    );
  }

  lines.push("");
  lines.push("## Files");
  lines.push("");
  const jsonOut = report.run.outputs.json ? `\`${mdEscape(report.run.outputs.json)}\`` : "-";
  const mdOut = report.run.outputs.md ? `\`${mdEscape(report.run.outputs.md)}\`` : "-";
  lines.push(`- report.json: ${jsonOut}`);
  lines.push(`- REPORT.md: ${mdOut}`);
  lines.push(`- Lockfiles: ${formatList(report.repo.packageManager.lockfiles)}`);
  lines.push("");

  lines.push("## Notes");
  lines.push("");
  lines.push("- Outputs are deterministic (no timestamps).");
  lines.push("- Rule weights and levels can be overridden via `repodoctor.config.json`.");
  lines.push("");

  return lines.join("\n");
}
