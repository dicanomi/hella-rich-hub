# HANDOFF.md

Running log of session-to-session, tool-to-tool state. Every agent — Claude,
Codex, Manus, whatever's next — reads the top entry at the start of a session
and appends a new entry before ending one. Newest entry on top. Never delete
older entries; this is the memory none of these tools share natively.

Keep entries short and factual. This file is context, not a diary.
Use the canonical [publishing runbook](README.md#publishing-runbook) instead of
repeating deployment instructions in each entry.

---

## 2026-12-31 — Claude — Diagrid homepage prototype at /diagrid/web-v1

- User asked for this deployment and chose "anyone with the link", hidden from search. Static build only; the source is not in this repo.
- Adds `client/public/diagrid/web-v1/`, one redirect and two header rules limited to that folder. Homepage, products and version markers unchanged.
- Checked before publishing: hella.rich typecheck, 179 tests and Cloudflare build; the page at desktop and phone widths under `wrangler pages dev`, with no console errors. No Safari or physical-phone claim.
- Previous production: source 359158f (homepage-v1.6.0), Cloudflare deployment 24dbbede-caaa-4d45-b93d-0920ab583ac9.
- Do not edit the built files by hand. Replace the folder with a new build.
- Later the same day: added `link-card.png` and Open Graph tags, so shared links show a picture. Only this folder changed. Previous production: source f0c7bab.
- Then: more room around the numbers in the customer quotes, and the ZEISS logo is clickable at small laptop widths. Only this folder changed. Previous production: source 276366c.
- Then: homepage 4.9 (new hero line, the demo leads with the run and plays every language, tighter dark sections). Only this folder changed. Previous production: source a7a6aaf.
- Then: a new voice and re-timed captions in the homepage film. Only this folder changed. Previous production: source 6e47464.
- Then: a "Deploy your way" film and its play link in the deployment section, and both films start at 60% volume. Only this folder changed. Previous production: source 243a612.
- Then: the letters of the header logo rise and settle on hover. Only this folder changed. Previous production: source 0f24a11.
- The first try (45fba11) went live before two new `_next` files had reached every server. The `/*` fallback answered with the hub's homepage, which was cached in their place for a year, and the page lost its styles. Publish new `_next` files first, check them only with a `?x=` query, and change `index.html` in a second release. Keep the previous files next to the new ones.
- Then: the platform page at /diagrid/web-v1/platform/, and three AI icons in the footer of both pages. The source is `dicanomi/diagrid`, folder `web-v1`. Published in two releases (#22 the files, then the pages). One redirect added; only this folder changed otherwise. Previous production: source 9ed0657.
- Then: the Diagrid logo in the footer of both pages, leading to the top of the homepage. Published in two releases (#24 the files, then the pages). Only this folder changed. Previous production: source 6486e28.
- Then: a login link and a 5 second case study strip on the platform page. Published in two releases (#26 the files, then the pages). Only this folder changed. Previous production: source 75c360f.
- Then: the login link on the platform page opens a pop-up that asks for the framework. Published in two releases (#28 the files, then the pages). Only this folder changed. Previous production: source b1ada3e.
- Then: softer colors and 50% logos in the framework pop-up on the platform page. Published in two releases (#30 the files, then the pages). Only this folder changed. Previous production: source 760be81.
- Then: a site search on both pages (Command K, the top nav, the phone menu). Published in two releases (#32 the files, then the pages). Only this folder changed. Previous production: source 0eb10f7.
- Then: the pricing page at /diagrid/web-v1/pricing/, linked from the other two pages. The approved prototype at /diagrid/pricing/ is unchanged. Published in two releases (#34 the files, then the pages). One redirect added; only this folder changed otherwise. Previous production: source 5a1a5c0.
- Then: the rounded Diagrid logo (header, menu, footer, tab icon, price drawing) and customer logos that swap in sets of six on the homepage. Published in two releases (#36 the files, then the pages). Only this folder changed. Previous production: source 325e0e6.
- Then: rounder corners on the Diagrid logo mark. Published in two releases (#38 the files, then the pages). Only this folder changed. Previous production: source efe2880.

---

## 2026-12-20 — US footwear sizes and dropdown spacing
- Isolated checkout from 571adad preserves the unrelated unfinished shop draft in hella-rich-film-shop-release.
- Footwear now offers explicitly labelled US men's sizes 6–13 in product details, outfits and bag data. These are concept options, not a verified manufacturer size conversion.
- Added shared native-select chevrons with a 16px right inset, 44px text clearance and keyboard focus styles, including compact mobile sort and forced-colors fallback.
- Seven existing shop look/bag tests passed. Chromium desktop/mobile and WebKit mobile verified US 9 selection and computed arrow spacing. Local syntax/diff checks passed.
- User authorized publication as homepage-v1.4.2. Ten shop/queue tests, typecheck and production build passed; retained public assets verified unchanged. Release receipts and prior source are in sibling hella-rich-release-backups/homepage-v1.4.2. Existing saved EU footwear choices need reselection; no automatic fit conversion was invented.

## VOX 1.0 release checkpoint
- User explicitly authorized saving and deploying the current instrument as VOX 1.0, followed by a separate local music-maker development phase. This supersedes the earlier local-only constraint for this release.
- Release tag: vox-v1.0.0; public version marker: /hella-vox-app/version.json; wrapper cache key: v=1.0.0. Existing interface and synthesis behavior preserved.
- Release checks: 147 VOX tests, TypeScript noEmit, Cloudflare build and diff whitespace check passed. Microphone remains opt-in with same-origin permission and no dry voice monitoring. Local sample inventory and captured YouTube research are outside the public build.
- Publish through origin/main and Cloudflare's existing Git integration. Confirm live version marker, app route, worklets and bundled sample loading before reporting deployed.
- Audio capture research succeeded through a temporary native ScreenCaptureKit helper. Captured 25.46s of the Digitone II Safari performance, including valid stereo audio. Video tool confirms audio present, but the current chat model does not support audio input. Never claim subjective listening. Personal inventory found 1,267 audio files, including 214 Splice files. No personal samples were added to the public app.

## Hybrid engine and spacing correction — local only
- Added opt-in Hybrid sound, preserving all existing profiles and saved sequences. Native band-limited saw/triangle/sub sources, FM layer, 2x oversampled saturation, cascaded low-pass filtering and audio-rate slow motion. No new dependencies or remote processing.
- Tone/Texture/Motion/Space knobs reuse parameter drag controls, fixed-width readouts and double-click defaults. Space starts dry and controls only Hybrid early reflections. Existing shared effects are preserved. Macros persist in session recovery and affect live Hybrid synth rows; captured PCM remains a recording rather than a resynthesized patch.
- Macro panel appears as a compact second line in the transport, never over creatures. Available in Auto Hybrid and Seq with uncaptured Hybrid rows. Added matching ambience and mic vocoder carrier character; microphone remains its existing vocoder architecture.
- User explicitly requested graphic-design skill every time. Read design + design-system skills this turn. Open Sounds label is a static heading; collapsed rail remains clickable. Kit header action buttons have a 14px inset and 8px gap. Keep these system spacings consistent.
- Browser checks: Hybrid playback, macro value/reset, light/dark, no console errors, 1440×900 Auto fits; kit buttons measured 14px below container top. Existing sequence rows and captures left intact.
- Six real OfflineAudioContext renders: seven voices, 44.1/48kHz, default/min/max macros, scheduled pitch change and shutdown. All finite, no clipping, tails silent after stop; peaks 0.317–0.396 at test gain. These are numerical tests, not a claim of subjective listening or exact Moog/Arturia emulation.
- New tests in tests/vox-hybrid.test.mjs; full suite count 141. Temporary rendered-audio QA page removed from dist after validation. No deploy/commit.

## Local musical timing audit and instrument research — December 17, 2026
- Shared master tempo timeline, beat-synced straight/triplet/dotted Stutter rates, shared minor key and subtle creature detune. BPM is independent of pitch. Captured audio uses waveform-aligned time stretching; explicit step pitch remains separate.
- Delay tempo changes crossfade banks instead of sweeping delay time. Independent scheduler regression tests cover multiple tempo changes.
- Removed visible Update sequence action; first SEQ capture and preservation of later edits remain. Whole collapsed Sounds/kit/effect rails are clickable. Grain label shortened, no-wrap labels, stable animated section widths.
- Browser checks from this session: light/dark effects, whole-tab hits, 1440×900 and 1440×1400; 1280×800 SEQ still requires vertical scrolling (887px content). Do not claim all sizes clamp. Mic was not activated.
- Playback/recording audit changed tempo with creatures and kits. Recording was stopped/saved; app paused. No subjective audition of the recording established. Offline 220Hz pitch check preserved 220Hz at 73→135 BPM. Extreme stretch quality still needs listening.
- Current verification: 139/139 VOX tests, TypeScript noEmit, git diff check and Vite Cloudflare build passed. Local only; no commit/deploy.
- Research: research/audio-direction-2026/VOX-DIRECTION.md. Downloaded official Roland GAIA synthesis guide, V-Synth manual and MatrixBrute manual; parsed PDFs successfully. Moog original manual URL returned 404 on download; indexed manual excerpts available online.
- User owns MatrixBrute, not MiniBrute. Wants us to choose the best engine, not ask which synthesis technology. Proposed hybrid analog-style core + granular/formant texture; this next engine is a recommendation, not implemented.
- Remaining audit risks: subjective audio quality, extreme stretch CPU/texture, rapid repeated delay-bank switching, and exact stutter/kit phase anchoring need additional verification before claiming flawless transitions.

## Local capture, recovery and desktop transport refinement
- Replaced estimated Auto capture with per-creature post-stutter PCM capture; shared kit clocks and effects continue across the mode handoff. Existing sequence edits persist on revisits. “Catch” is now “Update sequence.”
- IndexedDB automatically restores sequences, captured audio, kits and effects paused after refresh. Mic capture is excluded. WAV remains the export format.
- One active arrangement section, matching quick expansion motion, plus-only add-kit rail, compact transport, fixed-width values and one-decimal pitch within ±5 st. Auto hides kit management.
- Desktop Auto and Seq fill the viewport; verified 1440×900 and 1440×1400 without document overflow. Light Auto and dark Seq visually reviewed. Smaller resting shapes retain reactive pulses.
- Shared drag tempo now sits beside Play and synchronizes all kits/stutter; duplicate sequence tempo fields hidden. Controls use sentence case; sound names title case, units remain BPM/FX/WAV. Global Space works with tempo focused.
- Prior offline stereo slice render: maximum reconstruction error 1.1e-8 across three bars after fixing initial gain. This is numerical continuity verification, not a subjective listening review.
- Local only; no deployment or commit.

## Local AUTO / SEQ workflow and timing audit
- AUTO now shows compact accompaniment controls, never drum step grids. Shared transport is above the canvas; SEQ exposes creature and kit editing. Switching preserves rows and kit engines.
- First SEQ entry quantizes recent AUTO onset history, theme, position and pitch into 16 steps. Continuous voices without a detected onset receive a starting hit. This is editable synthesis capture, not a sample-perfect audio snapshot. Explicit Catch replaces it; ordinary switches do not.
- Added original Mills-inspired Machine and Hawtin-inspired Negative Space starter rhythms. New 909 tracks alternate the two; adding tracks preserves shared tempo. Reference research: Mixmag Jeff Mills 909 interview and Red Bull Music Academy Richie Hawtin 2013 lecture; not claimed transcriptions or endorsed presets.
- Drum row selectors now use one through seven dot glyphs, not hamburger icons.
- Fixed swung-hit stall detection (compare swung timestamp), increased kit scheduling lookahead, isolated hat choke groups per track. Standard patterns default to zero randomness. 100-bar jitter regression and independent-kit hat tests pass.
- Current validation: 127 unit tests, TypeScript, production build and diff whitespace checks pass. Browser verified first capture, edit preservation across AUTO/SEQ, dot counts, no number inputs and no console errors; light desktop screenshots and dark interaction checks. No deployment, no microphone activation. Audio export remains WAV only. Audible listening not performed.


## Local stable numeric readouts

- Reserved fixed-width percentage slots (4ch, tabular mono digits), nonshrinking 44px dials, nonwrapping toolbar labels. Fixed readout widths for note parameters/Mixed, FX tempo/pitch values, master volume, recording timer, transform and output meter. Selected-step scope text reserves180px desktop/fullrow mobile.
- Rebuilt and checked diff. Browser measured all percussion toolbar control positions/sizes at0% and100% on419px and1440px widths: identical relative layout. Desktop initial viewport-coordinate difference was scrolling, normalized parent-relative measurements verified unchanged. Viewport reset. Local only.

## Local kit lifecycle and parameter-control UX corrections

- Tracks now display Kit808/Kit909 based on loaded sounds; duplicate same-kit tracks append ·2 etc. Effects targets and accessible labels follow names. Stable internal IDs use a Map, independent of display order.
- + Kit Track alternates 808/909, expands new track, enables it with House808 or Techno909 starting rhythm without changing shared tempo. Starts only if transport already playing; paused transport remains paused. First initial kit remains disabled. Summary has one power icon and delete ×, no duplicate On text. Delete disposes sample voices/own FX and removes target; selected deleted target returns to Creatures.
- Tempo is a readonly draggable value (no spinner/arrows/text selection). Shared parameter-drag.js binds vertical mouse/touch dragging to all existing/dynamic knobs and readouts; Shift supports fine adjustment. Fixed small-knob pointer geometry: old 16px line exceeded center and appeared reversed, now proportional26% length with12% inset. Pointer/ring/value share normalized --value.
- Reference check: Ableton Arrangement manual documents vertical field dragging; Apple Logic Instruments manual documents vertical parameter dragging. User choices: alternating kits, no auto-start of paused transport.
- Browser verified 909 auto-opens with32 steps, paused remains paused; tempo98→118 via upward20px drag; Randomness20%=normalized.2 and -81deg pointer; add808duplicate/delete while playing, correct FX target cleanup, no errors. Preview paused.125 tests, TypeScript/build/diff pass. Local only.

## Local row and multi-step selection completed

- Far-left creature/kit track icon now selects all active steps in that row rather than auditioning. Editor reads Track · All steps. Pitch/Chance/Strength edits set the chosen parameter uniformly, preserve other parameters, and store defaults for future painted/clicked steps. Empty rows can configure defaults without inserting notes.
- Shift-click adds/removes active steps to multiselection across rows. Knobs affect only selected steps, not row defaults. Mixed values show Mixed until adjusted. Plain click still toggles; right-click selects one for editing; horizontal drag paints/erases and vertical drag adjusts individual Strength.
- Kit rows now have visible simple track selectors. Selected icons use tint and selected steps use small dots, no outline/shadow boxes. Pure helpers in step-selection.js.
- Browser verified Cinder row Strength42/Pitch7 applied to both active notes and new step, then Shift-selected steps1+3 changed to65 while step2 stayed42; Kit1 Kick row Chance55. No errors. 124 tests, TypeScript/build/diff pass. Local only.

## Local independent kit effects; row selection request pending

- Added Effects target selector (Creatures, Kit1, Kit2...) above single rack; kit targets display Reverb/Echo/Delay only, creature target exposes original modules. Each kit toolbar Effects button selects its rack target. Controls remember independent per-target amounts/enabled states.
- Kits now own separate convolver/echo/delay nodes and route directly to master, bypassing creature Transform/Cloud/other processing. Kit FX knob sends to own rack; Level controls dry and wet output including tails. Shared master limiter/recording remains. Space FX graph now exposes disconnect for proper kit lifecycle cleanup.
- Cinematic scenes initialize kit effects from scene recipe with cloned objects. 121 tests pass including separate FX node ownership/update/disposal. TypeScript/build/diff pass. Browser verified Creature echo38, Kit1 echo73, Kit2 echo19 independent, target navigation, scene playback and no errors. Paused preview; local only.
- New request: left track icon selects row and knobs apply to all selections. Proposed row selection plus Shift-click multiselect. Asked whether row edits also set defaults for new steps, and relative-preserving vs uniform group values. Awaiting answers; not implemented yet.

## Local cinematic scenes, multiple kit tracks and note knobs

- Added Load scene beside AUTO/SEQ: Dark Ambient (54 BPM, AUTO Deep Space + sparse808), Industrial Tension (94 BPM, mixed-theme SEQ +909), Creepy Transmissions (68 BPM, AUTO Alien Abyss +sparse808). Complete effects/volume/ambience/motion/tempo and kit mix settings. Percussion chance, subtle detune and slow/random velocity accents provide evolution. New cinematic-presets.js validates base presets and returns fresh data.
- Added + Kit Track: independent collapsible sample sequencers, each with sound choices, pattern, swing/randomness, level, FX send and on/off. Per-track prefixed IDs and panel scoping. Existing shared transport and bar synchronization preserved. Complete cinematic scenes load Kit1 and disable additional tracks, preserving their patterns.
- Replaced selected-step Pitch/Chance/Strength number spinners with 48px knobs and draggable value readouts. Drag upward to increase; no visible arrow buttons. Individual step vertical gesture locks to Strength; horizontal gesture remains row-only paint/erase; click toggles. Empty vertical drag creates a step. No browser text selection or outline boxes.
- Browser verified scenes/modes/themes/tempos, two independent kits, no duplicate IDs or console errors, knob strength48→68%, step vertical drag68→53%, and mobile knob layout. Preview paused. 120 VOX tests, TypeScript, build and diff checks pass. Local only; no deployment.

## Local independent percussion layer and app-style selection

- Added collapsible Percussion below creature canvas, active alongside AUTO or SEQ. Own seven sample rows, 808/909 kit selector, starter patterns, Swing, Randomness, Level and FX send; starts disabled with House prepared. Shared tempo/transport/recording and effects. Collapsing rack does not mute it.
- New percussion.js owns isolated rows, sample lifecycle, scheduler, dry/send buses. Drum menus/patterns removed from creature sequencer. Creature rows retain the 13 established sound themes; no drum fallback/overwriting. Percussion stops on pause/hidden/mic focus and audio restart; joins creature sequencer bar boundaries when applicable.
- Reused scoped sequencer panel with unique IDs; hidden percussion sculptures skip canvas creation. Single-click and row drag behavior retained.
- User requested no browser selection boxes/text highlights. Disabled noneditable UI text selection and tap highlight; removed focus outlines throughout shell. Keyboard focus uses brightness/tint; numeric fields remain editable/selectable.
- Validation: 119 tests, build, TypeScript, diff check pass. Browser tested AUTO+drums, SEQ+drums, pause/resume, switching kits preserving seven creature themes, independent Level/FX values, unique IDs and no console errors. Final browser verified kit outline none/user-select none. Local only, no deployment.

## Local step toggle correction

- Single click/tap now toggles occupied steps off and empty steps on. Row-locked drag painting/erasing retained. Right-click or keyboard focus selects for note editing.
- Removed selected-step inset underline and playhead underline; playhead now uses brightness.
- Rebuilt local preview; verified actual browser off/on clicks, three-cell drag erase/paint, and computed box-shadow none. Sequencer tests/build/diff check pass. No deployment.

## Local 808/909 starter grooves and swing

- Added original House (122 BPM), Techno (132), Ambient (64) patterns via compact Load pattern menu. Keeps current all-drum row assignments; otherwise selects local 808. Preserves effects, mute/solo, Randomness. Loads velocities, resets per-note pitches/chances, sets tempo and starting swing. Kit changes keep pattern.
- Swing knob 0–100 delays alternate sixteenths up to one third of a step; audio events and visual pulses use the same delayed timestamp, straight bar boundaries remain unchanged.
- Existing 29 local WAV samples reused; no additional downloads or deployment. Pattern module: client/src/vox/sequence-patterns.js.
- Validation: 119 VOX tests pass, TypeScript/build/diff checks pass. Local IAB tested House/808, Techno/909, Ambient/909, swing80 and playback; no console errors. Preview paused on Ambient/909. Mobile toolbar inspected.


## Local only: 808 / 909 sample kits, evolving steps, row-locked painting

- Downloaded 29 unchanged WAVs (~2.4 MB) to client/public/hella-vox-app/samples/drums: 13 Michael Fischer 808 sounds from tidalcycles/sounds-tr808-fischer (CC0), 16 third-party 909 sounds from averagenative/0x808 (source labels royalty-free/no attribution). Kept license files, pinned commit source URLs, SHA-256 hashes and provenance README. The 808 README identifies hardware recordings; 909 hardware provenance is not independently authenticated. Do not call the 909 pack official Roland or CC0. No runtime external fetch; same-origin lazy decoded/cached assets only.
- Added SEQ-only Kit presets 808/909 and grouped row menus (Voices, 808, 909). All 29 sounds are individually available; presets map seven common hits without altering patterns. Drum one-shots preserve natural decay, support per-step pitch/strength, hats choke within kit, and pass through shared FX/recording. Creatures retain their identities. Kit loading does not alter AUTO's theme.
- Randomness knob defaults25%; triangular per-hit pitch variation is bounded ±10 cents at100%, and global thinning skips up to18%. Per-step Chance0–100% multiplies this probability; Randomness0 with Chance100 schedules every note at exact programmed pitch. Skips do not pulse shapes. No timing jitter.
- User explicitly requested removal of sustained notes: no length UI, resize handles or scheduler lengths; notes remain independent cells. Pointer drags are locked to their initial row; start empty to paint or filled to erase. Single clicks add/select, Space/Delete/Erase remove. Per-step Pitch/Chance/Strength stay in compact editor. End-handle and cross-row gesture behavior is superseded.
- 117 tests pass; build, typecheck and diff checks pass. Browser confirmed both kit loads/playback, live Chance/Randomness, no length/handles, row-lock dragging, and no console errors. Light-theme active-step hover kept colored. Local only; nothing deployed or committed. Preview port4174.


## Local only: sustained notes, per-step pitch and paint/erase gestures

- Sequence rows keep velocity in steps plus lengths and pitches arrays. Length is 1–remaining steps in the 16-step bar; pitch is ±24 semitones relative to that creature's captured base pitch. Extending a note removes covered onsets (monophonic row); held cells render as one connected note. Catch a Pattern resets length/pitch to one step / zero semitones for its newly captured triggers.
- Single click adds/selects a note. Drag starting empty paints; drag starting filled erases, including across rows. Drag the right-edge handle of a note to resize it. A compact selected-note strip has Pitch, Length, Strength and Erase. Keyboard left/right navigates, up/down transposes, Space toggles, Enter opens pitch and Delete erases. Removed former vertical-drag velocity gesture to avoid conflicting with painting.
- Audio clock schedules full note duration and pitch at the same onset; choir/space/digital/sample engines expose scheduled pitch parameters. Sustained choir skips internal breath gaps; alien packets loop while held, with pitch via playback rate. Envelopes use short smooth attack/release. Mute/Solo cancels already-held notes promptly. Full-bar holds can be 12 seconds at 20 BPM; note duration uses tempo at onset.
- Verified resize to 8 steps, -7 semitone edit, same-row and cross-row paint/erase, playback and mute/solo, clean console. 113 tests pass including future-onset pitch scheduling across four engine families, sustained choir, held-note scheduler, note splitting/erasure. Build, typecheck and diff checks pass. Existing unrelated HEIC bundle warning unchanged. Local only, no deployment/commit.


## Local only: AUTO / SEQ, seven independent sound rows and Catch a Pattern

- Added a second canvas face with 7 creature rows × 16 steps. Each row has its own theme, rotating geometric audition icon, Mute/Solo, clickable steps, vertical drag velocity and arrow-key editing. Starter pattern is editable. Shared Play/Space, tempo, effects, master volume and WAV recording remain in the existing controls. AUTO / SEQ handover uses a bar boundary; visual flip respects reduced motion.
- sequencer.js provides audio-clock lookahead gain scheduling, skip-ahead after stalls, audible-time playhead and latest-bar event quantization. Catch a Pattern samples actual AUTO visual/audio envelope rises, retains row/theme/strength and quantizes them into an editable 16-step loop. It is a trigger capture, not waveform/sample capture. No persistent scene storage or extra selectors.
- makeVoice supports per-row themes and output gates; sequence rows bypass AUTO stutter and CHAOS mutation generation. Shared reverb/echo/delay, ambience, Freeze/Cloud and TRANSFORM remain downstream. Choir uses a steady source gated by the steps, alien themes use locally synthesized phoneme packets retriggered per hit. Mic mode switches to AUTO focus and retains mic-only routing. Recording filenames use sequence for SEQ takes.
- Hidden AUTO stage skips layout/physics to avoid zero-size geometry corruption. Grid stays inside page width with horizontal scrolling and sticky identities on small screens. Existing source-key names preserved; no dependencies. Pattern state stays in this page session.
- Verified in local browser: first-play SEQ, independent theme changes, mute/solo, active playhead, AUTO return, Catch populated rows/themes, light/dark rendering, 1440px grid and narrow viewport. 109 tests pass, typecheck/build pass, no console errors observed. Existing unrelated HEIC bundle-size warning remains. No deployment/commit; local preview port 4174.


## Local only: TRANSFORM replaces Resonator; Dark Choir phrasing

- Replaced modal Resonator DSP/UI with TRANSFORM: Possessed Choir (layered downshifted grains), Alien Machine (ring modulation/nonlinear sidebands), Broken Tape (reverse grains/wow). Character × Motion graph, one Amount dial, off initially / 70% when enabled. Equal-power blend reaches fully wet at 100%; 40–45ms parameter/mode smoothing. No network, samples, deployment or microphone permissions used.
- Existing rack DOM IDs/settings keys retain resonator names for integration compatibility; runtime imports use transform.js/transform-panel.js. Old modal files/tests retired. Live output and isolated microphone recording both use the new processor; clear flushes retained grains at mic focus transitions.
- Dark Choir now has seeded staggered syllables and real breath gaps from an audio-rate phrase buffer, shared by geometry envelopes. Pitch and vowel latch per phrase so automatic Drift cannot continuously slide sustained notes. Lower harmonic shadow. Still synthetic source/filter voices, not a sampled church choir; subjective listening approval remains needed.
- User supplied 4.43s choir WAV inspected locally for sustained RMS (no full breath gaps); no perceptual listening claim. Browser confirmed all modes, graph keyboard updates, full-wet output meter and clean Dark Choir start. 106 tests passed plus local production build; typecheck checked separately. Preview stays local on 4174.


## 2026-12-17 — Audio-clock CHAOS motion and Dark Choir correction (LOCAL ONLY)

- CHAOS associates each accent with a creature and retains a4ms amplitude-envelope trace of its actual audio buffer. Visuals read the exact scheduled start time against output-latency-compensated audibleTime, so bleeps drive pulses. Pitch/vowel mutation envelopes drive temporary axis twists and small bounded sway inside the sculpture canvas, preserving collision/drag layout. No added motion in reduced-motion mode; bypass clears it.
- Diagnosed generic CHAOS ±12semitone sweeps plus continuous Drift/high choir register as siren-producing behavior. Choir/Chant CHAOS now max±0.45semitone and smaller vowel changes. Dark Choir range C3–G5, strengthened glottal/vowel harmonics, removed dissonant shadow oscillator ratios, shorter120ms pitch glide. Automatic choir Drift holds chromatic sung notes with hysteresis; direct manual pitch gestures stay continuous. Existing FX settings remain user-controlled.
- 105 VOX tests pass including PCM-envelope timing/quiet gaps, visual onset/bypass, protected choral mutation range and stable drift note boundaries. Browser exercised Dark Choir +CHAOS100% with no errors and live shape pulses; left paused on Dark Choir with CHAOS30%, Resonator off. Hardware listening not performed; user audition determines timbral preference. TypeScript/build/diff pass. No deployment.


## 2026-12-17 — Resonator and theme-aware CHAOS (LOCAL ONLY)

- Resonator rack module: Glass/Metal/Hollow material buttons, Tune × Decay XY graph with persistent round dot, note/seconds readouts and Mix knob. Tune C2–C6, decay0.15–4seconds; arrow keys, Shift fine drag, double-click resets graph. Selecting a material/adjusting controls enables it; CALM bypasses.
- Final DSP uses original sample-by-sample damped modal poles in `resonator-worklet.js`, with distinct inharmonic/harmonic material ratios, material damping/cutoff, bounded soft-clipped wet output and60ms bank crossfades. Native filter/feedback experiments were replaced after offline validation showed inadequate tails/pitch limitations. Final offline renders have distinct bounded outputs (peak .207–.233 for test excitation), retained late tails at long decay, and exactly zero wet tail on bypass. No hardware listening claim.
- Central post-mix Resonator covers voices, ambience, clouds and vocoder; dedicated mic recording Resonator preserves isolation. Mic-mode changes clear tails and captures; cloud enters mic recording only after a mic-mode capture. Restart cleans processors.
- During work user requested CHAOS and chose both extra theme-matched sounds and voice mutations. Added compact Chaos on/off +Amount module. Original seeded accent generators produce themed fax/data chatter, bleeps, radio fragments, space glides and ghost tones; per-voice pitch/vowel mutations use smooth envelopes then restore base settings. Amount increases density and mutation range. Mic solo suppresses creature Chaos; CALM bypasses it. No borrowed artist name/content.
- 102 VOX tests pass: material stability/decay/distinction/clear, real capture lifecycle, mic graph isolation, 13 distinct chaos accents, smooth mutation restoration, bypass/cleanup. Browser checked graph drag/materials, Computer+Chaos at100% combined with Metal, CALM disables both, no console errors. TypeScript/build/diff checks pass, existing HEIC size warning only. Temporary audit build files removed by clean build. Preview reloaded quiet with Resonator open.
- Local only, uncommitted. Nothing deployed.


## 2026-12-17 — Freeze / Grain Cloud module (LOCAL ONLY)

- Added compact rack module, Capture/Recapture, Texture and Mix dials, captured-waveform XY graph: horizontal scans frozen audio, vertical controls grain size/density. Graph supports touch/pointer/keyboard, visible scan dot and currently playing grain markers. Same rack expansion/style; 30fps only while open, reduced-motion suppresses moving grains.
- `cloud-capture-worklet.js` keeps rolling last2seconds stereo in RAM with silent output. `grain-cloud.js` schedules overlapping sine-squared-window grains using an audio-clock lookahead; no server, model, samples or dependencies. Capture rejects short/silent buffers; recapture lets old grains finish. Source is pre-cloud post-effects mix, so no feedback into capture.
- Cloud monitor enters master before recording compressor. Mic processing output can be captured; extra mic-recording branch includes cloud without feeding capture. Changing mic solo clears capture; CALM bypasses cloud. Pause/hidden tab bypass generation; restart stops nodes/timer. Waveform capture is ephemeral and not saved as settings.
- Browser verified real capture (Recapture/Frozen, waveform), XY texture/position, mix, independent cloud playback with all7voices+ambience off (~−41dB meter), bypass→−∞. No console errors. Mic hardware not activated in QA. Left captured cloud paused, voices/ambience off, mix35/texture45; Play resumes cloud.
- 96 VOX tests pass including chronological stereo ring capture, silence/clear/stop, bounded grain settings, recapture lifecycle, cleanup and mic recording graph isolation. TypeScript/build/diff pass, existing HEIC chunk warning only. No deployment.


## 2026-12-17 — Persistent circular graph marker and reset (LOCAL ONLY)

- Persistent 8px round ambience XY dot, enlarged invisible pointer target. Double-click anywhere on ambience graph resets pitch0 and level20. All five wave markers now also use inverse-scaled SVG circles (6px), avoiding ellipses as graphs stretch. User explicitly requested dots, not ellipses.
- Browser verified drag from dot changes pitch/level together, double-click resets both; circle bounding boxes measure6x6/8x8 at narrow width. No console errors. Build/TypeScript/diff checks pass. No deployment.
- Researched future options only: granular clouds (Tone.js GrainPlayer), spectral freeze/resonance (Ableton), plus proposed tape degradation and motion-linked spatial effects. Not implemented.


## 2026-12-17 — Ambience XY interaction and day/night transition (LOCAL ONLY)

- Ambience graph drag is now independent XY: horizontal pitch −12..+12, vertical level0..100. Native dials remain the value source and synchronize immediately. Shift gives fine pointer control; left/right keyboard adjusts pitch, up/down level. Hover/focus reveals an XY point; accessible description and value report both axes.
- Theme icon now sets/rises vertically with rotation while backgrounds fade; brief warm sunrise/cool moonrise glow. Theme persists as before; reduced motion skips transitions.
- Eight display tests pass including axis independence/clamping/fine control; TypeScript/build/diff pass. Browser diagonal drag verified pitch+6, level40 and both dial rings synchronized. Dark/light toggle and intermediate sunrise screenshot checked, no errors. Reloaded to quiet light preview with Ambience open. No deployment.


## 2026-12-17 — Ambience graph pitch response (LOCAL ONLY)

- Ambience graph spatial frequency follows pitch via 2^(semitones/12): wider at −12, tighter at +12. Level independently controls amplitude. Immediate input updates, also while paused/bypassed; 240 segments preserve curve detail at high pitch.
- Seven display tests pass including wave-crossing density and independent level scaling; build/diff checks pass. Browser verified graph changes at pitch extremes without changing level, no errors; reset pitch0. No deployment.


## 2026-12-17 — Small ambience pitch dial and hover feedback (LOCAL ONLY)

- Added compact 54px pitch dial alongside Ambience Level, −12..+12 semitones, center0, Low/High cue, keyboard support and double-click reset. Parameter smoothing80ms; affects both carrier oscillators and current/future signal playback, plus CALM noise playback rate. Preserved across automatic atmosphere crossfades; CALM resets0. Creature pitch unchanged.
- Subtle pointer-only tonal hover on dials, graphs and effect tabs/power controls; no new shadows/outlines, no hover motion for reduced-motion users.
- 90 VOX tests pass including pitch on active/future packets and fading/new environments. TypeScript/build/diff checks pass. Browser tested pitch extrema during playback, reset and compact layout without errors. Kept local, not deployed.


## 2026-12-17 — Atmosphere crossfades (LOCAL ONLY)

- Added `ambience-mixer.js`: separate outgoing/incoming engines overlap through 1.4-second audio-clock gain ramps, preserving outgoing packets instead of switching oscillator waveforms live. Includes CALM noise transitions.
- Rapid reversals reuse fading layers and anchor ramps at current gains. Level adjustments do not restart fades. Bypass/Pause/mic solo affect all tails; retired engines stop/disconnect after their fades. Mixer stop clears its timer and every layer.
- 89 VOX tests pass, including overlap lifecycle, rapid reversal, CALM, bypass and cleanup. TypeScript/build/diff checks pass; browser sound cycling and CALM exercised without console errors. Local preview left paused. No deployment.


## 2026-12-17 — Automatically matched ambience (LOCAL ONLY)

- User chose automatic matching only, no override selector. Added `ambience-worlds.js` with 13 named environments mapped to sound profiles. Existing panel label updates; level and bypass stay unchanged.
- Shared local procedural engine varies carrier register, interval, waveform, drift, filtering and packet rhythm by theme. New original glass, metallic, choral, glide, data and insect accents; radio keeps Abandoned Transmission. Voices still duck ambience, gaps preferred, continuous voices cannot starve signals.
- CALM explicitly keeps old soft noise. Mic solo still excludes ambience. No remote services, samples or new dependencies.
- 86 VOX tests pass, type/build/diff checks pass (existing HEIC size warning). Browser verified Dream→Floating Lights, keyboard sound change→Empty Cathedral, CALM→Soft noise, no console errors. Left local preview paused on CALM. No deployment.


## 2026-12-17 — Transmission audibility fix (LOCAL ONLY)

- Found excessive attenuation (.018 bed and .12 duck) plus a 450ms all-voices-quiet gate that could indefinitely prevent transmission packets.
- Raised bed to .13, duck floor to .55, packets to 1.8–2.3 gain; moved carriers into 150–390Hz for better audibility. Prefer 75ms gaps; allow subdued transmissions after 3.5 seconds beyond the random cooldown if voices continue.
- 84 VOX tests pass, including continuous-voice starvation regression. Browser OfflineAudioContext rendered 16-second checks at master40%: ambience100% with continuous activity −33.8dBFS RMS, peak .086; quiet-voice case −28.5dBFS, peak .165; bypass exactly zero. This is measured output, not a hardware listening claim. Temporary render harness removed.
- Verified app Ambience100%, no console errors; left paused with level20%. Mic solo still intentionally silences ambience. TypeScript/build/diff checks pass, no deployment.


## 2026-12-17 — Rack expand/collapse motion (LOCAL ONLY)

- Added 200ms eased module width transitions, 160ms incoming control fade/slide and 90ms outgoing fade. Interrupted transitions start from their current rendered widths; collapsed controls are inert and hidden after fading.
- Reduced-motion users receive immediate state changes. Browser checked switching and closing modules, no console errors. TypeScript/build/diff checks pass. Not deployed.


## 2026-12-17 — Interactive effect diagrams (LOCAL ONLY)

- Replaced six static rack SVG illustrations with parameter-responsive grids, paths and nodes. Graph drag and keyboard input update the existing native dial source; knob, graph and value stay synchronized.
- Only the open module animates, capped at 30fps. Playback sweep and timing/motion diagrams stop when paused, bypassed, hidden or reduced motion is requested. These are parameter diagrams, not measured audio waveforms.
- Verified reverb graph→knob and knob→graph updates in local browser, light/dark screenshots and no console errors. 83 VOX tests, TypeScript and build pass; existing large HEIC build warning remains. No deployment.


## 2026-12-17 — Abandoned Transmission ambience (LOCAL ONLY)

- Added procedural drifting carriers, varied broken signal packets and intermittent static in `transmission-ambience.js`. Packets wait for voice-envelope pauses and an irregular cooldown; existing signals duck when voices resume.
- Existing Ambience level and bypass only, with a small current-world label. Normal sound selections use transmission; CALM preserves soft noise. Mic solo and Pause silence the ambience.
- No samples, services, dependencies or deployment. Current working tree still includes earlier local alien/mic work.
- Validation: 77 VOX tests pass, TypeScript and production build pass (existing HEIC size warning). Local browser panel, playback, bypass and console checked. Creative listening/tuning remains for the user; no claim of hardware audio audition.


## 2026-12-17 — Codex — MIC owns solo scene, independent of Record

- User confirmed only hear vocoder/effects whenever MIC is on; hidden creatures stay silent. MIC off should shrink/fade YOU and gently zoom/fade creatures back. Moved focus ownership from recorder callbacks to successful mic activation/stop. Record start/stop no longer exits solo.
- creatureMonitor ramps0/1 over180ms; all other shapes fully invisible in mic-focus. YOU is centered150–240px, source-resolution resized, live envelope preserved. Stop mic immediately ends capture, restores monitor/physics, runs350ms YOU shrink/fade and400ms creatures zoom/fade; guarded timer hides YOU afterward. Rapid toggles cancel prior exit; reduced motion skips animation. Existing selected creatures retained, all seven start only on first-ever experience as before.
- Removed mic activation reflow call because newest request is centered solo, not shared eight-body scene; prior physics support retained but paused during mic solo. All74 tests/TypeScript/build/diff passed, local tab57 refreshed/no errors. Actual mic animation audition requires user activation; not recorded by assistant. LOCAL ONLY, no deploy.

---

## 2026-12-17 — Codex — Solo monitoring and visual focus during mic recording

- LOCAL ONLY. Mic-only recording starting/recording states now fade creature dry/effect returns AND ambience through creatureMonitor gain to 0 over100ms. Mic private monitor/effects remain audible. Stopping/idle/error restores gain1 and scene. Master volume/mute unchanged. Full-mix recording unaffected.
- Stage mic-recording class dims nonmic shapes to6%, centers YOU at150–240px, fades it in, keeps input pulsing and red label. Resizes drawing buffer to focused size for crisp output; return restores size/positions. Reduced-motion respected. Physics/other seven redraws paused while solo; alien scheduler skips generating new phrases. Existing voices retain settings.
- Added ideal10ms input latency constraint; actual device/browser may differ. Worklet uses current 20band filterbank with3ms attack and no frame/FFT/grain buffering; moved character lookup out of sample loop. Synthetic Node benchmark processed10s audio in1.551s (CPU throughput, NOT measured microphone latency). Existing onset test <25ms excludes hardware/browser. All74 tests passed before tiny lookup hoist, five mic tests passed after; TypeScript/build/diff passed. Tab57 refreshed/no console errors. Actual hardware recording audition still user test, capture not activated by assistant. No deploy.

---

## 2026-12-17 — Codex — Local mic-only recording and all sound vocoders

- User asked to record only mic vocoder with effects and enable mic for all sounds. Record now selects micMix.recordSource when mic is active, otherwise existing master compressor. New mic-mix.js owns a private dry/Reverb/Echo/Delay path and volume/mute compressor tap; creatures/ambience never feed it. Monitor still hears entire instrument. No extra mode toggle, small MIC badge beside recording control. Take filename includes -mic. Source stays fixed within take; mic toggle finishes current recording before switching, mic-off saves active solo take.
- Worklet vocoder-28 supports all 13 profile keys with distinct carrier registers/waves/noise/formant shifts. These are vocoder interpretations of sound characters, not sampled CHANT playback. Changing selector keeps capture active. Mic activation no longer forces Abyss. Existing local mic permissions/lifecycle maintained.
- All 74 tests pass incl graph-isolation test for creature/ambience exclusion with all private effects reachable, and supported/audible/distinct output for each vocoder. TypeScript/build/diff pass. Actual microphone recording listening remains user test; assistant did not activate capture. Local only, no deployment.

---

## 2026-12-17 — Codex — Real local channel vocoder

- User rejected amplitude-triggered mic synthesis as useless, requested vocoder for recording alien speech. Replaced syllable generator in alien-mic-worklet.js with 20 log-spaced analysis/resynthesis bands (100–6500Hz), 3ms attack/35ms release envelopes. Microphone spectral envelopes shape rich alien harmonic/noise carrier; no dry voice path, no autogenerated phrases in mic output. Three carrier registers and formant shifts for Abyss/Swarm/Cipher. Outer filter now lowpass preserves consonants. Worklet cache version vocoder-27.
- Existing mic output routes through dry/effects/master/analyser and WAV recording; input scope remains separate. Eight-body mic physics unchanged. No microphone activation by assistant; actual user voice sound/latency and recorded audition still need listening.
- All 72 tests pass incl new equal-level different-frequency articulation test and synthetic worklet onset <25ms (device latency excluded), polarity invariance/no dry path, finite bounded output, silence and shutdown. TypeScript/build/diff pass. Tab57 refreshed and Alien Abyss selected; mic off. LOCAL ONLY, no deploy. Screenshot effects clarification remains pending from earlier turn; only Space Radio/98BPM/Drift100 known defaults were changed.

---

## 2026-12-17 — Codex — YOU rejoins shared grid physics

- User rejected separate mic area. Removed reserved side/bottom dock. MIC now adds red button-shaped geometry to blob-field as an eighth physics body; activation reflows all eight into spaced rows. It shares Drift, drag/release velocity, wall bounces, contact correction and momentum transfer. Audio still has seven generated voices plus independent mic synthesis.
- Added optional collisionRadius to drift engine; while mic is active all bodies reserve full expansion clearance. Responsive sizes fit 4x2 desktop or 2x4 portrait arrangement; mobile stage min-height680. Mic label/shape z-index keeps YOU visible, label red with white text; arrow-key positioning supported. Mic off restores normal seven-body layout sizing.
- All 71 tests pass including desktop/mobile eight-body clearance and thrown mic momentum transfer. Build/TypeScript/diff pass. Local preview tab57 refreshed, no errors, microphone not activated by assistant. User should activate MIC and audition dragging. No deploy.

---

## 2026-12-17 — Codex — Mic identity space and stronger input meter

- LOCAL ONLY. Header order Home, theme, MIC; active MIC expands a raw-input waveform. Analyser is read-only input visualization, never routed to audible output. Latest user reported YOU overlapping other shapes and weak waveform.
- Mic creature now mounts outside blob-field in a reserved right-side stage area on desktop; mobile reserves a lower stage area and increases stage minimum height. Mic size 80px and full pulse retained, red ink retained; moving grid excludes that space. Input scope increased to 180x28 CSS px, 1.6px red min/max trace, display-only gain bounded at 28x and based on peak; no audio gain change. Near-silence draws subdued baseline.
- Build/typecheck/diff passed. Live microphone layout still needs user activation to judge, capture not activated by assistant. Local mic-25 preview only; no deploy.

---

## 2026-12-17 — Codex — Mic triggers synthesis, never voice playback

- User corrected mic behavior: do not hear transformed human voice, use voice only to trigger alien synthesis. Replaced dual-grain pitch shifter with envelope-driven independent oscillators/syllables. Raw input used only for squared amplitude measurement; no waveform playback or pitch tracking. Loudness plus attack slope estimate urgency (not semantic emotion recognition).
- Worklet emits envelope/urgency; eighth shape uses generated envelope. Alien listeners retain utterance peak energy/urgency and respond faster/more agitatedly after louder sharper speech. Eighth geometry uses #b54d46 matching active mic button in both themes. Worklet URL version trigger-26 avoids stale cached code.
- All 69 tests pass, including input polarity invariance, louder-input urgency, distinct character synthesis, silence and stop. Build/diff pass. Refreshed local tab 57, no console errors, mic left off. Actual mic listening remains user test. Local only, no deploy. Supersedes pitch-shift implementation described below.

---

## 2026-12-17 — Codex — Local eighth-creature microphone

- LOCAL ONLY, uncommitted, no deployment. Added one header MIC icon; user activates capture. AudioWorklet performs dual-grain pitch shift (~6–46ms algorithmic delay), ring coloration/gate, character-dependent radio filter; output feeds existing dry/effects/master/recording path. No upload or speech recognition. Real mic listening/latency test still needed; assistant did not request or activate capture.
- Mic creates separate eighth icosa/octa wireframe labeled 08 YOU with immediate input envelope scale. It is stationary, not part of seven-voice Drift physics. Enabled aliens yield on speech and reply after ~420ms silence plus variable response delay, using input energy as a response seed. This is reactive synthesis, not semantic understanding.
- Toggle off, tab hiding, page exit, audio restart, device end and choosing non-alien sound stop capture/tracks; pending permission requests are cancelable and late streams closed. Safari audio session set play-and-record during capture and restored afterward. Main iframe allows microphone; VOX route policy is self only. Other route policies unchanged.
- Build/TypeScript pass; all 68 VOX tests passed including synthetic worklet speech/silence/stop tests. UI no console errors, mic remains off. Tab 57 selected Alien Abyss for audition: http://127.0.0.1:4174/hella-vox-app/?v=mic-25&theme=studio . Production remains a05b92c.

---

## 2026-12-17 — Codex — Local evolving alien speech experiment

- LOCAL ONLY per user. Added Alien Swarm, Abyss and Cipher to sound profiles/menu with ambience mappings and dedicated alien-voices.js. Production stays a05b92c public light default. Do not deploy alien work without authorization.
- Replaced initial 28s loops with per-context/character scheduler for enabled participants. Variable-length synthesized replies reuse/mutate motifs, with variable gaps and occasional overlaps. Pending reply determines both interruption timing and urgency. Timers/sources cleaned when voices leave.
- Latest tuning replaces FM bleeps with glottal harmonics/subharmonics, three moving formant resonators, stable phoneme mapping, consonant closures/hiss, syllabic stress and question/answer pitch contours. Routine bleeps removed, brief opening static retained. Shape envelopes follow generated syllables. No human recordings or YouTube samples used.
- Two focused alien tests pass (150 planned replies, bounded finite audio and silent edges for all three sounds), build passes, live local meter output/no console errors verified. Subjective sound quality awaits user listening. Tab 56 left paused on Alien Abyss, Stutter off for audition. Local URL http://127.0.0.1:4174/hella-vox-app/?v=alien-24 . Changes uncommitted.

---

## 2026-12-17 — Codex — Public light default and theme toggle

- User requested light as the main VOX default and the icon theme switch for everyone. Removed design=1 gate, set initial HTML/iframe surface light, save selection under vox-theme. Explicit theme URLs still override saved choice; otherwise fresh users get light. Browser theme-color follows selection. Wrapper/script version theme-23.
- Local QA verified ordinary URL starts light with visible toggle, switching to dark survives a fresh ordinary navigation. TypeScript/Cloudflare build/diff checks passed. Deploy through origin/main; supersedes all older preview-only/theme-hidden instructions.

---

## 2026-12-17 — Codex — Approved interface deployed

- User explicitly approved and requested deployment. Release f123ee0 pushed to origin/main. Cloudflare Pages and GitHub build/deploy checks all completed successfully.
- Live /vox serves layout-22. Personal light/dark comparison: https://hella.rich/hella-vox-app/?v=f123ee0&design=1&theme=studio . Standard /vox stays dark and hides the preview switch as intended.
- Release checks: all 63 VOX tests, TypeScript, Cloudflare production build and diff check pass. Live direct load/refresh verified ready=true, light grid 32px square, header divider 0px, inverted labels #4b4b4b, no footer. Verified ArrowRight Robot→Dream, Delay expansion, first Play seven voices/output meter, Pause retains selections; no browser console errors. Audio engine and physics unchanged. Main matched origin/main after release; this entry is a documentation-only follow-up.

---

## 2026-12-17 — Codex — Subtle square grid and cleaner header

- User approved reversed light-theme voice labels: charcoal #4b4b4b with #efefef text, no border/shadow, positioned below expanded geometry. User then chose a fine square grid in both themes and removal of redundant top horizontal divider.
- Added CSS-only 32px square canvas grid: light theme graphite at ~4.7% opacity, dark theme pale gray at ~4%. Removed header border-bottom in both themes. Existing audio, motion and geometry logic unchanged. Local layout-22 preview rebuilt, screenshots checked in both themes, computed grid 32px/32px and header border 0px. Build/diff checks pass. Deliverable tab 51 left in light mode; still unpublished.

---

## 2026-12-17 — Codex — Centered header and responsive full-width rack

- User chose full viewport width up to a centered maximum and an expanded effect filling remaining rack width. Implemented 1920 CSS px cap, centered logo, removed subtitle and footer/credits UI, replaced named theme buttons with one sun/moon switch in header (still design=1 only). Sample licenses/source attribution files preserved.
- Preview: http://127.0.0.1:4174/hella-vox-app/index.html?v=layout-22&design=1&theme=studio . Production remains cf41559; unpublished local comparison. Expanded module has no desktop max width; graph and dial sizing adapt across available space. Mobile rack scroll stays internal.
- Verified desktop 1280px rack ends exactly at final tab, 2560px viewport centers a 1920px shell, logo centered at both widths. Fixed intrinsic grid minimum causing phone overflow; final 390px client and scroll widths both 390. Light/mobile and desktop screenshots inspected, viewport reset, deliverable tab 50 opened. Build and diff check pass; earlier full 63 tests and TypeScript check passed. No audio/physics engine changes.

---

## 2026-12-17 — Codex — Clean surface controls and personal light/dark comparison

- Latest user feedback: remove mixed button heights, white outlines/drop shadows, effects/motion rack header/container and explanatory microcopy. Play/Pause icons only; round recording control with red active dot; better simple sound selection; master volume as a knob. User then said the latest cleaner UX/UI is much better. Preserve that base; do not return to the beveled/shadow-heavy interface.
- Replaced native long sound selector with compact sound-name button and anchored two-column sound picker. Left/Right still cycles sounds globally except range/text inputs; menu supports click/Enter, Escape and outside dismissal. Ten sounds, current selection and index synchronized. Record is a 44px circle with red breathing dot while recording (static with reduced motion), Play/Pause icon-only with accessible labels. Master Volume is a 44px dial. Regular control buttons share 44px height; vertical rack tabs remain module-sized navigation. Shuffle moved to header. Removed visible instructional rack text, colored outlines and button shadows.
- User requested a personal alternative theme from attached monochrome reference, then explicitly no drop shadows or outlines for white version. Current local preview: http://127.0.0.1:4174/hella-vox-app/index.html?v=studio-21&design=1&theme=studio . Theme switch bottom right offers Dark/Light, shown ONLY when design=1. Theme query/localStorage preference does not affect ordinary non-preview URLs. This is a design comparison control, not authenticated access. Production remains cf41559; UI work is still local/unpublished.
- Reference PNG sampled with standard-library decoder at /tmp/vox-palette.py: dominant outer #dbdbdb, main #efefef, controls #e9e9e9, dark keys/details #4b4b4b. Light theme uses those values, subtle monochrome grain, dark line geometry, monochrome controls. Recording dot remains red only while recording as previously requested. Latest override removes all light-theme shadows and panel/button borders; functional graph lines and dial indicators retained.
- Theme switch changes styles/ink only, without reinitializing audio or restoring presets. Verified Dark Choir + 27% master volume persisted when switching Light→Dark; verified CALM Dream/32%, three selected paused voices, effects and motion persisted through Dark→Light. Light visual QA reported zero computed button borders and zero shadows across stage/rack/buttons. Sound picker selection, WAV recording completion, round recording radius and red active dot rgb(227,78,85) verified; no console errors.
- All 63 VOX tests/type check/build/diff check passed after theme implementation; subsequent white-only CSS cleanup rebuilt successfully. IAB deliverable tab 49 shows personal theme preview; viewport reset at finish. Main changed files: public HTML, instrument.js, sculptures.js (theme-aware stroke ink only), wrapper version, handoff/docs. Geometry, motion and sound engines unchanged. CSS is a working design comparison and should be consolidated around final chosen theme before publishing.

---

## 2026-12-17 — Codex — Aligned expandable rack preview, no purple

- User rated dimensional preview ~50% better, requested exact toolbar alignment, sound switching with arrow keys, removal of visible frame lines around shapes, and a rack closer to plugin reference screenshots. Explicitly confirmed compact vertical tabs with one expanded module and Left/Right everywhere except native inputs/dials. Then explicitly said no purple.
- Current UNPUBLISHED preview is http://127.0.0.1:4174/hella-vox-app/index.html?v=rack-19 (also /vox). IAB deliverable tab 48 showed final preview. Production remains cf41559 (CALM + recording); this design has not been committed or pushed. Current working files retain all changes.
- Toolbar now uses one measured 44px height and identical Y baseline for Play/Mute, previous/next arrows, sound selector, Calm, Record, Volume. Removed label rows that created mismatched baselines. Recording download uses a compact download link to keep the row stable. Mobile volume corrected to one inline flex row, also 44px; root clientWidth/scrollWidth both 390 in QA.
- Replaced four-card effects view with extensible horizontal rack: Stutter, Drift, Reverb, Echo, Delay, Ambience. One expanded module shows real parameter dial/power plus an aria-hidden illustrative effect diagram; others are compact vertical tabs with enabled LEDs. Rack scrolls horizontally on phones and reveals the selected module without page overflow. Future module markup can use the same data-module/tab/body pattern. Existing DSP parameters/engines unchanged.
- Root cause of shape frames was generic button box-shadow leaking onto .blob hit targets. Scoped generic button styles with :where(:not(.blob)) and explicit transparent/shadow-free blob reset. Browser computed all seven backgrounds rgba(0,0,0,0), boxShadow none. Geometry and physics modules untouched.
- Removed purple controls and changed Nova's old lavender line color to slate blue #8fa9cf. Accent set is teal, blue, amber and coral. Calm button now blue-gray. CSS consolidated with existing local PostCSS utility (not a new dependency), removing unused rules/overrides, ~31.1KB→25.3KB before final alignment fixes.
- Sound selector Left/Right now cycles characters while focused; dedicated previous/next buttons do the same. Range/input/textarea/contenteditable fields retain native arrow adjustments; modifiers/dialogs ignored. Verified Robot→Dream on selector ArrowRight, Reverb 48→49 without changing sound, Stutter tempo 120→121, and sound switching from a focused Calm button. Rack selection leaves exactly one active module.
- All 63 VOX tests, type check/build/diff check passed. Local desktop/mobile no console errors. Final screenshot shown inline and preview opened for review, then viewport override reset. UI still pending aesthetic acceptance; do not deploy this unreviewed design automatically.

---

## 2026-12-17 — Codex — Dimensional interface preview, unpublished

- CALM + WAV recording commit cf41559 was deployed and verified live: HTML, instrument bundle and recording-worklet byte matched; production CALM/record/stop produced a WAV link with no errors.
- User requested a UI redesign preserving geometry/interaction, supplied plugin screenshots, then rejected the first warm/flat dock as ugly. Latest direction explicitly matches examples' cool charcoal/blue-gray colors, dimensional panels, inset displays and colored rotary controls. Do not return to the rejected warm flat theme.
- Current working changes are an UNPUBLISHED local preview at http://127.0.0.1:4174/hella-vox-app/index.html?v=dimensional-18 (also /vox). IAB deliverable tab 47 shows this preview. Production still cf41559; no UI redesign commit/push made. User asked to see a version first. Keep developing from current files if they approve/refine.
- New UI: smaller HELLA.VOX header, canvas-first layout, Play/Mute/Unmute action labels with existing mute/Space behavior, main sound/Calm/Record/volume controls, Effects and Motion & rhythm disclosures, independent effect power switches and colored mix dials. Effects open initially for visual review. Audio recovery moved into Help; waveform is an output meter. New UI CSS replaces old production stylesheet; dimensional pass currently uses an override section for review, to consolidate after direction is accepted. Plan/research in docs/VOX-INTERFACE-PLAN.md describes earlier direction and may need rewriting around final accepted design.
- Effect dial overlays retain native range semantics for keyboard/screen readers and add vertical/horizontal pointer drag, Shift precision, double-click default. Verified Reverb pointer drag 48→68 and ArrowRight 68→69 with ring/readout following. Muted all seven selected shapes for review; rotation/Drift/physics retained. No engine/geometry/physics module edits in this interface pass. Dimensional preview uses reference colors rather than prior warm-only plan.
- Type check/build and all 63 VOX tests passed after dimensional changes; no console errors in local preview. Screenshot shown inline and preview opened visibly for user. Previous mobile layout passed before dimensional styling; dimensional mobile needs final review if direction accepted. Keep 44px touch targets in final pass (prototype effect power switches currently smaller), consolidate CSS and recheck contrast before publishing.

---

## 2026-12-17 — Codex — CALM and downloadable WAV performances

- User clarified favorites should be recorded audio, saved to Downloads with structured unique names, rather than editable scene snapshots. Implemented CALM + RECORD/STOP, elapsed timer and latest DOWNLOAD WAV link in the existing voice module. No scene library/import UI or recording storage account added.
- CALM loads DREAM, three sustained voices initially C4/G4/C5, 60 BPM, Stutter/Random off, Drift on at 8%, Reverb 48% on, Echo/Delay off, pink ambience 12%, volume 32%. Existing Hush mute is respected. Applying CALM marks the session started so the next Hush click mutes instead of enabling the full seven-voice defaults. Initial positions avoid large displacement of the intended pitches on loading.
- Original AudioWorklet captures post-compressor stereo output (including effects, ambience, master level and Hush), emits bounded PCM chunks and flushes partial tails. Worklet output is silent to prevent doubling monitored audio. No microphone, server upload or encoder dependency. PCM16 stereo WAV uses native sample rate with short de-click fades. Five-minute cap and hidden-tab/recovery stop-save behavior bound capture memory. Explicit download link remains for browser download restrictions.
- Names include starting sound, tempo, UTC timestamp with milliseconds and full random UUID, e.g. hella-vox_dream_60bpm_20261217T213052-012Z_52e5b3d3-6810-49c7-965e-58ac5d75025b.wav. New takes get fresh IDs. Browser download-folder preferences still apply.
- Sixty-three VOX tests pass: CALM settings, validation, WAV headers/size/taper, filename uniqueness, worklet mono/stereo/clipping/partial tail/exact cap, startup cancellation, stop/restart lifecycle, plus prior tests. Type check/build/diff check pass. Embedded test browser captured audio but could not expose blob downloads; verified actual native Chrome downloads instead. Two distinct files completed in Downloads, stereo 48 kHz PCM16: 4.139s peak .225 RMS .0555 and 24.885s peak .2882 RMS .0595, no clipping. Closed native test tab; Safari untouched. Hidden mobile QA confirmed compact controls and CALM retaining Hush. Mobile shell min-height 960px preserves canvas space. Release calm-16.

---

## 2026-12-17 — Codex — Theremin, space themes and quiet ambience

- User selected THEREMIN, DEEP SPACE and SPACE RADIO, background ON quietly with first HUSH start, automatic theme matching. Added three original oscillator engines with continuous pitch glide, soft spectra and restrained modulation, in the existing VOICE selector. No new sample downloads or runtime dependencies.
- Added procedural white/pink/brown noise with bounded, normalized tapered buffers, per-theme high/low-pass filters, slow gain/filter crossfades, independent AMBIENCE ON/OFF and level (20% initially). Ambience bypasses rhythmic/effect processing, feeds master/Hush, pauses while hidden and rebuilds on audio recovery. No therapeutic-frequency or anxiety-prevention claim. All ten themes mapped.
- Increased activated canvas scale from 1.12 to 1.32; enlarged collision/boundary radii accordingly, with compact idle dimensions making space for triggered expansion. Original smooth breathing retained.
- Primary research in docs/VOX-SOUND-SOURCES.md: CC0 Zane Little theremin pack, GitHub VCSL CC0, NASA mission audio/sonifications subject to asset-specific media guidelines. No NASA/theremin recordings imported for this release; CHANT's existing CC0 samples unchanged.
- Fifty-four VOX tests pass, including colored-noise spectral ordering/bounds/seams/repeatability, all-theme mapping, smooth-engine free pitch/cleanup and ambience source cleanup. Type check/build/diff check pass. Local browser ran all seven new voices, automatic ambience and independent bypass; no errors. Three-voice offline renders with ambience had peaks .0625 (theremin), .0717 (space), .0549 (radio), no clipping. Preview WAVs in session visualization directory, generated by /tmp/vox-audio-render/render-space.mjs. Narrow screens use a taller 920px minimum shell so all seven enlarged shapes have collision space; controls remain reachable by scrolling. Release space-15.

---

## 2026-12-17 — Codex — Independent effects, throw physics and full-start HUSH

- Replaced exclusive effect mode/shared amount with three compact rows: individual Reverb/Echo/Delay amount and ON/OFF, freely mixed. Changing an amount enables that effect; bypass preserves amount. Validated state persists in localStorage, guarded for unavailable storage. Independent feedback remains below .7; bypass fades output over 50 ms. No new dependencies.
- User confirmed first HUSH click starts the full experience; later clicks mute/unmute. First click (or Space) enables all seven voices, Stutter, Random, Drift and all effects at their retained amounts. Initial button readout is START. Later mute preserves selections, rhythm, effects and motion.
- Pointer release now derives capped velocity from recent normalized samples, rejecting stale gestures. Thrown bodies bounce at walls, exchange momentum on contact, and damp over seconds back into the prior Drift state or rest with Drift off. Predictive organic flow retained; contact solver uses expanded singing radii. Activated sculptures smoothly expand more; compact base size leaves room for all seven expanded bodies. Removed requested Tap/Drag instruction sentence, retained keyboard hints.
- Forty-eight VOX tests passed including independent effect bypass/mix, release cap/staleness, wall bounce, collision energy transfer, return to rest/Drift and compact expanded-shape spacing. Type check, production build and diff check passed. Local hidden browser verified full start, all effects/rhythm, throw movement affecting neighbors, Hush state retention, effect 67% retained while OFF after reload; no console errors. Narrow-screen QA caught effect readout overflow; mobile uses a full-width three-effect row above Rhythm. Release motion-14.

---

## 2026-12-17 — Codex — BINARY and hybrid human CHANT

- Added BINARY to the existing VOICE selector: two-tone digital bit bursts, byte pauses, gentle edge envelopes and FM color. TALK gives changing phrases; HOLD sustains. Default remains ROBOT. Seven total characters, no extra panel.
- Added CHANT using four actual human A-vowel sustains from Karoryfer Samples’ CC0 legato vocal tutorial, pinned commit fac6461ee4c7f498b23246eced644616fa58d2ec. Bundled mono 32 kHz / 16-bit crossfaded loops total 624,816 bytes, fetched only on first CHANT use and cached per AudioContext. Full license and transformation/provenance are under public/hella-vox-app/samples; Credits links source. No Omen recording, score or lyrics, no Splice assets or credits used.
- CHANT combines adjacent-root equal-power sample crossfades, two lightly detuned singers, smooth pitch/vowel motion, sample-clock original syllable/consonant envelopes and cathedral room. TALK follows the existing 20–320 BPM control; HOLD sustains. On sample network failure, a visible notice accompanies local choir synthesis fallback. Cancellable async startup prevents mode-switch/stop races.
- Forty-three VOX tests passed, including CC0 asset format/size/loop boundary, loader caching, chant phrase timing/tempo and node cleanup, plus BINARY bounded patterns. Type check and production build passed. Hidden local browser exercised seven CHANT voices, HOLD, Drift, BINARY TALK and Hush retaining all selections; no console errors.
- Offline three-voice 12-second WAV previews saved in the session visualization directory as binary-preview.wav and chant-preview.wav. Unnormalized raw peaks .042 / .061 respectively, no clipping; audition files level matched. Release binary-13.

---

## 2026-12-17 — Codex — Airy, human DARK CHOIR quality pass

- User chose DARK CHOIR first, freely experimental pitch behavior, and immediate/local playback with AI-assisted sound design. After listening to level-matched comparison previews, requested more human and airy. No neural model was trained or added to runtime.
- Added a dedicated local source/filter choir engine: three independent glottal-style singers per shape, softer harmonic tilt, restrained detune/vibrato, slow individual phrasing, vowel-shaped breath plus a quiet air layer, and a reduced dissonant shadow. Slow formant wandering and the audio-clock breath envelope keep the result alive. Removed scale snapping; root pitch glides freely.
- DARK CHOIR uses a darker stereo cathedral impulse with pre-delay/early reflections and a 4.8-second buffer. Other characters retain the existing room. Preset room changes briefly crossfade the wet path, and character transitions use a short voice fade. Noise/room buffers cache per context. No model/sample downloads or new product controls.
- Installed node-web-audio-api only under /tmp/vox-audio-render for offline rendering. Same Web Audio choir engine rendered seven voices through effects/compression, 15 seconds in ~1.55 seconds on this Mac. Raw representative RMS .0509 versus previous-style .0471, peak .2424, with no clipping. Matched audition RMS .085. Browser/runtime dependencies unchanged.
- Audition WAVs in /Users/design/.codex/visualizations/2026/12/17/01a284f2-7687-75d1-9dcf-b14ef1cb30e0/: dark-choir-previous.wav, dark-choir-layered.wav (first pass), dark-choir-airy.wav (user-directed refinement). Temporary render script: /tmp/vox-audio-render/render.mjs.
- Thirty-five tests passed, adding bounded/repeatable smooth choir breathing, full node cleanup, fractional free pitches, stereo IR pre-delay/decorrelation/decay. Type check/build passed. Local browser ran all seven choir voices with Drift, Hush retained all selections, arrows switched to DROID and back, and no console errors. Release choir-12.

---

## 2026-12-17 — Codex — Hush mute toggle and sound keyboard shortcuts

- User requested HUSH ON/OFF, Space doing the same, and arrow keys switching sounds. Hush now fades master output without stopping or clearing selected voices. Button remains usable with no voices, shows ON/OFF and aria-pressed; status shows HUSHED while muted. Volume changes and audio recovery preserve the mute state.
- Space toggles Hush even when a shape/button is focused, avoiding a second native button activation. Left/right cycle through the five VOICE characters; up/down on a focused shape still changes pitch. Native inputs/selects retain their normal arrow behavior. Updated visible hints, About and per-voice accessible descriptions.
- Internal voice disposal remains separate for page exit/hidden cleanup and audio context rebuilds. Muted shape pulses ease down while rotation/Drift can continue.
- All 32 tests, type check and production build passed. Local browser verified one selected voice remains selected while HUSHED, output falls to −∞ dB, Space unmutes and mutes from both button/shape focus, Right changes ROBOT to DREAM while keeping the voice active, and no console errors. Release analog-11.
- User next requested a deeper sound-quality pass using DDSP/neural/preset-fitting ideas as reference. Asked which character to refine first, musical behavior, and local preset design versus a runtime neural model. Awaiting answers before dependent sound redesign; keep current browser instrument as the product scope.

---

## 2026-12-17 — Codex — Analog DROID / COMPUTER with TALK and HOLD

- User supplied two YouTube references for R2-D2-style analog chirps and old computer bleeps, and chose both phrases and sustained tones. Added DROID and COMPUTER to the existing VOICE selector; ROBOT remains the default. A small TALK / HOLD switch appears only for those two characters.
- New digital-voices engine uses locally generated oscillators, FM, filtered square/sine tones, sample-clocked pitch curves, short syllable envelopes and pauses. DROID slides through pitches; COMPUTER uses shorter stepped bleeps. HOLD sustains a tone controlled by the pitch/vowel field. Drift controls root pitch, FM brightness/filter and pan; phrase envelopes also drive shape breathing. Existing Stutter/Random/effects still apply. No downloaded audio or voice samples. Reference audio could not be directly analyzed through the available YouTube tooling; these are synthesized interpretations, not exact recreations.
- Final production verification of flow-9 showed missing initialized shapes in IAB despite exact deployed JS/HTML matches and successful Cloudflare deployment. Local/native Safari worked. Consolidated VOX into one ~32 KB classic deferred script using a small shared Vite/esbuild plugin for production and dev. Moved maintained modules from public into client/src/vox; tests import that source. This removes the multi-request module graph and lets the build validate the former inline script.
- Responsive review caught shapes crowding after resizing with Drift off. Separation now runs after layout, Scramble/manual positioning, as well as flowing movement; added a resize/collapsed-layout regression test. Mobile sizes remain adapted to available space.
- Thirty-two tests passed including repeatable varied phrases with pauses, bounded pitches/smooth envelopes, TALK/HOLD graph continuity and cleanup, offline separation, long-running avoidance and existing audio/motion checks. Type check and production build passed. Local browser checked DROID/COMPUTER TALK/HOLD with active voices, Drift/Stutter/Random, returning to vocal modes, mobile controls, positive separation after resize and no console errors. Release entry is analog-10.

---

## 2026-12-17 — Codex — Organic separated Drift and Safari recovery

- User requested organic movement without overlapping shapes and reported Safari silence despite a moving waveform. Other Safari sites played sound. Inspected native Safari: VOX tab unmuted, signal present. After opening the revised local instrument, user confirmed sound working; exact prior hardware/session cause was not established.
- Replaced independent Drift paths with shared pixel-space flow, predicted proximity avoidance, gentle tangential passing, damped velocity, soft inward steering and substepped contact constraints. Collision radius includes the maximum breathing silhouette plus clearance. Dragged shapes retain priority. Deleted the retired single-object Drift implementation/tests.
- Compact layout uses a spaced two/three/two starting arrangement and adaptive sizes; short mobile viewports can scroll instead of compressing the canvas into overlapping voices. Pitch and formant automation uses at least 350 ms glide while drifting.
- Audio activation now waits for a running context before enabling a voice, anchors parameter automation, requests Safari playback session when available, and handles canceled pending starts. Added ENABLE SOUND / SOUND ON inside the existing waveform, rebuilding the context while restoring selected voices. No extra control panel. Audio automation has a guarded hold fallback.
- Twenty-eight tests passed: 3-minute non-overlap simulations at three speeds on desktop/mobile, bounded per-frame movement, pinned drag priority, audio resume failure/closed handling, automation fallback, and existing synthesis/rhythm/geometry checks. Type check/build passed. Browser checked recovery preserves an active voice, Drift at max speed, desktop/mobile actual silhouette gaps, and no console errors. Native Safari revised instrument showed four active voices and user confirmed audible sound. Version flow-9.

---

## 2026-12-17 — Codex — Breathing rotation, Drift and voice characters

- User requested continuous 3D rotation, smooth expanding/contracting, effect names replacing SPACE, and Drift moving shapes through actual sound coordinates. Chose all seven shapes moving with only enabled voices audible, one global VOICE selector, and ROBOT as default.
- Shapes now turn continuously through 3D angles while silent or singing, with critically damped easing on expansion/contraction and slow free breathing. Reduced-motion keeps geometry static. Existing frame loop retained.
- Added DRIFT ON/OFF and independent speed below Rhythm. All shapes travel through bounded pitch/vowel coordinates, updating active audio and panning with glide. Gentle inward flow near edges, manual drag takeover and velocity reset on release avoid jumps. No automatic voice activation.
- VOICE selector: ROBOT uses stronger harmonics, resonant vowels and ring modulation; DREAM uses softer harmonics, wider resonances and longer envelopes; DARK CHOIR uses a higher register, layered detuning and D-minor pitch selection. Synthesized characters, no voice samples. Wave changes briefly fade down/up. Stutter defaults OFF for sustained sound; Random is disabled while bypassed. Hush also cuts releasing voices.
- Replaced SPACE label/cycling button with directly selectable REVERB / ECHO / DELAY and shared amount. RHYTHM groups Stutter/Random/tempo, Drift sits below. Responsive layout tightened to retain canvas space. Native select ignores instrument number-key shortcuts.
- Twenty-one tests passed including smooth bounded breathing, long-running seven-path Drift at speed extremes, drag resume continuity, and profile pitch/scale bounds; existing audio/geometry tests retained. Type check/production build passed. Browser checked live movement of all seven with one voice, Robot/Dream/Choir changes, all effect selections, 320 BPM Stutter/Random, actual drag during Drift, mobile/desktop layout and no console errors. Versioned instrument/changed modules as breath-8.

---

## 2026-12-17 — Codex — Seven geometric VOX voices

- User chose all seven Figma shapes, two additional playable voices, individual voice colors, and expansion/movement/contraction. Figma reference: https://www.figma.com/design/1aY18R1PWzRmFxKUTnakXt/Untitled?node-id=1-20 . Inspected parent screenshot and full context/screenshots for all seven children.
- Replaced face/body/ring artwork and obsolete CSS with mathematical 3D wireframes based on the reference families: nested cube, dodecahedron, cube/octahedron, merkaba, icosidodecahedron, toroidal lattice and stellated form. Reconstructed animated geometry, not pixel-exact static SVG exports. Existing five colors retained; Tide/Halo add turquoise/rose.
- Shapes expand/contract from their own sample-clock vocal gates, with local drift, tilting and nested-shell movement. Visual movement does not alter the pitch/vowel coordinates. Reduced-motion keeps geometry static. One existing RAF, 30 fps rendering, capped DPR, depth-batched strokes, no dependency or model download.
- Production verification caught a cached previous iframe and stale route chunk. Versioned the instrument URL and changed audio/geometry imports; VOX shell/static paths explicitly revalidate to avoid mixing five-voice and seven-voice releases.
- Seven audio channels now work with shared Stutter, Random, Space, Hush, keyboard 1–7 and Scramble. Wider screens use four/three spacing; mobile uses three/two/two. Related voice-count copy updated.
- Sixteen tests passed, including valid connected 3D meshes, seven-channel gates, new-voice envelope equality and Random assignment preserving the shared pattern. Type check/production build passed. Browser checked all seven voices, new keyboard keys, arrow control, different per-voice pulses in Random mode, Scramble, desktop/mobile spacing and no console errors.

---

## 2026-12-17 — Codex — Compact Space effects

- Space keeps its existing amount slider and adds one small button cycling REVERB → ECHO → DELAY. No new panel or timing/feedback controls.
- Reverb preserves the existing room impulse. Echo uses centered quarter-note repeats; Delay uses dotted-eighth stereo ping-pong. Both follow the shared 20–320 BPM tempo even with Stutter bypassed. Amount controls wet level and repeat decay; zero is dry.
- Native Web Audio only, no new dependency. Feedback is filtered and bounded below 0.7; mode/parameter changes fade over 50 ms.
- Thirteen audio tests passed, plus type check and production build. Browser checked mode cycling, 0/100% amount, 20/320 BPM, active audio, Random interaction, desktop/mobile layout and no console errors.

---

## 2026-12-17 — Codex — Audio-clock blob pulses and compact Random toggle

- User requested blob pulses matching stutter, and an unobtrusive randomness switch. Chose continuous sequencer-like staggering and a small RANDOM toggle next to Stutter.
- Added per-voice gates sharing one musical clock. RANDOM distributes the original pattern's hits among manually active voices using shuffled rotations; one voice gets the full rhythm, and RANDOM OFF returns all voices to the same pattern. No automatic voice activation.
- Blob scale, ring, glow and mouth sample their own gate envelope using estimated audible output time, including tempo/mode crossfades. Free-running singing animations are suppressed in synced mode; reduced-motion disables pulse transforms/rings. No extra render loop or animation dependency.
- Compact RANDOM ON/OFF control added within the existing Stutter panel. Responsive panel layout checked on desktop/mobile. Random-mode gain normalization keeps single-voice hits from becoming unnecessarily quiet.
- Ten tests passed, covering pattern timing, smooth bounded envelopes, unchanged rhythm under random assignment, one hit at a time, active voice handling, seeds and visual/audio phase through tempo changes. Type check/Cloudflare build passed; local browser checked all voices, both modes, tempo changes, actual pulse style differences and no console errors.

---

## 2026-12-17 — Codex — VOX beat-synced stutter modulation

- User requested a modulating on-beat stutter across all VOX voices, slow-to-crazy-fast range, and an ON/OFF switch.
- Added shared browser-native control-buffer gating before the dry/reverb split. All five voices share one sample-clocked four-bar pattern with varying gate lengths, accents and short 32nd-note fills; no JavaScript timer drives playback.
- Added Stutter ON/OFF switch and continuous 20–320 BPM slider. Smooth audio-path bypass crossfade; tempo changes retain musical phase and crossfade control signals. Reverb tails remain natural. Default 120 BPM, modulation ON.
- Standalone module stutter.js, no dependencies or external APIs. Six Node tests cover slow/fast extremes, four-bar duration, bounded gain, smooth edges, variation and tempo validation. Type check and Cloudflare build passed.
- Local browser: all five voices active, 20/320 BPM, bypass ON/OFF, Hush and console checks passed; desktop/mobile/landscape control layout visually inspected. No listening-quality guarantee; user can audition at localhost /vox.

---

## 2026-12-17 — Codex — VOX homepage typography consistency

- User requested homepage VOX typography match the product screenshot.
- Added a scoped shared title style matching the standalone h1 font stack, weight 800, tracking -0.075em and line-height 0.86. Applied to the VOX hero, catalog titles and About product listing; other product typography preserved.
- Type check and production build passed. Visual hero review and computed styles in Grid/Stacked/List confirmed the match. No new font dependency or font download.

---

## 2026-12-17 — Codex — Independent VOX motion and random fusion

- User requested separate movement, random connections and higher hover speed, selecting brief fusion into one silhouette.
- Removed rigid group spin for VOX; five forms have distinct positions, phase-offset drift and alternating individual rotation. Random neighboring pairs converge over two seconds, share identical contours/transforms during a two-second hold, and separate over two seconds in a 12-second cycle. The duplicate silhouette is hidden during the fused hold; other three forms stay independent.
- Independent spin is 0.008 idle / 0.068 hover radians per frame, compared with Deck's 0.042 hover spin. Existing hover smoothing, anaglyph materials and GPU buffer reuse retained.
- Type check/build passed; rendered separated and fused states plus hover inspected, with no console errors. No instrument/audio changes.

---

## 2026-12-17 — Codex — VOX size and motion consistency

- User identified undersized forms and weak hover. Chose FM/Synth's faster visibly reactive behavior and roughly the original SVG footprint.
- Corrected the previous VOX exception using slow Orb/Deck rotation. VOX now uses the same 0.002 idle / 0.006 hover group spin and 0.006 idle / 0.024 hover morph increment as FM/Synth, with identical smoothstep interpolation and hover smoothing.
- Three precomputed organic contour targets per ring now morph through existing GPU buffers. No per-frame geometry/material allocation. Added stronger depth deformation on hover.
- Hero forms enlarged 50%, centers tightened 20% to retain framing during rotation. Mobile has a scoped smaller/raised composition to keep geometry within the frame and clear of the headline. Static artwork and other products unchanged.
- Local type check/build, visual idle/hover and desktop/mobile inspection completed. No console errors observed.

---

## 2026-12-17 — Codex — Direct product routing correction

- Production verification found /deck, /synth and /happy-human canonicalizing to the homepage with 308 responses. Explicit /index.html rewrites and the deck Function triggered Pages' clean-URL redirect.
- Target the root directory entry / for explicit hub-shell rewrites and the deck Function. Product URLs remain in the browser so React selects the product. No instrument source or unrelated client routing changed.

---

## 2026-12-17 — Codex — VOX coded anaglyph correction

- Production release `614e347` succeeded in Cloudflare. Live VOX audio/output, homepage artwork toggle and product order verified. Existing product routes smoke-tested; no console errors observed.
- User requested the same coded interaction and red/white/cyan 3D-glasses treatment as existing previews, and chose “Match the other sculptures’ motion as closely as possible.”
- Replaced SVG-image rendering in all catalog views and the featured hero with the existing ProductLineSculpture WebGL system. Five organic 3D contours reuse its exact OFFSETS colors/materials, camera, shared rotation and hover acceleration. Static approved WebP and saved media preference retained. No convergence loop.
- VOX reduced-motion path renders a stationary frame, with resize updates. Existing offscreen/page-visibility rendering and GPU cleanup retained. Added parent ResizeObserver for correct hero/catalog sizing.
- Type check and Cloudflare build passed; local visual review, hover, canvas presence in all three views and console checks passed. No external animation dependency introduced.

---

## 2026-12-17 — Codex — Approved VOX release and dependency maintenance

- User explicitly approved deployment and requested security, development and speed review.
- Updated Vite 8.4.4, React 19.3.1, plugin-react 6.3.1, Vitest 5.1.2 and compatible dependency releases. Pinned pnpm 10.34.10; removed redundant local pnpm, unused Axios, add, unused template Home/Streamdown, incompatible JSX instrumentation. Preserved the router patch and application architecture.
- Dependency audit: 190 reported vulnerabilities across 779 dependency entries before; zero known advisories across 422 after. Patched typography parser through a targeted override. This is a dependency/source review, not a penetration test.
- Type check now passes: contact form type, optional chat href handling, retired archive excluded from active app compilation. Retired source retained.
- Converter page chunk reduced from 1,383.90 KB to 31.32 KB by loading the 1,352 KB HEIC decoder only for HEIC input. Main app chunk 196.18 KB to 165.18 KB (build output, uncompressed, not a CWV measurement).
- VOX waveform throttled to 30fps active / 4fps idle and skips hidden tabs. Capture permissions disabled on VOX static route; dev server defaults loopback. Staging CI uses Node 24 and frozen lockfile.
- Locked install, type check and Cloudflare production build passed. All 14 product routes smoke-tested locally without console errors; VOX audio retested. Existing visual design retained. HEIC decoder still produces a large lazy chunk warning.
- Publishing through existing main/GitHub/Cloudflare integration; production verification follows the push.

---

## 2026-12-17 — Codex — HELLA.VOX local creative review

- Fresh isolated checkout from GitHub main `9bee9a2cf30631b28a7dc5e8810366b8086d40e9`; remote main matched the supplied patch base. Older checkouts preserved unchanged.
- Inspected Desktop HELLA-VOX.zip and vox.patch. `git apply --check` passed before applying; launcher was not executed.
- Added /vox, homepage featured placement, HELLA•4 first in the grid, all catalog views, navigation, random discovery, product surfaces, sitemap and llms.txt.
- Approved WebP and animated SVG preserved. Added animation-free SVG derivative and live reduced-motion selection; VOX hero now uses the existing cover scaling after creative review identified side gaps with contain. Saved media preference retained. Removed experiment references from instrument About/Credits.
- Locked dependencies installed using pnpm 10.4.1. Production Cloudflare Vite build passed; existing convert chunk warning remains. No package or hosting configuration changes.
- Local preview: http://127.0.0.1:4174/ and /vox, running via Vite production preview. Both opened in Safari. Safari simultaneous audio and fullscreen enter/exit verified. Catalog modes/toggle/order and animated hero verified in Safari.
- Isolated browser: five simultaneous voices, waveform, drag pitch/vowel, keyboard 1/2, Scramble, Hush, About; no console warnings/errors. Portrait 390x844, landscape 844x390 and tablet 1024x768 visually reviewed. Real-device multitouch remains unverified; no listening-quality claim.
- Full type check fails in archived products, ContactModal and hellaChatKnowledge; no HELLA.VOX diagnostics. See sibling baseline-typecheck.txt for unchanged-main check.
- Historical checkpoint: local creative review; deployment was subsequently authorized in the entry above.

---

## 2026-12-04 14:40 — Claude — Diagrid pricing review published

**Did:**
- Added the Diagrid client review as static files under `client/public/diagrid/pricing/` (presentation, Option A, Option B), with directory rewrites in `_redirects` placed before the SPA fallback and a scoped `/diagrid/pricing/*` block in `_headers` (noindex, CSP, SAMEORIGIN framing, long-cache fonts).
- Source of truth is the separate `dicanomi/diagrid` repo; this folder is a published copy.

**Current state:**
- Live and verified: `https://hella.rich/diagrid/pricing/`, `/option-a/`, `/option-b/` return 200 with the Diagrid titles, headers and working previews. Not linked from the hub, not in the sitemap.

**Watch out for:**
- Unknown `/diagrid/pricing/*` paths fall through to the hub SPA (a self-referencing splat rewrite is ignored by Pages).
- Cloudflare Web Analytics injects a beacon that the Diagrid CSP blocks on purpose.
- Bump the `?v=` query on asset links when republishing.

---

## 2026-08-24 09:40 — Codex — Local QA asset repair checkpoint ready for release

**Did:**
- Repaired active app media locally: The Eye now uses local `eye-movement` frames, Dead Air uses local `dead-air/knob.png`, and HELLA.SYNTH static bundle references its existing media under `/hella-synth-app/`.
- Retired Low Battery, Human.exe, and The_Machine.exe from active routes/nav/homepage/metadata surfaces and archived their source under `client/src/archive/2026-08-24-retired-apps/`.
- Verified local Vite build passes and local QA found Synth images/audio, Dead Air knob, The Eye frames, homepage, global nav, and retired routes behaving correctly.
- Left unrelated untracked HELLA.FM media folders and `ProductLineSculpture 2.tsx` out of scope.

**Current state:**
- Local preview is `http://127.0.0.1:3003/`.
- Ready for a scoped timestamped commit and GitHub/Cloudflare publication after explicit approval.

**Watch out for:**
- Stage explicit paths only; do not include unrelated `client/public/hella.fm/media/*` folders or the untracked `client/src/components/ProductLineSculpture 2.tsx`.
- Some pre-existing static wrapper metadata edits may remain unstaged unless intentionally included in a separate SEO/social release.

---

## 2026-08-24 08:49 — Codex — Retired Low Battery, Human.exe, The_Machine.exe locally

**Did:**
- Removed `/low-battery`, `/human-exe`, and `/machine-exe` from the active React route graph, homepage product views, global nav, credits product list, chat product links/copy, sitemap, llms.txt, and static Happy Human/Radio product menus.
- Archived the retired app source under `client/src/archive/2026-08-24-retired-apps/`.
- Left unrelated pre-existing dirty generated/static files and HELLA.FM media folders alone.
- Ran direct bundled-Node Vite build successfully and verified local dev server routes respond on `http://127.0.0.1:3002/`.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.
- QA homepage at `http://127.0.0.1:3002/`; retired paths should fall through to the app not-found view.

**Watch out for:**
- Vite/SPA history fallback returns HTTP 200 for retired paths locally; verify visually that `/low-battery`, `/human-exe`, and `/machine-exe` show the not-found experience rather than app content.

---

## 2026-08-22 19:08 — Codex — HELLA EFFECTS responsive release

**Did:**
- Fixed `/tools/effects` populated-state fluid scaling so the post-upload workflow uses the same viewport shell height as the default screen.
- Made the preview frame absorb available browser height, tightened populated captions/nav/action spacing, and kept short desktop heights from overlapping.
- Hid the intro on small populated screens and made the dice button stack full-width with the other controls.
- Verified uploaded-image layout at 390x844, 430x932, 768x1024, 1476x1720, 1746x1408, 1952x1272, 2048x1157, and 1920x700.

**Current state:**
- Published live from `main` in commit `f7248a5`; production route `https://hella.rich/tools/effects` was cache-busted and rendered-verified after upload.

**Watch out for:**
- Existing unrelated generated/static product HTML files, HELLA.FM media folders, and `ProductLineSculpture 2.tsx` remain out of scope and uncommitted.

---

## 2026-08-22 17:45 — Codex — HELLA EFFECTS homepage release

**Did:**
- Added HELLA EFFECTS to the public product suite, homepage views, global nav, and `/tools/effects` route.
- Added the approved HELLA EFFECTS homepage artwork and TC Acrylic Hand logo font.
- Matched the HELLA EFFECTS default sculpture to the existing 3-layer red/blue/white Next.js line-art family.
- Prepared the build for GitHub push and Cloudflare Pages auto-deploy.

**Current state:**
- Ready to publish from `main` after Cloudflare build verification.

**Watch out for:**
- Existing unrelated generated/static product HTML files, HELLA.FM media folders, and `ProductLineSculpture 2.tsx` remain out of scope and uncommitted.

---

## 2026-08-22 12:20 — Codex — HELLA EFFECTS random dice button

**Did:**
- Added a six-dot die icon-only button next to the preview-state Add images button.
- The die chooses a random preset different from the current selected effect and reuses existing effect-change logic, so completed outputs reset correctly.
- Added accessible `aria-label` and `title` text while keeping the visible control icon-only.
- Locked the dice button dimensions so it does not disturb the action row layout.
- Ran Vite production build directly through bundled Node successfully and verified `http://127.0.0.1:4182/tools/effects` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.

---

## 2026-08-22 12:14 — Codex — HELLA EFFECTS pruning and keeper variations

**Did:**
- Removed Solarized, Punk Flyer, and Pop Halftone from the effect type, preset dropdown, renderer switch, and dead processor code.
- Added eight variations based on stronger existing families: Flash Bloom, Glass Slice, Scanner Bed, Noir Crush, Heat Map Ghost, Poster Peel, Copier Drag, and Midnight Duotone.
- Verified there are no remaining code references to `solarized`, `punk-flyer`, or `pop-halftone`.
- Ran Vite production build directly through bundled Node successfully and verified `http://127.0.0.1:4182/tools/effects` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.
- Total preset count is now 36.

**Watch out for:**
- Existing unrelated dirty generated/static product HTML files, HELLA.FM media folders, and `ProductLineSculpture 2.tsx` remain out of scope and uncommitted.

---

## 2026-08-22 12:08 — Codex — HELLA EFFECTS preset card height lock

**Did:**
- Locked the Effect Settings style trigger to a fixed responsive height instead of min-height.
- Clamped the selected preset description to exactly two visible lines with overflow hidden, preventing the settings UI from shifting when captions vary.
- Ran Vite production build directly through bundled Node successfully and verified `http://127.0.0.1:4182/tools/effects` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.

---

## 2026-08-22 12:04 — Codex — HELLA EFFECTS structural preset batch

**Did:**
- Added nine weird/fun structural presets: Poster Tear, Photocopy Smear, Soft Bloom, Ribbed Glass 2, Bad Scanner, Punk Flyer, Noir Grain, Solarized, and Heat Map.
- Wired all new presets into the dropdown, under-preview arrows, live preview, Apply effect, output naming, and ZIP export.
- Kept processing browser-only with Canvas APIs and no upload/API path.
- Ran Vite production build directly through bundled Node successfully and verified `http://127.0.0.1:4182/tools/effects` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.
- Total preset count is now 31.

**Watch out for:**
- Poster Tear/Ribbed Glass/Bad Scanner are displacement/composite effects and can vary by image aspect ratio. They are intentionally rough/fun, not precise retouching.
- Existing unrelated dirty generated/static product HTML files, HELLA.FM media folders, and `ProductLineSculpture 2.tsx` remain out of scope and uncommitted.

---

## 2026-08-22 11:58 — Codex — HELLA EFFECTS muted duotone set

**Did:**
- Removed the Etching preset completely after review.
- Added nine color presets: Muted Orange, Muted Green, Muted Yellow, Muted Red, Muted Pink, Ember Duotone, Moss Duotone, Rose Duotone, and Sulfur Duotone.
- Added shared Canvas helpers for muted tint washes and three-stop duotone mapping so future color presets can be added faster.
- Ran Vite production build directly through bundled Node successfully and verified `http://127.0.0.1:4182/tools/effects` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.
- Total preset count is now 22.

**Watch out for:**
- Existing unrelated dirty generated/static product HTML files, HELLA.FM media folders, and `ProductLineSculpture 2.tsx` remain out of scope and uncommitted.

---

## 2026-08-22 11:54 — Codex — HELLA EFFECTS Etching rescue

**Did:**
- Reworked the Etching preset instead of removing it.
- Changed it from sepia muddy texture to stark black/white output with Sobel contour edges, curved hatch shading, cross-hatching in darker regions, and clean white paper.
- Updated the Etching caption to match the cleaner engraved-line direction.
- Ran Vite production build directly through bundled Node successfully and verified `http://127.0.0.1:4182/tools/effects` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.

**Watch out for:**
- Etching is still photo-derived line art, not object-aware illustration. It should read much closer to the reference, but it will not invent botanical-style petal contours from arbitrary photos.

---

## 2026-08-22 11:48 — Codex — HELLA EFFECTS preset expansion

**Did:**
- Added eight new browser-only Canvas presets: Polaroid Fade, VHS Drip, Blue Duotone, Linear Halftone, Xerox Ghost, Newsprint, Etching, and 3D Glasses.
- Wired the new presets into the dropdown, under-preview next/previous controls, live preview, Apply effect, single-file output naming, and ZIP export naming.
- Kept the app API-free and upload-free; all processing still happens locally in the browser.
- Ran Vite production build directly through bundled Node successfully and verified `http://127.0.0.1:4182/tools/effects` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.
- Total preset count is now 14.

**Watch out for:**
- New effects are still Canvas 2D and deterministic per file. Heavy batches can take time on weaker devices, especially dot/line/etching effects.
- Existing unrelated dirty generated/static product HTML files, HELLA.FM media folders, and `ProductLineSculpture 2.tsx` remain out of scope and uncommitted.

---

## 2026-08-22 11:25 — Codex — HELLA EFFECTS dropdown preset UI

**Did:**
- Replaced the settings-panel preset button list with a compact styled dropdown so the UI can scale toward 50 presets without eating vertical space.
- Added keyboard logic for the preset picker: Arrow Up/Down moves through presets, Enter/Space selects, Home/End jump, Escape closes, and outside click closes.
- Kept the in-context previous/next arrows below the image preview for fast browsing.
- Tightened the left intro/stats layout by removing the auto spacer below the logo/copy so the grid stays cleaner and more stable.
- Ran Vite production build directly through bundled Node successfully and verified `http://127.0.0.1:4182/tools/effects` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.
- This pass is UI/preset selector logic only; no new effects were added.

**Watch out for:**
- Existing unrelated dirty generated/static product HTML files, HELLA.FM media folders, and `ProductLineSculpture 2.tsx` remain out of scope and uncommitted.

---

## 2026-08-22 10:56 — Codex — HELLA EFFECTS presets and upload limits

**Did:**
- Expanded `/tools/effects` from one preset to six browser-only canvas presets: Bad Print, Flash Trash, Mall Portrait, Acid Glitch, Pop Halftone, and Haunted Glass.
- Added in-context previous/next effect arrows below the preview plus a simple preset list in the settings panel.
- Current selected effect now drives live preview, Apply effect, per-file downloads, and ZIP filename.
- Reduced batch limit from 100 to 25 images and added a 20 MB per-image cap; large images still process at a 2200px longest-edge internal limit.
- Changing effect or output format resets completed outputs to avoid downloading stale results.
- Ran Vite production build directly through bundled Node successfully and verified local preview route `http://127.0.0.1:4182/tools/effects` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.
- Homepage/card promotion is still intentionally left out until the tool interaction and styles are approved.

**Watch out for:**
- The new effects are CPU Canvas 2D, not WebGL yet. They remain free/static/deployable, but very large batches can still be slow on weaker phones.
- Existing dirty generated/static product HTML files, HELLA.FM media folders, and `ProductLineSculpture 2.tsx` remain out of scope and uncommitted.

---

## 2026-08-22 10:41 — Codex — HELLA EFFECTS local MVP route

**Did:**
- Added a local `/tools/effects` browser-only tool route as a HELLA CONVERT-style sibling.
- Built the first effect preset, `Bad Print`: rough photocopy contrast, halftone grit, scan-line drag, paper fade, and tiny registration damage.
- Supports up to 100 queued images, drag/drop, file select, folder select, paste, live first-image preview, PNG/JPG/WebP output, per-file download, and ZIP download.
- Registered the lazy route in `client/src/App.tsx` and added `HELLA EFFECTS` to the global product switcher.
- Ran Vite production build directly through bundled Node successfully after pnpm's newer install guard blocked the normal `pnpm exec` flow.
- Verified local preview route `http://127.0.0.1:4182/tools/effects` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.
- Homepage/card promotion was intentionally left out for this first test pass.

**Watch out for:**
- Pnpm 11 created temporary lock/workspace side effects during verification; those were removed/restored. Prefer direct bundled-Node Vite build if pnpm install approval blocks again.
- Existing dirty generated/static product HTML files, HELLA.FM media folders, and `ProductLineSculpture 2.tsx` remain out of scope and uncommitted.

---

## 2026-08-22 09:36 — Codex — HELLA CONVERT published live

**Did:**
- Published HELLA CONVERT to GitHub `main` in commit `bb1e5b6`.
- Added `/tools/convert`, homepage card/list/gallery entries, global nav entry, Abismo font asset, card image asset, browser-only conversion flow, ZIP export, and optimized completion burst.
- Ran `pnpm exec vite build --config vite.config.cloudflare.ts` successfully before commit.
- Verified GitHub `origin/main` points to `bb1e5b6b5d701cc1cf927680901f3cd0a09a2e2e`.
- Verified Cloudflare production route `https://hella.rich/tools/convert?deploy=bb1e5b6-final` returns HTTP 200.
- Verified live bundle `/assets/index-Uq04mJ8w.js` contains `HELLA CONVERT`, `/tools/convert`, and the lazy `ToolsConvertPage` import.
- Verified live assets `https://hella.rich/card-hella-convert-v1.png` and `https://hella.rich/fonts/AbismoSangriento-Regular.otf` return HTTP 200 with correct content types.

**Watch out for:**
- The converter bundle is large because browser-side HEIC/HEIF decoding and ZIP generation ship with the lazy `/tools/convert` route.
- Existing unrelated dirty generated/static product HTML files, HELLA.FM media folders, and `ProductLineSculpture 2.tsx` remain out of scope and uncommitted.

## 2026-08-22 07:30 — Codex — HELLA CONVERT upload-zone stretch behavior

**Did:**
- Adjusted `/tools/convert` desktop layout so the left upload/drop container grows vertically when the right batch panel grows with queued images.
- Changed the converter grid to stretch same-row columns, kept the left column as a vertical flex stack, and made only the drop zone absorb the extra height.
- Preserved mobile wrapping behavior and converter functionality.
- Ran `pnpm exec vite build --config vite.config.cloudflare.ts` successfully.
- Verified local preview route `http://127.0.0.1:4180/tools/convert` returns HTTP 200.

**Watch out for:**
- `pnpm exec tsc --noEmit --incremental false` still stops on the pre-existing unrelated `client/src/pages/machine-exe/TheMachine.tsx` SVG `textTransform` type error.
- Existing dirty generated/static product HTML files and untracked HELLA.FM media folders remain out of scope.

## 2026-08-21 23:17 — Codex — HELLA CONVERT reference layout refinement

**Did:**
- Refined `/tools/convert` to follow the supplied `hella-convert.png` layout: left identity/status/drop column, right settings/batch column, desktop bottom alignment, and mobile wrapping.
- Copied `AbismoSangriento-Regular.otf` into `client/public/fonts/AbismoSangriento-Regular.otf` and applied it as a live text webfont for the `HELLA CONVERT` title.
- Reworked the converter page sizing around fluid `clamp()` values for page padding, title, body copy, panels, controls, stats, drop zone, and queue elements.
- Preserved the global hella.rich nav and converter functionality.
- Ran `pnpm exec vite build --config vite.config.cloudflare.ts` successfully and verified `dist/public/fonts/AbismoSangriento-Regular.otf` exists.
- Verified local preview route `http://127.0.0.1:4180/tools/convert` returns HTTP 200 after rebuild.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.
- Visual review is open in the Codex browser panel.

**Watch out for:**
- `pnpm exec tsc --noEmit --incremental false` still stops on the pre-existing unrelated `client/src/pages/machine-exe/TheMachine.tsx` SVG `textTransform` type error.
- Existing dirty generated/static product HTML files and untracked HELLA.FM media folders remain out of scope.

## 2026-08-21 22:57 — Codex — HELLA CONVERT local tool route

**Did:**
- Added a browser-only image converter page at `/tools/convert`.
- Supports up to 100 queued images, drag/drop, file select, folder select, paste, PNG/JPG/WebP/AVIF output, quality control, max-dimension resize, per-file download, and ZIP download.
- Added `heic2any` for HEIC/HEIF browser decoding and `jszip` for client-side ZIP export.
- Registered the lazy route in `client/src/App.tsx` and added `HELLA CONVERT` to the global product switcher.
- Ran `pnpm exec vite build --config vite.config.cloudflare.ts` successfully with the repo-local pnpm and bundled Node runtime.
- Verified local preview route `http://127.0.0.1:4180/tools/convert` returns HTTP 200.

**Current state:**
- Local only. Not pushed and not published to Cloudflare.
- Converter work is source-scoped to `client/src/pages/ToolsConvertPage.tsx`, `client/src/App.tsx`, `client/src/components/HellaRichNav.tsx`, `package.json`, and `pnpm-lock.yaml`.

**Watch out for:**
- `pnpm exec tsc --noEmit --incremental false` still stops on the pre-existing unrelated `client/src/pages/machine-exe/TheMachine.tsx` SVG `textTransform` type error.
- Existing dirty generated/static product HTML files and untracked HELLA.FM media folders predated this converter work and remain out of scope.
- The converter chunk is large because HEIC/HEIF decoding ships in the lazy `/tools/convert` bundle; it does not load on the homepage.

## 2026-08-20 11:23 — Codex — Homepage line-card mode published live

**Did:**
- Published homepage 3D line-card media mode to GitHub `main` in commit `90ddabd`.
- Included per-product line sculptures, the default line/image pill toggle, brand-orange selected view buttons, Space Drone dot-travel treatment, HELLA•4 independent reel circles, and ORB nested concentric circles.
- Preserved the previous static card images behind the pill switch.
- Verified Cloudflare production switched to live bundle `/assets/index-DRzXctfY.js`.
- Verified `https://hella.rich/?v=90ddabd-final` returns 200 and the live bundle contains the new card-mode strings/colors.
- Verified `https://hella.rich/hella.fm/?v=90ddabd-final` still serves the HELLA.FM static app and its JS asset returns 200.

**Current state:**
- Production `hella.rich` is updated.
- Local `main` has the app publish commit plus this handoff note pending as documentation-only continuity.

**Watch out for:**
- Existing unrelated TypeScript check issue remains in `client/src/pages/machine-exe/TheMachine.tsx` at the SVG `textTransform` prop.
- Untracked local HELLA.FM media folders remain intentionally out of scope and uncommitted.

---

## 2026-08-20 10:51 — Codex — Homepage 3D line-card mode local branch

**Did:**
- Created local branch `agent/homepage-line-card-mode-20260820` from the current checkout for a reversible homepage visual pass.
- Added a Three.js-powered card media mode that draws red/cyan/white offset line sculptures per product story while preserving the existing static image mode.
- Made the line-card mode the default locally and added a minimal pill/dot switch next to the GRID / STACKED / LIST controls.
- Kept the change scoped to homepage card media surfaces and left existing product routes and HELLA.FM media folders untouched.
- Ran `pnpm exec vite build --config vite.config.cloudflare.ts` successfully and started local preview at `http://127.0.0.1:5176/`.
- Pre-publish sanity check passed for the production Cloudflare/Vite build, local homepage, HELLA.FM static entry/assets, and production-like preview at `http://127.0.0.1:4176/`.
- Optimized the line-card renderer to update existing geometry buffers instead of reallocating geometry every frame.

**Current state:**
- This is local-only and not pushed to GitHub.
- The previous homepage image design remains available by switching the pill back to image mode or by returning to `main`.

**Next steps:**
- [ ] User reviews the local preview.
- [ ] If approved, decide whether to promote this as the homepage default and preserve the previous homepage as a timestamped versioned route/file.
- [ ] Do not push or publish until the user approves the visual direction.

**Watch out for:**
- `pnpm exec tsc --noEmit --incremental false` still reports an unrelated existing `textTransform` SVG prop error in `client/src/pages/machine-exe/TheMachine.tsx`.
- Local Vite preview serves bare `/hella.fm` as the hub shell, but `/hella.fm/` and `/hella.fm/index.html` serve the radio app; Cloudflare has both `_redirects` and `functions/hella.fm.js` for the live bare dotted route.
- Existing untracked `client/public/hella.fm/media/*` folders remain out of scope.

---

## 2026-08-19 22:13 — Codex — HELLA.DECK local integration branch

**Did:**
- Read the Kimi AI Hella Deck handoff ZIP as implementation guidance only; did not commit the ZIP or its standalone repo scaffold.
- Built the standalone Hella Deck app from the unpacked handoff and copied the production bundle into `client/public/hella-deck-app`.
- Added a hub wrapper route at `/deck`, registered HELLA•4 in the router, homepage product surfaces, shared product switcher, and README.
- Replaced the temporary screenshot card with the approved generated jog-wheel/record-light PNG, and moved HELLA•4 into the first homepage slot.
- Applied the thin device-logo text treatment to HELLA•4 across homepage views.
- Ran the local Cloudflare build successfully and verified the integrated `/deck` route renders through the hub preview.
- Created this work on local branch `agent/add-hella-deck` so `main` is not pushed and Cloudflare production is not triggered.
- Kept the existing untracked HELLA.FM media folders out of scope and out of staging.

**Current state:**
- HELLA•4 is a local branch integration awaiting user review and additional hella.rich environment adjustments.
- The recorder remains isolated as a static app so mic capture, IndexedDB takes, and reel physics do not alter other hub products.

**Next steps:**
- [x] Run the Cloudflare build locally and review `/deck`.
- [ ] Review the local branch with the user and make remaining environment adjustments.
- [ ] Do not push to `main` or publish to Cloudflare until the user approves.

**Decisions / rationale:**
- Used the existing HELLA.SYNTH-style static-app wrapper pattern rather than adding a new architecture.
- Used `/deck` as the reliable route; no dotted route is needed for this product.

**Watch out for:**
- Hella Deck microphone recording requires a secure context for real mic capture; local visual review can still load the interface over HTTP.
- Preserve the Kimi handoff's interaction contract if rebuilding the standalone app later.

---

## 2026-08-18 19:20 — Codex — HELLA.FM direct route corrected after HELLA.SYNTH merge

**Did:**
- Fast-forwarded local `main` to include the completed HELLA.SYNTH branch work.
- Corrected HELLA.FM routing so `/hella.fm` redirects to the standalone `/hella.fm/` app instead of rendering the older hub iframe/wrapper.
- Updated the React HELLA.FM page to hand off to the standalone app for client-side navigation too.
- Added a tiny Cloudflare Pages Function for the dotted `/hella.fm` route because Pages treats dotted no-slash paths as file-like before normal static routing.
- Added a public-safe `media/stations.json` based on the approved local `5174` experience: HELLA.RICH station MP3s are split into multiple named stations across the dial, while large third-party-looking music folders remain local-only.
- Rebuilt the static HELLA.FM app from the approved `5174` source so public media loads from `/hella-fm-media/` instead of `/hella.fm/media/`; Cloudflare was serving the app shell for the dotted media path.
- Kept the large untracked HELLA.FM media folders out of staging.

**Current state:**
- Local `main` includes HELLA.SYNTH and the HELLA.FM route fix.
- HELLA.FM live should use the same app behavior as the approved `5174` build, with committed HELLA.RICH station audio plus generated browser-voice channels.
- Public HELLA.FM audio/manifest assets live at `client/public/hella-fm-media`.
- HELLA.FM still needs the Cloudflare/R2-style audio hosting plan before publishing the full local music library.

**Next steps:**
- [ ] Push `main`.
- [ ] Verify `https://hella.rich/hella.fm` and `https://hella.rich/hella.fm/` both show the approved standalone HELLA.FM build after Cloudflare deploys.
- [ ] Spot-check `/synth` after deploy so the HELLA.SYNTH work was not disturbed.

**Decisions / rationale:**
- Direct `/hella.fm` should not use the hub wrapper; the approved local build is the standalone static HELLA.FM app.
- Do not commit commercial-looking `client/public/hella.fm/media/*` folders until the public audio-hosting/rights approach is decided.

**Watch out for:**
- Avoid broad `git add -A`; stage specific HELLA.FM routing files and the approved HELLA.RICH station assets only.

---

## 2026-08-18 17:55 — Codex — HELLA.SYNTH isolated product branch

**Did:**
- Started from latest `origin/main` (`c8e92d8`) after confirming the canonical checkout only had unrelated untracked HELLA.FM media folders.
- Added HELLA.SYNTH as an isolated static app under `client/public/hella-synth-app` with a new `HellaSynthPage.tsx` wrapper route at `/synth`.
- Added the approved modular-synth card image as `client/public/card-hella-synth-v1.webp`.
- Registered HELLA.SYNTH in the app router, shared nav, homepage product surfaces, and README.

**Current state:**
- Work is isolated on `agent/add-hella-synth-isolated`; production `main` is unchanged.
- HELLA.FM, radio, Happy Human, and their asset/media folders were not edited.

**Next steps:**
- [x] Cloudflare build passed with `pnpm exec vite build --config vite.config.cloudflare.ts`.
- [ ] Commit the focused branch, push it, and verify the Cloudflare branch preview.

**Decisions / rationale:**
- Used `/synth` as the reliable public route because Cloudflare treats no-slash `/hella.synth` like a dotted file path and redirects it to `/`; kept slash-required `/hella.synth/` as an alias while serving the embedded static bundle from `client/public/hella-synth-app`.
- Kept the large untracked `client/public/hella.fm/media/*` folders out of scope and out of staging.

**Watch out for:**
- Do not stage `client/public/hella.fm/media/*`; those local folders are intentionally untracked.

**Credentials/access needed (pointers only, never actual secrets):**
- Use authenticated Git/GitHub Desktop for branch push if shell credentials are blocked.

## 2026-08-18 18:45 — Codex — HELLA.FM promoted on homepage and live-ready copy updated

**Did:**
- Made HELLA.FM the first homepage product card and swapped in the generated HELLA.FM tower card art.
- Updated HELLA.FM positioning from user-upload/private-folder language to a curated/preprogrammed local-frequency simulator.
- Kept the large local station MP3 folders out of Git for this pass; the live bundle should use committed starter media plus browser voice/generated stations until the Cloudflare-hosted audio plan is ready.
- Removed the hidden upload input from the HELLA.FM static app markup.

**Current state:**
- `/hella.fm` is the featured first-card product on the hub homepage.
- User-facing upload is not part of this phase.

**Next steps:**
- [ ] Add real station libraries through the agreed Cloudflare/R2-style audio hosting plan before treating HELLA.FM as a full public radio catalog.
- [ ] Verify `https://hella.rich/` and `https://hella.rich/hella.fm` after Cloudflare Pages deploys from `main`.

**Decisions / rationale:**
- Do not commit the 2.5GB local media folders to GitHub/Pages; preserve them locally while keeping the live app light and reversible.

**Watch out for:**
- If a future build uses `media/stations.json` generated from local folders, do not ship that manifest without also shipping or hosting the referenced audio files.

**Credentials/access needed (pointers only, never actual secrets):**
- Use authenticated Git/GitHub Desktop for push if shell credentials are blocked.

---

## 2026-08-18 11:20 — Codex — HELLA.FM local station prototype added

**Did:**
- Added the local HELLA.FM station simulator as a self-contained static app under `client/public/hella.fm`.
- Added a React wrapper route at `/hella.fm` and registered it in the hub router, redirects, global product nav, homepage product surfaces, and README.
- Included the prototype-bundled HELLA.RICH PSA MP3s, Doto LCD font, tuner asset, and the current Science Beats sample media.
- Ran the Cloudflare production build successfully with Codex's bundled Node runtime.

**Current state:**
- `/radio` remains unchanged.
- `/hella.fm` is ready to publish through the normal GitHub `main` to Cloudflare Pages flow after push.
- Browser-only uploaded folders are not repo assets; permanent station media should be copied from real folders or moved to Cloudflare-hosted audio later.

**Next steps:**
- [ ] Push the commit to GitHub `main` when ready.
- [ ] Verify `https://hella.rich/hella.fm` after Cloudflare Pages deploys.

**Decisions / rationale:**
- Kept HELLA.FM separate from the existing canonical `/radio` product so the local-folder station prototype can evolve without disturbing production radio.

**Watch out for:**
- The committed static app uses `/hella.fm/` asset paths; if the route changes, rebuild the prototype with the matching Vite base.

**Credentials/access needed (pointers only, never actual secrets):**
- Use authenticated GitHub Desktop or shell Git credentials to push if Codex shell credentials are unavailable.

---

## 2026-07-24 17:38 — Codex — Shared publishing runbook added

**Did:**
- Replaced the model-specific README workflow with a concise, tool-neutral publishing runbook.
- Linked this handoff log to the canonical runbook.
- Checked the instructions against the current Cloudflare build config, GitHub `main` integration, and live-route verification flow.

**Current state:**
- Documentation only; no application source or production behavior changed.

**Next steps:**
- [x] Commit and push the documentation update to GitHub `main`.

**Decisions / rationale:**
- README owns the reusable workflow; HANDOFF remains a short chronological log.

**Watch out for:**
- Pushing `main` starts Cloudflare Pages automatically, but this documentation is not part of the served application.

**Credentials/access needed (pointers only, never actual secrets):**
- Use an authenticated GitHub client if shell Git credentials are unavailable.

---

## 2026-07-24 10:19 — Codex — Safari radio tray fallback ready for production

**Did:**
- Added Safari-only browser detection to the redesigned Radio app.
- Hid the nonfunctional waveform and EQ visualization in Safari while preserving the centered transport and volume controls.
- Kept the full audio visualization visible in Chrome, Firefox, and other supported browsers.
- Ran the production build and verified both Safari and Chrome layouts with browser-level checks.

**Current state:**
- The Safari fallback is committed to GitHub `main`.
- Cloudflare Pages serves the updated Radio app at `https://hella.rich/radio`.
- Local review URL: `http://127.0.0.1:3000/radio`.

**Next steps:**
- [x] Push the Safari fallback to GitHub `main`.
- [x] Verify Cloudflare Pages serves the updated Radio app.

**Decisions / rationale:**
- Safari retains audio playback and all controls; only the unsupported decorative analyzer display is removed.
- Tablet and mobile continue using the existing simplified tray.

**Watch out for:**
- Safari detection excludes Chromium, Chrome iOS, Edge, Opera, and Firefox iOS user agents.

**Credentials/access needed (pointers only, never actual secrets):**
- Use the authenticated GitHub Desktop push route if shell Git credentials are unavailable.

---

## 2026-07-23 13:02 — Codex — Happy Human wrapper color and overlay top spacing aligned

**Did:**
- Matched the Happy Human navigation wrapper and iframe fallback to the app background color `#0d0d0d`.
- Aligned the alert, human-check, retraining, and complaint overlay top edges with the main embedded screen.
- Ran the production build and verified the live route before and after refresh.

**Current state:**
- The update is live on GitHub `main` in commit `9dd9b13`.
- Cloudflare Pages serves matching wrapper, iframe, and app backgrounds at `https://hella.rich/happy-human/`.
- All four overlay screens compute to the same top edge as the main screen in hub mode.

**Next steps:**
- [x] Push the Happy Human framing update to GitHub `main`.
- [x] Verify colors, overlay positions, and refresh behavior on Cloudflare Pages.

**Decisions / rationale:**
- Hub-embedded overlays remove only the top inset; side and bottom spacing remain unchanged.
- Standalone Happy Human keeps its original symmetric page inset.

**Watch out for:**
- The direct `/happy-human/` route can resolve through the static refresh fallback, so both wrapper implementations must remain visually synchronized.

**Credentials/access needed (pointers only, never actual secrets):**
- Use the authenticated GitHub Desktop push route if shell Git credentials are unavailable.

---

## 2026-07-23 12:23 — Codex — Homepage product views renamed and Grid made default

**Did:**
- Renamed the homepage product display controls to Grid, Stacked, and List.
- Made the former Featured grid the default homepage display.
- Migrated the saved browser preference key so old selections do not override the new default.
- Ran the production build and verified the live homepage in a clean browser session.

**Current state:**
- The update is live on GitHub `main` in commit `1f32adc`.
- Cloudflare Pages is serving Grid as the default at `https://hella.rich/`.
- Local review URL: `http://127.0.0.1:3000/`.

**Next steps:**
- [x] Push the homepage view update to GitHub `main`.
- [x] Verify the new default and labels on Cloudflare Pages.

**Decisions / rationale:**
- Featured maps to Grid, Gallery maps to Stacked, and Archive maps to List.
- The controls are ordered Grid, Stacked, List to match their visual density.

**Watch out for:**
- New view selections persist under `hella_view_v2`; the old `hella_view` value is intentionally ignored.

**Credentials/access needed (pointers only, never actual secrets):**
- Use the authenticated GitHub Desktop push route if shell Git credentials are unavailable.

---

## Template for a new entry (copy this block, fill it in, paste above the rest)

### [YYYY-MM-DD HH:MM] — [Tool/model name] — [one-line summary]

**Did:**
- [what actually got done this session, concretely]

**Current state:**
- [what's true right now — what's live, what's broken, what's half-done]

**Next steps:**
- [ ] [the next concrete thing to do]
- [ ] [ ]

**Decisions / rationale:**
- [any choice made that a future agent would otherwise redo or second-guess]

**Watch out for:**
- [gotchas, flaky things, anything that looks fine but isn't]

**Credentials/access needed (pointers only, never actual secrets):**
- [e.g. "needs CLOUDFLARE_API_TOKEN in env, see 1Password" — not the token]

---

## 2026-07-23 12:08 — Codex — Happy Human timing, audio, and landing effects ready for production

**Did:**
- Accelerated and synchronized the job-card, REPLACED stamp, progress line, and morphing sculpture transitions.
- Ensured the initial job displays the REPLACED stamp before the first transition.
- Added optional corrupted-assistant voice fragments, a visible volume slider when sound is on, and an overriding FEAR alert voice with a smooth transition bed.
- Made the SOUND label uppercase and added the red/cyan anaglyph effect to the landing HAPPY HUMAN logo.
- Ran the Cloudflare production build successfully.

**Current state:**
- Happy Human changes are live on GitHub `main` in commit `174d31d`.
- Cloudflare Pages is serving the updated app at `https://hella.rich/happy-human/`.
- Local review URL: `http://127.0.0.1:3000/happy-human/`.

**Next steps:**
- [x] Push the production commit to GitHub `main`.
- [x] Verify Cloudflare Pages serves the new commit at `https://hella.rich/happy-human/`.

**Decisions / rationale:**
- Alert speech cancels the ambient assistant voice so FEAR ALERT always takes priority.
- The volume control appears only while sound is enabled.
- The landing logo uses the same crimson/cyan channel colors as the morphing sculpture.

**Watch out for:**
- Browser speech voices vary by operating system; volume, rate, and pitch are intentionally normalized in the page.
- Cloudflare Pages deploys automatically from GitHub `main`.

**Credentials/access needed (pointers only, never actual secrets):**
- Use the authenticated GitHub Desktop push route if shell Git credentials are unavailable.

---

## 2026-07-23 10:14 — Codex — Radio uses shared global nav locally, deploy blocked by GitHub/Cloudflare auth

**Did:**
- Confirmed real local repo is `/Users/design/Documents/GitHub/hella-rich-hub`.
- Confirmed GitHub repo is `dicanomi/hella-rich-hub`.
- Confirmed production domain is `https://hella.rich`.
- Confirmed Cloudflare Pages deploys from GitHub `main`.
- Made local commit `04510fb` (`Use shared global nav on radio`).
- Made local commit `c4a0a31` (`Add shared project handoff`).
- Changed Radio to use the shared React `HellaRichNav` instead of its old embedded static dropdown.
- Added `?hub=1` to the Radio iframe source and hid the old embedded Radio nav from the React wrapper, leaving the static bundle unchanged.
- Ran the Cloudflare production build successfully with `vite build --config vite.config.cloudflare.ts`.

**Current state:**
- Local `main` is ahead of `origin/main` by 2 commits: `04510fb` and `c4a0a31`.
- `HANDOFF.md` exists in the repo root and is committed locally.
- Local review URL: `http://127.0.0.1:3000/radio`.
- GitHub/Cloudflare live deploy is not complete.

**Next steps:**
- [ ] Resolve GitHub write access inside Codex or local Git.
- [ ] Push local `main` to `origin/main`; Cloudflare Pages should deploy automatically.
- [ ] Or provide `CLOUDFLARE_API_TOKEN` for direct Wrangler deploy to Cloudflare Pages.

**Decisions / rationale:**
- `client/src/components/HellaRichNav.tsx` is the source of truth for product dropdown links.
- Do not patch per-product dropdowns when the issue is global navigation.
- Do not keep duplicate static product dropdown lists unless a product is intentionally standalone.
- Always provide a local review URL after app changes.

**Watch out for:**
- `git push origin main` failed because this shell has no HTTPS GitHub credential.
- SSH push to `git@github.com:dicanomi/hella-rich-hub.git` failed because no GitHub public key auth is configured.
- GitHub connector permission was raised to full access, but repo write attempts still returned `403 Resource not accessible by integration`; this indicates the GitHub App installation/scope lacks contents write on `dicanomi/hella-rich-hub`.
- Direct Wrangler deploy failed because non-interactive Wrangler requires `CLOUDFLARE_API_TOKEN`.
- `pnpm check` may fail on an unrelated existing TypeScript issue in `client/src/pages/machine-exe/TheMachine.tsx` involving an SVG `textTransform` prop.
- Do not tell the user to open a terminal as the first deployment response. Exhaust authenticated Codex/GitHub/Cloudflare options and clearly name the blocked credential path if all are unavailable.

**Credentials/access needed (pointers only, never actual secrets):**
- GitHub write access for `dicanomi/hella-rich-hub` through Codex connector or local Git credentials.
- Cloudflare direct deploy requires Cloudflare credentials only if bypassing GitHub.

---

## [2026-07-23 — placeholder] — Claude (Cowork) — repo setup, no code changes yet

**Did:**
- Set up AGENTS.md / CLAUDE.md / HANDOFF.md as a shared cross-model
  continuity system, before any repo access existed.

**Current state:**
- No GitHub connector available yet in this account; repo access still
  pending. Cloudflare account is connected and already has two Workers
  deployed: `hella-presence` and `hellaradio`.

**Next steps:**
- [ ] Get repo access sorted (GitHub connector, public repo link, or desktop
      device bridge) so an agent can actually read/write code.
- [ ] Drop these three files into the real repo root once access exists.
- [ ] Fill in the placeholders in AGENTS.md with the actual stack/commands.

**Decisions / rationale:**
- Chose AGENTS.md as the static-instructions file because it's the
  cross-tool standard as of 2026 (Codex, Cursor, Copilot, Gemini CLI,
  Windsurf, Aider, Devin, and 15+ others read it natively). Claude Code
  doesn't read it directly, so CLAUDE.md imports it via `@AGENTS.md` instead
  of duplicating content.
- Kept session handoff (HANDOFF.md) separate from static conventions
  (AGENTS.md) because they change at completely different rates and get
  read for different reasons.

**Watch out for:**
- Never let any tool write real secrets into either file — both get checked
  into git and read by every agent with repo access.

## Local Warm Groove default (2026-12-17)
- User direction: warm analog bass, restrained drums, drifting synths, evolving groove with room to breathe; avoid piercing highs/siren glides. Local only, no deploy/commit.
- Fresh sessions now initialize paused in Warm, D minor, 104 BPM, four active-on-play roles, quiet pink ambience, moderate reverb and light echo/delay, plus sparse 808. Existing recovered sessions remain intact. Warm Groove is available in the existing scene picker; Warm is a new sound alongside Hybrid.
- Warm uses Hybrid's native oscillators and saturation, softer low-pass ceilings, beat-scheduled bass/pluck/pad envelopes, minor-key phrase offsets, gradual 8-bar changes. Tone/Texture/Motion/Space remain in the existing macro row. No new panels.
- Global harmonic guide, Free switch, level attenuation and retuning from prior work are present. Fixed Free ambience double-pitch application and upward/offscreen sound picker.
- Browser fresh-origin check: Warm/D minor/104 BPM, four playing voices, moving output meter, no console errors; sound menu all within viewport. Paused after verification. Subjective listening has NOT been performed. Browser viewport override reset.
- References user supplied: https://www.youtube.com/watch?v=2h-G4ga1ku4 , https://www.youtube.com/watch?v=LYWFL5pGeME , https://www.youtube.com/watch?v=M8ypq_mk11U . Web tool unable to access audio; do not claim to have heard them or computer playback. User describes AIR/Daft Punk/Hawtin/deadmau5, Moog/MatrixBrute, funk and minimal ambient techno as direction.
