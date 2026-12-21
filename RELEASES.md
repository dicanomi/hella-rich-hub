# Homepage releases

## Version convention

The package started at 1.0.0. The latest homepage release is 1.6.0, tagged `homepage-v1.6.0`. Subsequent compatible homepage fixes increment PATCH; additive features increment MINOR; breaking changes increment MAJOR. Published tags are immutable. App versions remain independent, including HELLA.VOX 1.0.

The public marker is `/homepage-version.json`. A marker in source does not prove deployment: verify it on the production domain and match the Cloudflare deployment commit to the tag. `AGENTS.md` records the workflow for future coding assistants.

## 1.6.0, 2026-12-21

Labs-only update. Start every visit in Artwork; retain the original subtle 74 × 37 manual toggle, with a 320ms eased 43px thumb glide. Remove automatic display cycling and random starting modes. Reduced motion disables the toggle transition.

Animate only the featured VOX artwork with small local texture displacements and faint drifting particles sampled from the original WebP, on a continuous 18-second periodic phase. Keep the original artwork underneath as a loading, WebGL failure and reduced-motion fallback. Render at approximately 30fps only while the feature is visible and the document is active. Other artwork cards, all original media, product engines and the approved shop remain unchanged. No generated video is deployed.

Validation: frozen pnpm 10.34.10 install, TypeScript, 32 shop tests and three homepage queue tests, Cloudflare build, diff checks and preservation of existing public files. Independent browser pointer and keyboard checks measured the original toggle size and intermediate transforms in both directions. Artwork default, active canvas and narrow mobile layout passed. The user requested their own Safari session be left alone; no fresh native Safari or physical-phone certification is claimed.

Previous successful production: 37d00132-dba9-44c1-a6ad-a8b0a0006b3c, source 8da5981fa98ad73010361eebeb402fa960e7fd8e, immutable homepage-v1.5.1. The approved shop backup remains retained under sibling hella-rich-release-backups/homepage-v1.5.1; new deployment evidence is under homepage-v1.6.0. User explicitly authorized deployment after sanity and code tests.

## 1.5.1, 2026-12-21

Shop-only update: correct Privacy and Cookies pages to describe complete-look bag selections and unavailable checkout. Saved bags expire 30 days after the last content or quantity change; reading the bag never extends retention. Expired or invalid records are deleted when the shop next opens. Undated legacy bags are cleared rather than assigned a new lifetime. Emptying the bag or the Cookies page clear action removes both formats. Blocked storage preserves the current browsing session without persistence. No popup, tracking, media, hover or instrument changes.

Validation: clock-controlled expiry, renewal, legacy cleanup, malformed storage, clear and blocked-storage tests; existing shop and homepage queue checks, TypeScript, frozen pnpm 10.34.10 install and Cloudflare build. Independent browser checks cover saving/reloading a complete look, unchanged deadline, both policy pages and clearing saved selections. User requested independent browser use rather than interrupting their Safari; no new native Safari or physical-phone certification.

Prior successful production: 5f6532fe-b2e5-489f-b348-7ba4fb914885, source cf7a1c885f118a7f835ba10d910f453c33597350, immutable homepage-v1.5.0. Source bundle and production receipt retained in sibling hella-rich-release-backups/homepage-v1.5.1. User authorized local, GitHub and Cloudflare deployment.

## 1.5.0, 2026-12-21

Replace six Shop the Look clips with the approved new models and clothing, transferring each existing live clip's natural motion. Retain the live hover player unchanged. Posters are extracted from the final encoded video's first frame, with identical framing. Preserve original media under its original names; use versioned replacement URLs.

Correct outfit-to-catalog mappings and include every visible hat and pair of glasses. Support four- and five-piece complete looks, validate all garment sizes atomically, default one-size accessories, show the actual piece count and save all selected look items to the browser bag. Checkout and individual sold-out purchasing remain unavailable; no order, payment, email intake or backend is introduced.

Prior successful production: e6e74d4e-9467-4f61-8570-b3c30f03f861, source 2e01b17f5ef2e3a3e78e92515d1d5de594b38388, immutable homepage-v1.4.12. Deployment metadata and source bundle retained in sibling hella-rich-release-backups/homepage-v1.5.0. User explicitly authorized replacement on the live site.

Validation: frozen pnpm 10.34.10 install, TypeScript, homepage queue and shop tests, Cloudflare production build, unchanged pre-existing public assets, full video decode and faststart checks. Browser verification covers the live hover player, matching posters, all six outfit item lists and complete-look bag behavior at desktop and mobile widths. No fresh native Safari certification or field performance claim.

