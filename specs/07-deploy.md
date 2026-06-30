# Spec 07 — Deploy

- **Type:** project · **Status:** draft · **Last updated:** 2026-06-30
- **Related:** CLAUDE.md hard rules, .github/workflows/ (TODO)

## 1. Goal

Ship the static build to **`recall.felipeflorez.dev`** on the same infra pattern as the other
projects: **S3 (private) + CloudFront (OAC)**, ACM wildcard `*.felipeflorez.dev`,
deployed via **GitHub Actions + OIDC**. No long-lived AWS keys anywhere.

## 2. Constraints (hard rules)

- **No secrets / no infra identifiers in this public repo.** Bucket name, CloudFront
  distribution id, AWS profile live outside the repo. `scripts/deploy.sh` (if used as a manual
  fallback) is **gitignored**.
- Credentials only via **CI OIDC** assuming a per-project IAM role.
- Set correct cache headers; long-cache the model/wasm/corpus assets, short-cache `index.html`.

## 3. Steps (TODO when wiring)

- [ ] Create the GitHub Actions workflow (build → `aws s3 sync` → CloudFront invalidation) via OIDC.
- [ ] Point the `recall` subdomain at the CloudFront distribution.
- [ ] Verify the live demo loads, models download, and queries run with nothing leaving the device.

## 4. Acceptance criteria

- [ ] `recall.felipeflorez.dev` serves the production build over HTTPS.
- [ ] No credentials or infra identifiers committed to the public repo or its history.
- [ ] Deploy is reproducible from CI without manual key handling.

## 5. Open questions

- Reuse the parent site's deploy workflow as a template (likely yes).
