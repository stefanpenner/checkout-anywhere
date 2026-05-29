# checkout-anywhere

A composite action that checks a repo out at a **branch, tag, or commit SHA** into **any path** —
including *outside* `$GITHUB_WORKSPACE`. Built for the reusable-workflow self-checkout pattern: a
reusable workflow can't reference its own repo's actions until they're on disk, and `uses:` can't
take an expression ref — so this action checks the repo out at a dynamic `ref` to `../_x`, which the
caller then references with `uses: ./../_x/...` (traversal works; the checkout outside the workspace
stays out of the consumer's `git status`, so no `.git/info/exclude` is needed).

```yaml
- uses: stefanpenner/checkout-anywhere@v1
  with:
    repository: owner/repo
    ref: ${{ inputs.ref }}        # branch / tag / SHA (dynamic is fine — it's a `with:` value)
    path: ../_shared-workflow     # may be outside the workspace
- uses: ./../_shared-workflow/actions/setup
```

| input | required | default | notes |
|---|---|---|---|
| `repository` | yes | — | `owner/repo` |
| `ref` | yes | — | branch, tag, or SHA (uses fetch + checkout, so a SHA works) |
| `path` | yes | — | target dir; may be `../outside` |
| `token` | no | `${{ github.token }}` | only needed for private repos; sent via an auth header, never in the URL |

## Why fetch + checkout instead of `actions/checkout`

`actions/checkout` refuses a `path` outside `$GITHUB_WORKSPACE`, and `git clone --branch` won't take
a SHA. `git init → fetch --depth 1 <ref> → checkout FETCH_HEAD` handles any ref into any path.

## Develop

```sh
node --test 'scripts/*.test.mjs'   # raw Node 24, no install
```

`scripts/clone.mjs` is pure (builds the git commands, tested); `scripts/clone.cli.mjs` reads flags
(+ the token from env) and runs them.