## 1.4.12, 2026-12-20

Make the product-detail video fill its panel with zero padding and object-fit cover. The prior collection-only correction left the modal's contain/inset rule in place. Preserve still-photo styling, immediate loading, 120ms fades, original media and disabled purchasing. Validate desktop/mobile modal bounds and playback in the isolated browser, as requested by the user, plus existing 29 tests, frozen pnpm 10.34.10 install, typecheck, Cloudflare build and retained public files. No fresh native Safari or performance-score claim.

Prior successful production b992fb18-123e-4738-a03e-d450947399b9, source 55e2b8937f1c55f2e58cd2457aa479f36211b6f3, immutable homepage-v1.4.11. Prior receipt and source bundle retained in sibling hella-rich-release-backups/homepage-v1.4.12.

## 1.4.11, 2026-12-20

Restore collection-card hover videos to fill the full image field with object-fit cover and zero padding. Use upper-center framing for clothing/accessories and bottom-center framing for footwear, identified by a category data attribute on the card. Original product photographs keep their inset. Product-detail and other media contexts are unchanged. Preserve the immediate-loading bounded player pool, presented-frame reveal, matching 120ms fades, no still-image zoom, source cleanup and disabled purchasing.

Isolated-browser real pointer QA passed all 41 collection cards: video bounds filled the image field, cover fit, zero padding, a sourced player immediately after entry, 0.12s transition, intermediate fade-out opacity while still playing, final zero opacity and pause. Mobile footwear verified cover, zero inset and bottom-center position; US 9 selection and disabled Add to bag/checkout controls passed with no captured console errors. No new player tests were added for this CSS correction; all 29 existing homepage/shop tests, frozen pnpm 10.34.10 install, typecheck, Cloudflare build and public-file preservation checks are release gates. Testing remains in the isolated browser as requested; no fresh native Safari or frame-rate claim is made.

Prior successful production deployment f3d65077-41dc-4a26-9f0c-2ac57827f3e0, source e6b44f1dbe4d5f04501c975e1f6a2cbf4759f038, immutable homepage-v1.4.10. Prior source bundle and metadata retained in sibling hella-rich-release-backups/homepage-v1.4.11 before publication.

## 1.4.10, 2026-12-20

User chose to keep product-only photographs with a quick dissolve after review showed that the videos depict models, so their content cannot exactly match the still compositions. Give both media layers identical display bounds, padding, object-fit and centered position in collection cards, search, looks, bag thumbnails and product detail, with matched mobile rules. Preserve the original photographs and video files. This aligns their display framing, not the silhouette of a flat product photo with an on-body pose.

Remove the 90ms pointer-intent timer and the wait for an outgoing fade. Start media loading/play immediately on entry. A bounded pool allows one incoming player and one outgoing fade, never more than two; old loading requests are canceled when left, and older retiring players are released under rapid traversal. Warm returns reuse the existing frame. Keep the presented-frame reveal gate, matching 120ms dissolves, reduced motion, idle/offscreen cleanup, disabled purchasing, policies and no shop email intake.

Isolated-browser real pointer QA covered all 41 products: each had an attached source immediately after entry, reached playing, matched still/video element bounds, padding, fit and position, had no still transform, and faded back while moving before pausing. Cross-card inspection confirmed simultaneous outgoing playback and incoming loading. Desktop and 390px mobile product details also matched bounds and framing; US sizes and disabled purchase/bag controls passed without captured console errors. Sixteen player tests include immediate start, overlapping handoff, rapid traversal capped at two players, and warm reversal. All 29 homepage/shop tests, frozen pnpm 10.34.10 install, typecheck, Cloudflare build and retained-public-file checks are release gates. User requested isolated browser testing rather than use of their Safari session; no new native Safari or frame-rate result is claimed.

Prior successful production deployment c124ebaf-02e2-4f9d-a047-ca0344e2098e, source 35b55fa4bd702319d12e8340a5df9d521ac3f9e9, immutable homepage-v1.4.9. Prior metadata and source bundle retained in sibling hella-rich-release-backups/homepage-v1.4.10 before publication.

## 1.4.9, 2026-12-20

Remove the 3.5% still-image hover zoom and its transform transition. Preserve matching 120ms fades in both directions. On pointer leave, let the decoded video continue through fade-out before pausing. A switch to a different card waits for that outgoing fade to finish before moving the single shared player. Returning to the same card reverses its fade using the retained frame, without reloading or resetting the poster. Opened product images use the same delayed pause. Source cleanup, first-frame gating, reduced motion, original media, shop policies and disabled purchasing remain unchanged.

