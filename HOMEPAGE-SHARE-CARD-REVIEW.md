# HELLA.RICH LABS share card, local review

The original og-home.webp is unchanged. A direct raster edit creates og-home-labs.webp at 1200x630. Only the left copy area is edited: replace the headline with HELLA.RICH LABS and remove the small branding and paragraph. The entire original six-screen area, including its internal labels, is retained. No graphics were regenerated or redrawn. The rejected generated drafts are outside the repository in the sibling media-review directory.

Lossless WebP export is 52,588 bytes. Pixel comparison confirms that x624..1199/y0..629 matches the decoded original exactly, and that the exported image matches the edited raster exactly. Receipt: qa/homepage-share-card-pixel-check.json. The original graphics and all app assets are unchanged.

Homepage Open Graph/Twitter image URLs and structured-image metadata reference the new filename; social titles say HELLA.RICH LABS. The page title, descriptions, app code, hero, static logo, film audio and functionality are unchanged. A new filename distinguishes the card from the old image in caches; existing third-party messages may still retain their cached previews after any future deployment.

Production build and diff checks passed. Local preview only, no push or deployment. Preview: http://127.0.0.1:4177/og-home-labs.webp . Pending design review: whether the original screens' internal micro-labels should also be erased.
