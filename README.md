# DeepSci Labs — benchmark platform

Independent technical benchmarks with inspectable evidence. This repository is a **new, isolated development scaffold**, not the source of the existing Cloudflare production deployment.

## Scope and safety

- Do not change deepscilabs.com homepage, routes, or current Cloudflare Worker.
- Do not publish a result unless its raw measurements, protocol, environment, limitations, and reproducibility instructions have been checked.
- The initial 12 experiments and their files must be imported from the verified original bundle; **they are not in this repository yet**.
- Never invent runs, sample counts, performance deltas, product prices, traffic, or keyword volumes.
- Keep drafts and incomplete categories `noindex`; exclude them from sitemaps.
- No paid APIs, purchased credits, new infrastructure, or Cloudflare deployment without explicit authorization.
- GitHub repository currently appears **public**. Keep secrets, unpublished confidential data, account IDs, and service tokens out.

## Initial functionality

`node scripts/validate.mjs [manifest.json]` validates evidence manifests and enforces the indexability gate. Run `node --test` for regression checks. Tests run without third-party dependencies.

## Next steps

1. Recover and hash-verify the 12 original experimental evidence bundles and the exact production source from the release.
2. Build production parity tests (homepage bytes/hash, canonical, robots, sitemap, 12 benchmark routes, 410 legacy paths).
3. Import approved studies to `data/benchmarks/` and verify their provenance.
4. Only then generate static pages and a sitemap from `status: "approved"` records.
5. Publish in measured batches, inspect Search Console, and defer scaling if Google does not index initial high-quality pages.
