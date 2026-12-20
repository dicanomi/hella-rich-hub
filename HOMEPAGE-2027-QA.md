# Homepage 2027 local preview

Local URL: http://127.0.0.1:3027/
Branch: homepage-2027. Separate clone of the current workspace, based on feab77a (includes GitHub release 033fb5a). Original checkout untouched. No push or deployment.

Changes: homepage hero, existing intro START button, catalog control styling. App bundles, card imagery, routes and product behavior unchanged. Mobile now receives the once-per-session START intro too. Original intro artwork retained. Reduced motion leaves the film paused. Sound defaults off each mount. Offscreen/hidden film pauses; explicit pause is preserved. Film selection is deliberate via NEXT FILM, not automatic. Playlist loops the selected film. Only selected video is requested, with metadata preload.

Video: ten original films transcoded to H.264 yuv420p + AAC 128k, CRF23, up to 1920px width, MP4 faststart. Sources left intact. Manifest records originals and sizes. First film 36.4 MB to 5.8 MB; total 469.1 MB to 161.4 MB; largest 23.2 MB, below Pages 25 MiB per-file limit. Progressive MP4 is used for this preview, not adaptive streaming. Cloudflare Stream is the recommended production option for an extensive playlist if traffic warrants its delivery costs. No cloud resources created.

Validation: TypeScript and Cloudflare Vite build passed. Existing bundle-size warning remains. Browser verified first-video playback muted, sound toggles, next film and list/grid switches; narrow viewport had no horizontal overflow. Existing chat overlays lower-right hero at mobile sizes, so film controls sit above it. No app integration or backend changes tested/claimed. No subjective listening/compression assessment or real Safari/iPhone testing yet.

QA: open fresh session for START, verify sound opt-in and pause, then scroll to products and switch grid/stacked/list and image/sculpture toggle. Check crop on phone and wide desktop. Test Safari/iPhone, low-power mode and slower connections. Existing Vite dev dependency scan attempts to scan embedded standalone apps and reports an unresolved emotion dependency; production build succeeds. Do not modify those apps to resolve a preview-only scan warning.

Restart: from this clone run ./node_modules/.bin/vite --config vite.config.cloudflare.ts --host 127.0.0.1 --port 3027. Shared installed dependencies are linked to original workspace node_modules.

## Revision 2
- Transparent isolated Figma logo export; exact down button from node 1:2047 exported as transparent SVG. No raster regeneration.
- Dark rounded playback pill at lower left, above mobile chat: circular pause/play, previous/next, sound toggle, volume minus/plus and percentage.
- Sequential playback, wrapping playlist; keyboard left/right when hero visible, horizontal mobile swipe with vertical-scroll discrimination.
- 600ms black VHS transition with PLAY/SP, outgoing film timecode, subtle tracking line; quiet synthesized tape noise only when sound enabled. Film load readiness can extend black hold on a slow connection. Reduced motion bypasses the 600ms effect.
- Removed footer divider and catalog focus outline; all card borders preserved. Added Figma-style cropped footer wordmark with existing footer actions unchanged.
- Browser verified transparent assets, VHS overlay, next and arrow-right navigation, volume change, Contact modal. Real mobile swipe, Safari/iPhone and subjective tape-sound review remain user QA items.

## Safari and responsive QA, revision 3
- Actual macOS Safari: muted reload, sound enable/disable, 70→60% volume, sequential films and post-transition audio activity confirmed via Safari audio indicator. Subjective listening not claimed.
- Safari Responsive Design Mode at 390×844: pointer drag left advances film 2→3; right returns 3→2; paused state retained. This is desktop WebKit pointer testing, not physical iPhone touch testing. Xcode/iOS Simulator not installed; no attached inspectable iPhone.
- Logo refresh confirmed returns to / and reloads film 1 without intro. Exact SVG from Figma 1:2060; 100dvh hero, block SVG, bottom:0. Bottom measured within 0.34 CSS pixel due browser scaling/rounding.
- Phone 390×844 and 320×568: no horizontal overflow; arrow and pill clear expanded chat, pill inside viewport. Temporary responsive settings restored. Hero-only compact chat launcher and panel clearance added; user subsequently requests hiding mobile hero chat entirely.
- One-second generated static/ripple transition, animation only while active; no video pixel changes. Reduced-motion bypass remains.
- Film volume now uses a gain node after sound opt-in, avoiding reliance on iOS media-element volume setters. Safari sound activity rechecked across film change. Physical iPhone sound remains unverified.
- TypeScript, production Vite build and diff whitespace checks passed. No push/deploy.

