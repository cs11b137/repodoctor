# RepoDoctor

RepoDoctor 是一个前端仓库体检工具：自动识别包管理器/框架，执行规则扫描并输出 `report.json` 与 `REPORT.md`。

## CLI

```bash
repodoctor scan <path>
```

常用参数：

```bash
repodoctor scan . --config ./repodoctor.config.json --fail-under 80 \
  --out-dir . --json report.json --md REPORT.md \
  --rules ./repodoctor.rules --rules @your-scope/repodoctor-rules
```

输出文件默认写到扫描目录：

- `report.json`
- `REPORT.md`

## 配置（可选）

在仓库根目录放置 `repodoctor.config.json`，或通过 `--config` 指定：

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

## GitHub Action（示例）

本仓库提供一个可复用的 Composite Action（见 `action.yml`），以及示例工作流（见 `.github/workflows/repodoctor.yml`）：

- push / PR 自动运行
- 上传 `REPORT.md` artifact
- 可选将分数写到 PR comment

## 外部规则（可插拔）

支持通过 `--rules` 或 `repodoctor.config.json -> rules.sources` 加载外部规则源（可为文件/目录/包名）：

```bash
repodoctor scan . --rules ./examples/repodoctor.rules.cjs
```

外部规则模块导出形态（任一即可）：

- `module.exports = { rules: Rule[] }`
- `module.exports = { rule: Rule }`
- `module.exports = Rule[]`
- `module.exports = Rule`
