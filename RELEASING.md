# Releasing n8n-nodes-scrokroad

n8n only verifies community nodes published from GitHub Actions with npm provenance. `.github/workflows/publish.yml` does that on every version tag.

## One-time setup (owner)
1. Create the public GitHub repo `pcaarvalho/n8n-nodes-scrokroad` and push this branch to `main`.
2. Create (or use) the npm account that will own `n8n-nodes-scrokroad`.
3. First publish: npm Trusted Publishing needs the package to exist. Either publish 0.1.0 once with Option B below, or follow npm's current guidance for configuring a trusted publisher before the first publish.
4. On npmjs.com → package → Settings → Trusted Publishers → GitHub Actions:
   - Repository owner: `pcaarvalho`
   - Repository name: `n8n-nodes-scrokroad`
   - Workflow name: `publish.yml`
   - Environment: blank
   (Option B instead: a granular npm token scoped to this package, saved as the `NPM_TOKEN` repo secret.)

## Each release
1. `npm run release` locally (lint, build, version bump, changelog, commit, tag `X.Y.Z`, push).
2. The tag push runs `publish.yml`: `npm ci` → `npm test` (offline) → `npm run release` with provenance.
3. Check the package page shows "Provenance" and the version.

## n8n verification
After the first provenance publish, submit the package in the n8n Creator Portal (https://creators.n8n.io/nodes). n8n says reviews can take up to four weeks.

## Before every release
- `npm run lint` (strict) and `npm test` green.
- `npm pack --dry-run`: only `dist/`, README, LICENSE, package.json; no personal paths or e-mails.