Isolated-browser real pointer QA covered all 41 products: no transform on the hovered still, intermediate outgoing opacity strictly between zero and one while video remained playing, final opacity zero and paused state after the fade. Quick re-entry preserved playback time, skipped the loading-poster state and returned to opacity one. Product detail and mobile controls passed. The user requested testing in the isolated browser while using their own Safari session, so this patch does not claim a fresh native Safari pass. Fourteen player tests include delayed pause, safe player transfer and reversing a fade; all 27 homepage/shop tests, frozen pnpm 10.34.10 install, typecheck and Cloudflare build passed. No new frame-rate or Core Web Vitals metric is claimed.

Prior successful production deployment 922a1c89-dc2b-4059-b219-f911d9a1f5bf, source e2b6ec0f2c412ecf08863e59f711884d3b4cfd00, immutable homepage-v1.4.8. Prior metadata and source bundle retained in sibling hella-rich-release-backups/homepage-v1.4.9 before publication.

## 1.4.8, 2026-12-20

Remove the visible loading-poster handoff that could flash or change image framing before video decoding. Keep the still image underneath a nearly transparent Safari media surface while loading. Reveal the video only after requestVideoFrameCallback confirms a presented frame, then fade in over 120ms. Browsers without that API use two animation frames after play resolves. Reset loading opacity without a transition when the shared player moves to another product, and cancel stale frame callbacks on leave or switching. Apply the same first-frame gate to opened product images. Keep media originals, source cleanup, reduced motion, disabled purchasing, policies and email collection state unchanged.

Native Safari 27.2 automated pointer-event QA tested all 41 collection cards on the local production build: all 41 stayed at loading opacity 0.001, reached decoded readiness, showed an interpolated mid-fade opacity, and ended at opacity 1 with a 0.12s transition. Zero sourced videos remained after idle. Mobile US sizing, disabled Add to bag and checkout controls passed, with no captured console errors. Eleven player tests include first-frame gating and canceled/stale callback protection; 24 total homepage/shop tests, frozen pnpm 10.34.10 install, typecheck, Cloudflare build and preserved public-asset checks are release gates. No new frame-rate or Core Web Vitals score is claimed for this patch.

Prior successful production deployment 2b643641-0418-4f4c-9919-525408484cbe, source 0e81209057b2fb6743f56e1f8f789d488fb6054c, immutable homepage-v1.4.7. Previous metadata and source bundle retained in sibling hella-rich-release-backups/homepage-v1.4.8 before publication.

## 1.4.7, 2026-12-20

Set the collection heading and footer to Issue 01 · Sold out. Replace per-card video elements with one on-demand shared hover player, a 90ms pointer-intent delay and a single intersection observer. Release inactive media after 400ms and immediately on hidden documents, offscreen cards, disposal or reduced motion. Guard playback promises so an obsolete request cannot stop the next preview. Keep the still image as a visible video poster during startup, with explicit muted/inline attributes for Safari. Product-detail and outfit media release their sources on close. Original clips, images, app engines, disabled purchasing and no shop email collection are preserved.

Measured browser comparison: the live baseline created 50 video elements before interaction and retained 13 video sources after visiting 13 cards. The revised build starts with two source-free dialog video elements; traversing the same cards uses one additional shared player and one attached source, with readyState 4 and advancing playback time. Native Safari loaded the revised shop, product controls and the Control knit animation; its play toggle switched on and the video returned HTTP 206 range responses. Further native inspection was interrupted by user activity. Mobile 390px search/filter/sort, US 9 selection, disabled purchasing and bag controls passed, without horizontal overflow. Nine new player lifecycle/race tests supplement the 13 existing homepage/shop tests. No Core Web Vitals or universal Safari performance score is claimed; trace tooling was unavailable.

Release gates: pnpm 10.34.10 frozen install, typecheck, 22 tests, Cloudflare build, diff/media preservation checks and live verification. Prior successful production deployment 6d16a698-3152-4f89-a098-5a60a70d2cc8, source aece2ae3f65d928abaad5d16741772b5b13d0d4a, immutable homepage-v1.4.6. Its metadata and source bundle are retained in sibling hella-rich-release-backups/homepage-v1.4.7 before publication.

## 1.4.6, 2026-12-20