## Revision 4: director edits
- Logo placement follows latest Figma: 67.57px left and 52px top at 1440px reference width, responsive minimum 24px. Logo remains a native home refresh link.
- Mobile chat hidden while hero intersects viewport, returns fixed at bottom below hero. Confirmed display:none on hero and display:block/position:fixed after down-arrow navigation.
- Mobile pill centered, one row: 44px+ touch widths and 48px height; previous action and percentage readout visually hidden. Reverse navigation remains via swipe. Small-width variant permits SOUND/OFF wrapping and keeps the same buttons.
- Noticeable monochrome soft-light grain via procedural SVG/CSS overlay; no video source mutation or re-encoding. Grain motion disabled for reduced-motion preference.
- Safari desktop and 390×844 responsive checks from revision 3 remain documented above. Latest mobile DOM checks confirm centered controls, hidden chat, new logo inset and viewport-flush arrow; actual physical iPhone remains untested.

## Revision 5: automatic intro, quiet autoplay, complete logo
- Restored original IntroSplash typing, 180ms cursor settling, 600ms hold, 220ms fade; removed START. Reduced-motion path retains original 700ms hold. Once-per-session logic unchanged.
- Default film gain 10%. Attempts audible autoplay using the same gain-controlled audio path. Browser rejection or suspended context falls back to muted video and truthful SOUND ON action; successful audible playback offers SOUND OFF with a calm three-cycle pulse. Reduced-motion disables pulse.
- Browser QA: fresh tab displayed intro with no START, advanced automatically, then played video with 10% readout. Browser blocked audible autoplay; clicking SOUND ON unmuted with SOUND OFF action and 10% retained. Safari reload independently confirmed muted fallback at 10%. No browser autoplay settings changed.
- New logo group exported losslessly from Figma 1:2075 inside requested 1:2074. Group extends to 119.44px versus 112px frame; isolated group export is 194×120px with complete top/bottom edge. Visually checked source and rendered homepage.
- TypeScript, production build and diff checks passed. Local only.

## Revision 6: persistent film audio, live VHS and chat below hero
- Audited all ten files: each has an AAC stereo track with non-silent mean/max levels. Film 1 uses 32kHz; remaining films use 44.1kHz. No video/audio assets changed.
- Removed desktop film audio's dependency on a running Web Audio context. Native volume used where supported; gain routing retained only when the media volume setter is unsupported. Tape-effect audio context no longer gates film autoplay. Playback after canplay, wrap and visibility return reapplies the current mute choice and resumes the optional context.
- Safari clean reload still blocks first-visit audible autoplay under its current policy; muted playback fallback is intentional. After SOUND ON, observed native automatic progression with audio indicator enabled: film 1, 4, 6, wrap to 1, and subsequent film 2. Mute choice and 10% retained. UI/audio indicator verification only, not subjective listening or a guarantee across all devices. Original intermittent dropout not independently reproduced before the change.
- Continuous live effects: stronger monochrome grain, scanlines, red/cyan channel offset, mild softness/saturation/contrast, subtle weave and tracking band. Verified visible in Safari and in-app browser; source MP4s unchanged. Reduced-motion disables moving effects.
- Chat hidden on desktop and mobile until hero bottom <=1 CSS px; appears fixed below hero, and hides when scrolling back into hero. Desktop and phone layout checks passed.
- TypeScript, production build and diff checks passed. No push/deployment.

