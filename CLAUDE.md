# CLAUDE.md

A single composite action: clone a repo at a branch/tag/SHA into any path. Conventions:

- **No inline logic in YAML.** `action.yml`'s `run:` is a single `node …/clone.cli.mjs` invocation.
- **Node, tested, zero deps.** ESM `.mjs` on Node 24; `node:test`. `scripts/clone.mjs` is pure
  (returns the git commands); `scripts/clone.cli.mjs` parses flags + runs them.
- **Config via CLI flags, secrets via env.** `--repository/--ref/--path`; the token is `CLONE_TOKEN`
  in env (never in argv), and is masked + sent as an auth header (never in the remote URL).
- **`try/catch`/explicit checks over `.catch`**; simple, readable, clean models.

Don't grow this repo — it is *only* the clone action.
