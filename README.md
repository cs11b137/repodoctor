# RepoDoctor

RepoDoctor is a “health check” tool for frontend repositories. It automatically detects your package manager and framework, runs a set of rule-based scans, and outputs both `report.json` and `REPORT.md`.

## CLI

```bash
repodoctor scan <path>
```

**Common options:**

```bash
repodoctor scan . --config ./repodoctor.config.json --fail-under 80 \
  --out-dir . --json report.json --md REPORT.md \
  --rules ./repodoctor.rules --rules @your-scope/repodoctor-rules
```

By default, output files are written to the scanned directory:

- `report.json`
- `REPORT.md`

## Configuration (Optional)

Place a `repodoctor.config.json` in the repository root, or specify one via `--config`:

```json
{
  "ruleWeights": {
    "RD002": 1.5,
    "RD011": 0.5
  },
  "levelOverrides": {
    "RD001": "error"
  },
  "rules": {
    "sources": ["./repodoctor.rules", "@your-scope/repodoctor-rules"]
  },
  "output": {
    "json": "report.json",
    "md": "REPORT.md"
  }
}
```

## GitHub Action (Example)

This repository provides a reusable Composite Action (see `action.yml`) and an example workflow (see `.github/workflows/repodoctor.yml`):

- Runs automatically on push / pull requests
- Uploads `REPORT.md` as an artifact
- Optionally posts the score as a PR comment

## External Rules (Pluggable)

RepoDoctor can load external rule sources via `--rules` or `repodoctor.config.json -> rules.sources`. Sources can be a file, directory, or package name:

```bash
repodoctor scan . --rules ./examples/repodoctor.rules.cjs
```

Supported export shapes for external rule modules (any of the following):

- `module.exports = { rules: Rule[] }`
- `module.exports = { rule: Rule }`
- `module.exports = Rule[]`
- `module.exports = Rule`