## Revision 7/8: sound prompts, frame handoff, shuffled rotations and footer
- Stronger TV overlay, central opt-in speaker icon only after audible autoplay is blocked, warm-white SOUND ON phosphor glow while muted. Center icon fades out on activation. Click/tap on the non-control hero surface enables sound; swipes and toolbar/logo/scroll-link actions are kept separate.
- First-video poster is removed after initial playback and before later loads. Video source is managed through the media element rather than a stale first-film React src prop. Transition cover waits for a decoded/presented frame; 125ms fallback after successful play handles browsers that withhold requestVideoFrameCallback while occluded. Paused/offscreen switches release their cover from decoded data. Final native full-loop recheck is required after this fallback change.
- Original short videos 12.04s; optimized films 12.05s. Opening original 15.05s; optimized 15.07s. No encoded truncation detected. Only native ended advances automatically.
- FilmQueue: opener, all nine shorts shuffled without duplicates, opener, new shuffle. Previous/next revisit history. Three tests pass, including 100 complete rotations and history navigation.
- Director approved 8px bottom depth blur with 50%-to-0 mask fading by middle of hero. Applied as live backdrop layer; no film-file changes.
- Footer links and copyright remain above a separate wordmark row. Browser measured links bottom 1047.29px and wordmark top 1095.29px, with no overlap.
- Safari automation limitation this session: repeated page-control actions did not register, though live film progression and native menus remained readable. Tried fresh window, explicit window selection, connection reset and system activation; Dock timed out and Spotlight launch failed. Do not claim final Safari sound-loop QA passed. Earlier revision 6 Safari sound-wrap result remains historical only.
- Footer correction: legacy chat-clearance padding overridden with higher specificity. Measured footer padding-bottom 0px; footer and wordmark bottom both 749.9479px, no nav overlap. Slight bottom crop is at the page edge; fixed chat may overlap wordmark as directed.
- Final cross-browser QA remains incomplete after the frame-handoff/queue changes. Chrome progressed with enabled audio during earlier runs, but the final QA tab was replaced/closed while monitoring (active tab changed to HELLA Machine); this is not evidence of a successful final full loop. Safari automation could read live pages and operate menus but page clicks did not reach handlers. Temporary hidden diagnostic output was removed. No all-browser pass claimed.
- Final transition spot checks in in-app Chromium: source poster absent after first playback and during switching; transition cover active while loading, then readyState 4 and playing on the next source. Footer layout and sound icon activation verified. Pixel-by-pixel proof of no intermittent flash remains a manual QA item.
- Final build, TypeScript and queue tests passed. No files in any app bundle, original media, or deployed site modified. No push/deploy.

## CRT glass visual pass
- Added highlight-only soft bloom, faint RGB grille, radial corner falloff, and wider 5px scanline spacing as live browser effects. Video files unchanged.
- Local in-app browser preview confirmed active playback and rendered layers with clear hero controls. TypeScript and production build passed. This visual spot check does not complete the outstanding native Safari/Chrome full-loop QA.
- Preview: http://127.0.0.1:3027/?review=crt-glass . No push or deployment.