User preferred the prior Sold out product-detail and bag status labels. Restore those two display strings and bump the shop script cache key. Keep the approved Issue 01 · Unavailable collection heading, selectable sizes and subtle diagonal size strokes, disabled individual/complete-look Add to bag and checkout controls, no shop email form or submission handler, and the current design-showcase policies with JMW project credit. This label change does not enable transactions or assert a sales volume or demand history.

Validation: repeat required frozen install, typecheck, 13 homepage/shop/no-intake tests, Cloudflare build and live control checks. Original media and app assets are retained. No new performance score is claimed. Prior successful deployment metadata and source retained in sibling hella-rich-release-backups/homepage-v1.4.6 before publication. Rollback source is immutable homepage-v1.4.5 at afffd433d36fc067d9f1119a83bcfe686a48fa7a; prefer a forward cosmetic correction to restoring any earlier intake workflow.

## 1.4.5, 2026-12-20

User authorized disabling Notify me/email collection, preserving the shopping preview, updating policies and live publication. Remove the email form, request/fallback handlers and loaded Formspree helper. Retire the legacy helper to reject calls without network access. Preserve collection search/filtering, motion, selectable US sizing, a visible bag and any existing local selections. Use Issue 01 · Unavailable, subtle diagonal size-box strokes, disabled individual/complete-look Add to bag controls and disabled checkout, including when the bag is empty. Remove addition handlers so scripted form submissions cannot add pieces. Explain the design showcase in About, the bag and policies; remove Preview only from product pages. Prices and calculations remain illustrative, and no sales-history or demand claim is made.

Public shop policies now use HELLA.RICH and a JMW project credit without asserting a registered legal entity. They explain that the current preview does not submit a bag, collect sign-ups or take orders/payments. Voluntary email contact and earlier Formspree submissions remain covered, including the existing 12-month active-record retention rule. The Gmail/Google Calendar checklist is independent of LLMs; no automatic deletion service was activated. Historical copies and the shared non-shop Formspree form are retained.

Release gates: frozen pnpm 10.34.10 install, typecheck, existing queue/shop tests, three new no-intake/legacy-endpoint/policy checks, Cloudflare build, preserved-media/app checks, desktop/mobile and Safari preview QA, and live verification. No new performance score or blanket legal compliance certification is claimed.

Rollback: successful 1.4.4 deployment da830741-4b89-4813-8a08-c92444eba8a1, source 4adac2dabe9b5a9edae1d3b22ef1a51866763030, immutable homepage-v1.4.4. Prior source and deployment receipts retained in sibling hella-rich-release-backups/homepage-v1.4.5. A rollback would restore the old intake UI, so prefer a forward fix for a cosmetic issue.

## 1.4.4, 2026-12-20

User approved the reviewed policy pages and authorized live publication. Adds /shop/customer-care/, /shop/terms/, /shop/privacy/ and /shop/cookies/ using the existing shop logo, Helvetica/Arial typography, white field and muted red accents. Footer links leave the shop iframe, pages link back to /shop, and the availability form links to Privacy policy. Cookies includes a saved-bag clearing control scoped to the shop's storage key with a blocked-storage fallback. No advertising/analytics consent banner is added because the current shop has no optional tracking integration.

Copy identifies Jeffrey Willis in California, hello@hella.rich, the current availability-only shop, no promised reply time, and 12-month customer-request retention. A device-local weekly supervised retention review and Gmail classification labels are configured outside the repo. Formspree administrator sign-in and permanent deletion confirmation remain required; this is not an unattended purge. SHOP-DATA-RETENTION.md documents scope, legal holds, catch-up, verification and provider-access limitations. No customer information is added to Git.

Validation gates: frozen pnpm 10.34.10 install, typecheck, existing homepage/shop tests, Cloudflare build, retained asset comparison, desktop/mobile page and footer navigation QA, storage-key and blocked-storage checks, and live policy/Radio/shop verification. No new performance score is claimed. Original media, Radio route fix and app engines are retained.

Rollback: successful 1.4.3 deployment 9d57716b-d22e-4c8b-9b03-a629f005edd7, source 2d143b32a87af5bff3e05841783d9890e99c0514, immutable homepage-v1.4.3. Prior source and deployment receipts retained in sibling hella-rich-release-backups/homepage-v1.4.4.

## 1.4.3, 2026-12-20

User authorized fixing and publishing the Radio routing loop. The Radio wrapper now embeds /radio-embed/?hub=1. A build plugin derives that document from the existing standalone Radio source and inserts a /radio/ base URL so scripts, fonts, graphics and ticker data retain their original locations. Cloudflare clean-URL redirects can no longer send the iframe back into the public /radio wrapper. Original Radio source and audio engine are unchanged.

