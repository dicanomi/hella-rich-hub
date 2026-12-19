# Homepage releases

## Version convention

The package started at 1.0.0. This additive homepage release is 1.1.0, tagged `homepage-v1.1.0`. Subsequent compatible homepage fixes increment PATCH; additive features increment MINOR; breaking changes increment MAJOR. Published tags are immutable. App versions remain independent, including HELLA.VOX 1.0.

The public marker is `/homepage-version.json`. A marker in source does not prove deployment: verify it on the production domain and match the Cloudflare deployment commit to the tag. `AGENTS.md` records the workflow for future coding assistants.

## 1.1.0, 2026-12-19, approved release

Full-viewport shuffled video hero with 10% requested audio, browser-blocked autoplay fallback, tap-to-enable sound, thumb controls, keyboard/swipe navigation, one-second VHS transitions and live CRT overlays. Refined catalog switches and separate footer navigation/edge-cropped wordmark. Chat appears after the hero has fully scrolled away.

Review fixes: opaque cover commits and paints before source changes; stale static buffers are cleared and the screen-roll transform is removed to prevent the intermediate flash; frame/error callbacks cancel cleanly; audible playback rejection on later films restores the sound prompt; intro timers clean up; transition noise reuses its pixel buffer. Homepage card WebGL initializes when its host reaches view. Existing sculpture code, animation settings, app source and original media are preserved. A 280ms scroll audio envelope fades to silence before offscreen pause and back to the chosen level on return; manual mute/pause respond immediately.

### Validation and limits

- TypeScript, Cloudflare build and three playlist tests passed. All existing 407 public assets match the previous production rebuild byte-for-byte. Ten fast-start MP4s match their manifest and fit the Pages 25 MiB asset limit. Original videos are backed up separately.
- Production dependency audit: zero known findings on 2026-12-19. No dependency upgrades.
- Lighthouse 13.6.0, local production preview, default mobile throttling: initial candidate performance 43, LCP 5.0s, TBT 5,900ms; revised candidate performance 75, LCP 4.4s, TBT 400ms, CLS 0.001. Untouched production-source baseline: performance 80, LCP 1.4s, TBT 860ms. Restored mobile intro and video startup remain a loading tradeoff.
- Desktop lab: performance 99, LCP 0.9s, TBT 60ms, CLS 0. Best practices 100; accessibility 91 mobile/92 desktop. Existing catalog contrast/accessible-name and shared mobile zoom restrictions remain; this is not blanket accessibility compliance or field Core Web Vitals evidence.
- Safari/mobile: user confirmed the transition flash gone on both after the synchronous cover fix. User approved publishing after confirming the final flash fix and scroll fade in Safari/mobile. Prior reports identified no separate Safari sound issue. This is user QA, not an automated native full-loop certification. See `HOMEPAGE-2027-QA.md` for history.
- Film delivery is progressive MP4, one source at a time, not adaptive streaming. The full playlist is 161.4 MB. First-visit sound is browser-policy dependent. Tap-to-play on mobile is an optional future bandwidth/performance decision, not part of this release.

### Build and source

Use Node 24 (production configuration) and `pnpm@10.34.10`, then:

```sh
pnpm install --frozen-lockfile
pnpm exec tsc --noEmit
node --import tsx --test client/src/components/filmQueue.test.ts
pnpm exec vite build --config vite.config.cloudflare.ts
git diff --check
```

Deploy through the existing GitHub `main` integration into Cloudflare Pages project `hella-rich-hub`; preserve hosting environment variables and Functions. Do not upload an environment-less local build over production. Do not modify application code to address unrelated audit findings.

### Rollback baseline

- Previous source: `033fb5aa11417cad0062f12b57c21a6381c042fe`, annotated tag `vox-v1.0.0`.
- Previous successful production deployment: `efa52dfc-0e86-4663-a50c-523f21883bbc`.
- Preserved deployment: https://efa52dfc.hella-rich-hub.pages.dev
- Account: `7aaab26ae34a6a9bb476665209335159`; project: `hella-rich-hub`.
- Local backups: sibling `hella-rich-release-backups/2026-12-19/`, containing verified Git bundle, sanitized deployment metadata, previous production-source rebuild archive, and original video archive. The rebuild is not an export of the hosted artifact and does not contain hosting secrets.

If post-release verification fails, immediately select that successful deployment in Cloudflare Pages and choose **Rollback to this deployment**, or use the authenticated Pages API:

```text
POST /accounts/7aaab26ae34a6a9bb476665209335159/pages/projects/hella-rich-hub/deployments/efa52dfc-0e86-4663-a50c-523f21883bbc/rollback
```

Verify the previous homepage and VOX version marker after rollback. Do not delete the failed deployment, force-reset GitHub history, or remove media. Follow up with a revert commit/new patch release so the next Git push cannot unintentionally restore the regression. A rollback does not restore database or external service data; this release has no data migrations.

Cloudflare documents [Pages rollback](https://developers.cloudflare.com/pages/configuration/rollbacks/) and [its API](https://developers.cloudflare.com/api/pages/deployments/methods/rollback/). Retained deployments are not permanent archives; keep local backups too.