## Release review, 2026-12-19
- Candidate version: homepage 1.1.0. Release branch rebased by cherry-picking only homepage commits onto actual GitHub/live source 033fb5a. Unrelated local music research excluded.
- Fixed intermediate flash by synchronously committing the opaque transition cover before hiding/loading the video. User confirmed flash gone in Safari and mobile.
- Added 280ms scroll audio envelope on native volume or the existing iOS gain path. User-selected volume remains independent; offscreen playback pauses after fade-out, returns fade in. Explicit pause/mute remain immediate; hidden tabs pause immediately. Browser verified pause/resume, retained 10% readout and chat visibility; subjective Safari/mobile fade and full-loop signoff pending.
- Deferred homepage sculpture mounting until its card reaches viewport. Existing sculpture source and all animation parameters unchanged. Hero-source dimensions supplied; reduced-motion intro timer cleanup and media callback cleanup reviewed. Home-only inert wrapper does not alter app route DOM.
- Local Lighthouse 13.6: first mobile candidate 43 performance / 5.0s LCP / 5900ms TBT. Revised 75 / 4.4s / 400ms, CLS 0.001. Unchanged production-source baseline 80 / 1.4s / 860ms. Desktop revised 99 / 0.9s / 60ms, CLS 0. Best practices 100; accessibility 91 mobile, 92 desktop, with existing catalog/shared-shell findings documented in RELEASES.md. No field speed guarantee.
- Known production dependency audit findings: zero. TypeScript, production build and three queue tests passed. Ten MP4 sizes and faststart atoms verified; existing 407 public assets byte-identical to baseline rebuild before adding the homepage-only version-header policy.
- Cloudflare existing production deployment efa52dfc-0e86-4663-a50c-523f21883bbc verified successful, source 033fb5aa11417cad0062f12b57c21a6381c042fe. Source Git bundle, production-source rebuild and all 10 originals archived in sibling hella-rich-release-backups/2026-12-19. Hosted deployment retained; rollback procedure documented, not executed against a healthy site.
- Publishing remains gated on complete user Safari/mobile signoff and frozen-lockfile release build. No push/deploy yet at this checkpoint.

## Final release signoff
- User reopened the flash report after the first fix. Inspected poster and final frames of all ten films locally; no TV image found. Removed static screen-roll transform, cleared canvas before each handoff, painted fresh static in a layout effect, and delayed decoder source replacement until the opaque cover has painted. User then confirmed the flash gone and scroll fade feels right in Safari/mobile and explicitly authorized deployment. No automated full-loop certification is claimed.
- Release is homepage 1.1.0, annotated tag homepage-v1.1.0; baseline tag homepage-v1.0.0 will preserve production source 033fb5a. No app source, existing imagery, original videos or sculpture animation settings changed.
- Desktop checkout created at /Users/design/Desktop/hella-rich-homepage-release. Independent frozen-lockfile installation, TypeScript, queue tests and Cloudflare build passed using Node 24.24.0 and pnpm 10.34.10. Final synchronization and hosted verification follow the release commit.

## Local experiment: mobile tap-to-play, after 1.1.0
- Branch work/mobile-tap-preview. Local-only; published 1.1.0 and Desktop release checkout remain unchanged. No version tag, push or deployment for this experiment.
- Phones/narrow viewports (max-width 767px) and coarse-pointer/touch-only devices start with the existing poster and a centered Play film with sound button. No video src or audio context until interaction. A tap starts film and sound at the existing 10% setting. Existing toolbar appears afterwards. Desktop keeps its autoplay/fallback policy. Source media unchanged.
- Incoming film is made visible behind the opaque static cover for two animation frames before revealing. Explicit video display/max-size rules preserve its cover-sized box. This targets the reported small-to-fullscreen flash; real Safari/mobile visual confirmation remains pending at this record.
- Browser checks at 390x844: no src, preload none, paused, controls hidden, moving texture paused; one tap starts film readyState 4, unmuted, with toolbar. Next film retained full-height layout. At 1440x900, no mobile Play overlay and film autoplayed normally. This is Chromium responsive QA, not real-device Safari certification.
- Lighthouse 13.6, three sequential mobile runs per variant against separate local production previews: autoplay scores 74/75/75, tap scores 75/75/75. Median both 75. Median LCP 4.356s vs 4.354s; median TBT 408ms vs 391ms. Median transfer 588679 vs 587954 bytes; the autoplay sample only observed a small/no media transfer before its capture ended, so this does not measure a full playlist. MP4 requests: 1 in every autoplay run, 0 in every tap run. The sustained-data benefit is deferring film requests/decoding until interaction, not a demonstrated material initial score gain. Intro unchanged.
- Comparison data and raw reports: /tmp/hella-mobile-tap-comparison.json, /tmp/hella-autoplay-baseline-mobile*.json, /tmp/hella-mobile-tap*.json. TypeScript, build, queue tests and diff checks passed.
- Preview http://127.0.0.1:4177/?review=mobile-tap ; same-Wi-Fi phone http://192.168.1.147:4177/?review=mobile-tap .

