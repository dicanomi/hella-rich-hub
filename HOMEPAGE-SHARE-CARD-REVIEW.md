# HELLA.RICH LABS share card, local review

The original og-home.webp is unchanged. Direct raster edits create two 1200x630 local options: og-home-labs.webp (Arial Bold) and og-home-labs-hells-angles.webp (the supplied TAY Hell's Angles font). The Hells Angles version is the current candidate. Only the left copy area is edited: replace the headline with HELLA.RICH LABS and remove the small branding and paragraph. The entire original six-screen area, including its internal labels, is retained. No graphics were regenerated or redrawn. The rejected generated drafts are outside the repository in the sibling media-review directory.

The lossless Hells Angles WebP export is 53,412 bytes; the prior Arial option is 52,588 bytes. Only headline glyphs are rendered from TAYHellsAngles.otf; the font file is not added to the public website. Pixel comparison confirms that x624..1199/y0..629 matches the decoded original exactly, and that the exported image matches the edited raster exactly. Receipt: qa/homepage-share-card-pixel-check.json. The original graphics and all app assets are unchanged.

Homepage Open Graph/Twitter image URLs and structured-image metadata reference the new filename; social titles say HELLA.RICH LABS. The page title, descriptions, app code, hero, static logo, film audio and functionality are unchanged. A new filename distinguishes the card from the old image in caches; existing third-party messages may still retain their cached previews after any future deployment.

Production build and diff checks passed. Local preview only, no push or deployment. Current preview: http://127.0.0.1:4177/og-home-labs-hells-angles.webp . Arial comparison: http://127.0.0.1:4177/og-home-labs.webp . User reference retains the original screens including their internal labels.

Latest type adjustment: HELLA.RICH stays at 78px; LABS is 39px, exactly 50% of its previous font size. Position and original screen artwork are unchanged.

LABS now uses 50% opacity composited over the original background. Its 39px size and position are unchanged; HELLA.RICH remains full opacity.

## Current candidate: user-edited Figma composition

Use Figma frame 103:1127 as the source of truth: https://www.figma.com/design/O0pDsvCtRiF8pXqS5QVQX8/hella.rich?node-id=103-1127 . Its export is 1200x630, with the large script logo, vertical red LABS and four screens. user-edited-figma-card.png is the source export; og-home-labs-figma.webp is the 43,840-byte lossless web asset. Pixel comparison matches the Figma PNG exactly. Homepage social-image URLs and alt text now reference this version. Prior variants remain available as references; their typography notes above are historical. No Figma edits, app changes or deployment were made.

Current local preview: http://127.0.0.1:4177/og-home-labs-figma.webp

## Release approval

User approved the edited Figma card and authorized homepage 1.2.3 publication to GitHub, Desktop and production. See RELEASES.md for final checks and rollback. Earlier typography variants moved from public assets to design-assets/hella-rich-labs/reference-labs-arial.webp and reference-labs-hells-angles.webp; prior preview URLs above are historical. Original production og-home.webp is retained.
