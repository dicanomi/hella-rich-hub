# Release rules for contributors and coding assistants

- Read `RELEASES.md` and `client/public/homepage-version.json` before homepage release work. Use the actual Git commit and Cloudflare deployment metadata as evidence of what is live.
- Homepage versions use semantic versioning with annotated tags `homepage-vMAJOR.MINOR.PATCH`. Keep the package version, public homepage marker and release record aligned. Product versions, including `vox-v1.0.0`, are independent.
- Keep homepage changes isolated from product source, standalone app assets, card imagery and audio engines unless the user explicitly expands scope.
- Preserve original media. TV effects belong in browser layers; do not bake them into the films without approval.
- Before publishing: use pnpm 10.34.10 and the frozen lockfile, typecheck, run homepage queue tests, build with `vite.config.cloudflare.ts`, check diffs, verify existing app assets, and complete Safari/mobile interaction QA. Document measured performance and remaining limitations.
- Deployment requires authorization from the current task. Record and verify a successful prior production deployment, its source and backups before changing production. A successful local build alone is not a release pass.
- Never force-push or overwrite a published release tag. Never delete old deployments or backups as part of a release. Tag fixes with a new patch version.
- Synchronize the Desktop release checkout with the exact published GitHub tag. Keep local artifacts and secrets out of Git. Keep tokens out of output and release records.
- Verify the live version marker, homepage controls and existing app-route availability after publishing. Roll back if material regressions occur; retain the failed release for diagnosis.