## Local sizing revision and native Chrome recording
- User still saw a small video rectangle with surrounding empty space after the prior reveal delay, specifically when the full shuffled playlist returned to the landscape opener. Refreshing then stopped the symptom in their observation.
- Moved SVG color/bloom filtering and weave animation from the native media element to a fixed full-hero stage. Native video has no filter/transform animation and uses cover fit with explicit layout-pixel dimensions. ResizeObserver updates the box on hero resize; sizing is applied before source assignment, metadata display and reveal. Original movies and effect values are unchanged.
- User requested video capture and explicitly excluded Codex browser. Used native Google Chrome and ScreenCaptureKit window recording at requested 60fps, no audio/microphone and no upload. Responsive testing used Chrome's visible device toolbar at 390x844; restored normal desktop/closed DevTools afterwards.
- Latest desktop recording ~48s: four transitions. Short previous-renderer comparison: two transitions; old symptom not reproduced there, so these do not establish definitive root cause.
- Full mobile-viewport recording ~181s: 10877 frames analyzed at 60fps, 12 reveal events including return to opener at 150.65s after a complete rotation. No small-rectangle candidates from border scan. Visually reviewed 24 consecutive frames around that return: static directly to full-hero opener, no visible size expansion. A captured run is not a universal browser guarantee or real-device Safari certification.
- Recordings, frame sheet and review JSON are in sibling hella-rich-preview-reviews/mobile-tap/native-recordings. Five-second excerpt: mobile-opener-return.mp4. Desktop published checkout and live release remain unchanged; no push/deploy.

## Local addition: film 11
- User supplied hf_20260807_022644_57406148-f04c-440c-9912-e2f39d7b525e.mp4 and approved adding it to shuffled shorts while keeping the opener. Source is 720x1280 (9:16), 30fps, 14.40s, with full-frame imagery and no baked side bars. Checked start/middle frames and crop detection across all frames. Preserve picture rather than removing real content; responsive cover fit removes player letterboxing.
- User approved upper framing for desktop: only film 11 has objectPosition 50% 25%; all prior clips retain 50% 50%. Native Chrome hero spot check displayed the face and full-width image without side bars. Paused Chrome on film 11 for director review.
- Optimized H.264 High 4.1, yuv420p, CRF22 slow, original 720x1280/30fps, AAC stream copied unchanged, MP4 faststart. 33047346 -> 8651632 bytes (73.8% smaller), below Pages 25MiB. Full decode showed no frame errors. Audio packet hashes match original exactly.
- Original Downloads file untouched and copied to sibling hella-rich-preview-reviews/mobile-tap/original-media. First ten encoded films unchanged. Manifest has 11 unique entries. Queue test now covers both 10- and 11-film libraries over 100 cycles, with each short once before opener.
- TypeScript, production build, queue tests and diff checks passed. Final director Safari/mobile QA is still required before publishing this candidate. Live/Desktop release remains 1.1.0; no push/deploy.

## Homepage 1.2.0 release approval
- User confirmed final QA and authorized GitHub release, exact Desktop synchronization and live deployment, preserving current live for rollback and leaving apps untouched.
- Release version 1.2.0 / homepage-v1.2.0 includes mobile tap-to-play, fixed-stage rendering and optimized film 11. Current live baseline is 1.1.0, commit 0f69ee14a775156b8db199786f1a201a7e6cfcde, successful Cloudflare deployment c4f6a352-7825-4816-aab9-0d705006caae.
- Previous release records remain intact. Final hosted verification receipt will be attached to the GitHub release and saved outside Git in hella-rich-release-backups/homepage-v1.2.0.