Release gates: frozen pnpm 10.34.10 install, typecheck, homepage queue and shop tests, Cloudflare build, retained public-asset comparison, desktop/mobile browser interaction checks and live route/playback verification. No new performance score is claimed. Live station availability depends on third-party streams.

Rollback: successful 1.4.2 production deployment 986662b8-285a-4d89-9d83-c10c54abc636, source 1ece2ec746ddcfc9c30e75dd0eecaadd06b843d2, immutable homepage-v1.4.2. Previous source and deployment receipts retained in sibling hella-rich-release-backups/homepage-v1.4.3.

## 1.4.2, 2026-12-20

User authorized live publication of the US shoe sizing and dropdown-spacing fixes. Footwear concept options now use US men's sizes 6–13 in product details, outfits and bag data; no manufacturer fit conversion is claimed. Native selects use an inset chevron, 16px right spacing, 44px text clearance, keyboard focus and forced-colors fallback. Compact mobile sort remains usable. Existing saved EU footwear choices need reselection rather than an invented fit conversion.

Seven shop tests, three homepage queue tests, typecheck and the Cloudflare production build are release gates. Chromium desktop/mobile and WebKit mobile checks verified US 9 selection and dropdown spacing. Original media, app engines, payment and the separate unfinished shop draft are unchanged. No new performance score is claimed for these catalog/CSS changes.

Rollback: successful 1.4.1 production deployment 644d9b11-05a8-4922-abc0-c30629456af2, source 571adad52a7ab2c6985d2e75a07d105dc8772e90, immutable homepage-v1.4.1. Previous metadata and source bundle retained in sibling hella-rich-release-backups/homepage-v1.4.2.

## 1.4.1, 2026-12-20

Complete the all-product-image hover requirement in opened product details and bag thumbnails, reusing the same mapped videos as the 41 collection cards. The product image supports hover, keyboard focus and an accessible play/pause toggle. Playback stops on leave, blur, dialog close and hidden document; stale play promises cannot re-show a paused/closed preview. Footwear uses bottom-center full-cover framing. Reduced-motion retains the still image. Bag thumbnail observers are cleaned up on rerender. Cache keys updated.

Local browser checks verified Night liner detail playback, Blackout boots bag-thumbnail playback, full-cover fit, readyState 4 and cleanup of test items. Native Safari detail toggle changed to playing. No new media, dependency, hosting, app-engine, manufacturing or payment changes.

Rollback: successful 1.4.0 production deployment 553b16dc-358b-41d8-92cb-88066ff6606e, source 7cc02628b9162fa50dacd6e4da6ab8ab57a35487, immutable homepage-v1.4.0. Receipts and incremental source backups remain in the sibling release backup directories.

## 1.4.0, 2026-12-20

Deploy the approved local shop update: all 41 product cards have video hovers; 24 new clothing, footwear and accessory loops complete coverage. Six new four-piece outfit videos form a Shop the look section below the collection. Each look has independent size selectors and one atomic add-all action. The user selected a 10% complete-look discount; it applies only to complete groups, survives bag restoration, and is removed from incomplete sets. Fractional prices display cents. Availability requests retain the item sizes, look names and applicable savings. Search prioritizes names and words, shows a product preview, and offers a clearly labeled suggested piece when no exact match exists. Shop-first navigation and all six Katakana rotating headlines are retained.

30 new generated-video sources are retained outside the repository with generation receipts and contact-sheet review; public forward-and-return derivatives are H.264/yuv420p, muted, faststart and under 2.5 MB per file. All fully decode. Videos use cover sizing, with bottom-center footwear positioning. Hovers load on pointer/keyboard focus, pause on leaving/offscreen, and respect reduced motion. The outfit dialog provides play/pause. Product-detail photos and bag thumbnails retain their existing static-image behavior.

Validation: seven complete-look tests cover categories, required sizes, atomic quantity limits, exact discount cents, partial sets, separate groups, restoration and availability totals. Browser QA checked C/D/Z and unmatched search, keyboard selection, all 41 video mappings, six loaded outfit posters, readyState-4 playback, missing-size rejection, four-piece add-all, $795 less $79.50 equals $715.50, savings removal after removing a piece, and mobile containment. No real availability message was sent. Native Safari playback and size-selection checks passed. Frozen Node 24.24.0/pnpm 10.34.10 installation, three queue tests, seven look tests, typecheck, build and retained-app checks passed; receipts are in the release backup directory. Existing optional conversion chunk warning persists; no new performance score is claimed.

No checkout, Apple Pay, supplier qualification, manufacturing commitment or sample order is enabled by this release. Generated imagery is not pixel-identical production photography. Production prices remain concept display prices pending verified landed manufacturing costs.

Rollback: successful deployment a14c4240-89a4-4065-920c-2519f564768f, https://a14c4240.hella-rich-hub.pages.dev, source 633d5a9c5f91dad463421f609894730724eb392c, tag homepage-v1.3.2. Prior source/deployment records are preserved in sibling hella-rich-release-backups/homepage-v1.4.0 and earlier backup directories. Retain all deployments and immutable tags; restore the prior deployment for a material regression, then issue a new patch.

## 1.3.2, 2026-12-20

Make Shop first and visually primary in the film navigation, with Labs in the previous Shop position. Convert all six rotating shop phrases to Katakana transliterations; update the static fallback, language marker, Japanese font stack and asset cache keys. Existing rotation, visibility and reduced-motion behavior is preserved. Desktop and 390x844 mobile wrapping checked with no horizontal overflow. TypeScript and Cloudflare build passed. Existing optional conversion chunk size warning persists; no new performance score is claimed. New clothing/footwear generation is not part of this text/navigation release.

Rollback: successful 1.3.1 deployment de9efbd1-7624-4474-ba0d-2056a34c2b59, source 91a5815f0c228cb017f2c6878494e3f1d4d065fd; prior source/build receipts retained in sibling backups. Product source, Functions and original media unchanged.

## 1.3.1, 2026-12-20

Live verification of 1.3.0 found Cloudflare canonical index.html redirects sent direct /shop and /labs requests to /. Rewrite the new routes to the directory entry /, consistent with existing app rules, and load the shop iframe at /shop-embed/. Keep 1.3.0 and its deployment for diagnosis. Frozen install, typecheck, queue tests and build passed for 1.3.0; repeat typecheck/build for this routing patch. Native Safari film playback/next and Shop navigation, desktop hover cover fit, and mobile tap-to-play/Shop layout were checked. Full notification inbox delivery remains unverified. Rollback target remains the successful 1.2.3 deployment recorded below.

## 1.3.0, 2026-12-20

User authorized deployment of the current Film/Labs/Shop work. Adds a persistent film player with playback timecode, Labs/Shop navigation, the 41-item concept shop, local bag, casting filters, accepted stepping/model/accessories hover clips and full-cover video sizing. Labs links use production routes. Availability requests submit to the existing Formspree endpoint and show success only after acceptance. Manufacturing, final landed-cost pricing, Apple Pay and checkout remain pending supplier qualification; no purchases or inventory commitments are enabled.

Release prepared from published 1.2.3 source f34d558e56b01172c0db28dc24cad9eddd43011c in an isolated checkout. Existing public source assets outside the homepage marker and redirects match byte-for-byte. Original films, app source, Functions, dependencies and hosting configuration are preserved. Shop symlinks are materialized for deployment. All assets fit Pages 25 MiB limits. Frozen pnpm 10.34.10 installation, TypeScript, three film queue tests and Cloudflare production build passed. Existing large optional conversion chunk warning remains. No new performance score is claimed. Native Safari and real-device certification and end-to-end notification inbox delivery have not been performed in this release.

Rollback: successful deployment 199a7142-fdb8-4733-a48b-ff829a79218e, https://199a7142.hella-rich-hub.pages.dev, source f34d558e56b01172c0db28dc24cad9eddd43011c, tag homepage-v1.2.3. Prior source/build/deployment receipts remain in the sibling hella-rich-release-backups/homepage-v1.2.3 directory. Restore that deployment for a material regression; retain release history and follow with a new patch.

## 1.2.3, 2026-12-19, approved release

Replace the homepage share-card metadata with HELLA.RICH LABS and the user-edited Figma composition: script logo, vertical red LABS and four original instrument screens. Source: https://www.figma.com/design/O0pDsvCtRiF8pXqS5QVQX8/hella.rich?node-id=103-1127 . The 1200x630 PNG export is preserved in design-assets; the 43,840-byte lossless og-home-labs-figma.webp matches its pixels exactly. Open Graph, Twitter and structured-image metadata reference the new image URL. The original og-home.webp remains available. Earlier local variants and editable SVG handoffs remain in design-assets, outside public assets.

User approved the local card and authorized GitHub, Desktop and production publication. Production build and pixel checks passed during preparation. Independent frozen-lockfile Desktop install, TypeScript, three playlist tests and production build passed with Node 24.24.0/pnpm 10.34.10. All 437 retained public source files outside the version marker and 466 existing build/Functions files outside index.html/version marker match 1.2.2 byte-for-byte, including app bundles and every film. Production dependency audit: zero known findings. No app code, player, static hero logo, normalized audio, video, CSS, dependencies, Functions or hosting settings changed. Page title and descriptions are preserved. This metadata/image update adds no homepage animation or runtime script. No new performance-score claim. Existing third-party messages may retain their cached previews; the new image filename differentiates the new asset.

Rollback: homepage-v1.2.2, source `52e277cf196b1b6b4c4432323c280016f04f3adc`, successful production deployment `048d3ac2-0dfa-483e-8934-c12e58448a63` (https://048d3ac2.hella-rich-hub.pages.dev). Previous/new source bundles, local builds, original media and deployment receipts are retained under the workspace sibling `hella-rich-release-backups/homepage-v1.2.3/` and prior release backup directories.

For a material regression, restore that deployment in Cloudflare Pages or POST `/accounts/7aaab26ae34a6a9bb476665209335159/pages/projects/hella-rich-hub/deployments/048d3ac2-0dfa-483e-8934-c12e58448a63/rollback`. Verify homepage marker 1.2.2, prior social card and unchanged VOX marker. Retain this release and follow up with a revert/new patch; never overwrite tags or delete deployments.

## 1.2.2, 2026-12-19, approved release

Normalize the eleven active homepage film soundtracks around -17 LUFS while retaining the 10% master default. Final measured integrated loudness is -17.35 to -17.01 LUFS (0.34 LU spread); previous range was -25.62 to -15.20 LUFS. Highest encoded true peak: -2.17 dBTP. Two-pass linear normalization preserves dynamics; stereo AAC is encoded at 160 kb/s/48 kHz, with an extra 0.25 dB salsa attenuation for peak headroom. Details and measurements: HOMEPAGE-AUDIO-REVIEW.md and qa/homepage-audio-normalization.json.

All eleven video packet hashes match the original films exactly. Full decodes, faststart and per-file 25 MiB checks passed. New -balanced.mp4 URLs avoid stale cached audio. Original films and source audio are retained; only audio is re-encoded. Playlist and initial desktop opener references select balanced files. No browser compressor, player behavior, CSS, app engine, Functions, dependency or hosting-setting changes. The rejected hover experiment is absent; the logo stays static with click-to-refresh.

User approved the local listening QA and explicitly authorized GitHub, Desktop and live publication. Independent frozen-lockfile Desktop install, TypeScript, three playlist tests and production build passed with Node 24.24.0/pnpm 10.34.10. All 425 retained public files outside the playlist/version marker and 50 VOX/Functions build files match 1.2.1 byte-for-byte. Production dependency audit: zero known findings. No new Lighthouse score is claimed; browser autoplay rules and prior measured performance limitations remain applicable.

Rollback: homepage-v1.2.1, source `f9cf4ae28aa4a4771c0dfeb0b9178d0c70cb90ff`, successful production deployment `8492059f-0f5e-4d23-b2fb-4954eb3b84a3` (https://8492059f.hella-rich-hub.pages.dev). Source bundles, previous/new local builds, original films, normalization receipts and deployment metadata are retained in the workspace sibling `hella-rich-release-backups/homepage-v1.2.2/` and existing media-review backups.

For a material regression, restore that deployment in Cloudflare Pages or POST `/accounts/7aaab26ae34a6a9bb476665209335159/pages/projects/hella-rich-hub/deployments/8492059f-0f5e-4d23-b2fb-4954eb3b84a3/rollback`. Verify homepage marker 1.2.1 and unchanged VOX marker. Retain this release and follow up with a revert/new patch; never overwrite published tags or delete deployments.

## 1.2.1, 2026-12-19, approved release

Homepage media refresh only. Add the new 4:5 film (film-12.mp4), replace the salsa entry with film-13.mp4, and exclude film-5.mp4 from active playback. Eleven films remain. Existing playback, mobile tap-to-play, TV effects, opener/shuffle, app source and app assets are unchanged. Excluded films and original media are retained for rollback.

New film: 1240x1550 crop at x2/y56, uniformly resized to 1080x1350, 24fps; 28,817,165 to 6,666,690 bytes (76.9% smaller). Salsa: original 720x1280, 30fps; 11,249,909 to 6,273,399 bytes (44.2% smaller). Both keep full duration and unchanged AAC packets, use H.264 High 4.1/yuv420p, and have faststart metadata. See HOMEPAGE-PLAYLIST-REVIEW.md for source and crop details.

User confirmed local QA and authorized GitHub/Desktop/live publication. Full decode, audio packet equality, faststart and file-size checks passed. Independent frozen-lockfile Desktop install, typecheck, three queue tests and production build passed with Node 24.24.0/pnpm 10.34.10. All 423 retained public files outside the playlist/version marker and 50 VOX/Functions build files match 1.2.0 byte-for-byte. Production dependency audit: zero known findings. No dependencies, Functions, hosting variables, player code or CSS changed. No new Lighthouse score is claimed for this media-only change; prior measurements and browser-policy limits remain in the 1.2.0 record.

Rollback target: `homepage-v1.2.0`, source `5e01eaf10ba8ceca528e229e21505ed4272c19ae`, successful production deployment `d9eaa820-3b48-4c22-b728-5a85a0bfd098` (https://d9eaa820.hella-rich-hub.pages.dev). Its source bundle, local build archive, media and deployment metadata are preserved under the workspace sibling `hella-rich-release-backups/homepage-v1.2.1/`. Existing earlier backups are retained.

For a material regression, restore that deployment in Cloudflare Pages or POST `/accounts/7aaab26ae34a6a9bb476665209335159/pages/projects/hella-rich-hub/deployments/d9eaa820-3b48-4c22-b728-5a85a0bfd098/rollback`. Verify homepage marker 1.2.0 and unchanged VOX marker. Retain the new release for diagnosis and follow with a revert/new patch; never overwrite tags or delete deployments.

## 1.2.0, 2026-12-19, approved release

Mobile starts on the existing poster with one Play button for video and sound at 10%. No MP4 is requested until interaction. Desktop keeps autoplay with its existing browser-policy fallback. Playback controls, scroll fades, keyboard/swipes, chat gating and the opener/shuffle cycle are preserved.

Native video sizing is pinned to the hero's layout dimensions; CRT filtering and weave run on a fixed viewport wrapper. New sources are sized and painted behind the transition cover before revealing. Original video files and effect parameters are preserved.

Film 11 adds a 14.4-second 720x1280 portrait clip to the ten existing films. It has no baked bars; cover fit fills the hero. Its upper object position (50% 25%) keeps the face visible on desktop. Optimized from 33047346 to 8651632 bytes (73.8% smaller), H.264 High 4.1/yuv420p/30fps with faststart and original AAC packets copied exactly. The original is backed up outside the repository. Existing ten movies and all app assets are unchanged.

### Validation

- User confirmed final QA and explicitly approved GitHub, Desktop and live release.
- TypeScript, three queue tests (including both 10/11-film libraries across 100 rotations), full media decode, faststart/per-file size checks and production build passed during preparation. Independent frozen-lockfile Desktop release checks are required before publishing.
- Native Chrome capture: desktop handoffs plus a complete 390x844 mobile-emulated playlist. Opener returns at 150.65s in the recorded run; its first visible frames fill the hero. This is native Chrome device emulation, not an automated real-iPhone/Safari certification.
- Three-run mobile Lighthouse medians: autoplay 75, tap-to-play 75; TBT 408ms versus 391ms; no pre-interaction MP4 requests in all tap runs. The measured initial score gain is negligible; the main benefit is deferring video delivery/playback until interaction. Intro remains unchanged. Raw summary: `qa/mobile-tap-performance.json`.
- No dependency upgrades, app-engine changes, route changes, data migrations or hosting-variable changes.

### 1.2.0 rollback

Previous release: `homepage-v1.1.0`, source `0f69ee14a775156b8db199786f1a201a7e6cfcde`. Previous successful production deployment: `c4f6a352-7825-4816-aab9-0d705006caae`, https://c4f6a352.hella-rich-hub.pages.dev . Its deployment, source tag, local source/build/media backups are retained. New release backup receipts are outside the repo in the project workspace's `hella-rich-release-backups/homepage-v1.2.0/` directory.

For a material regression, restore that successful deployment in Cloudflare Pages, or use the authenticated Pages API:

```text
POST /accounts/7aaab26ae34a6a9bb476665209335159/pages/projects/hella-rich-hub/deployments/c4f6a352-7825-4816-aab9-0d705006caae/rollback
```

Verify the old homepage marker (1.1.0) and unchanged VOX marker (1.0.0). Retain the failed release and follow up with a revert/new release so a later push cannot reintroduce the regression. Never overwrite published tags or delete old deployments.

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
