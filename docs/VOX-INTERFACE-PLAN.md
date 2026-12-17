# VOX interface: clean surface and theme comparison

Latest direction supersedes the earlier dimensional-button treatment. User likes
the cleaner UI: one 44px control system, no outlines/drop shadows on buttons,
icon-only Play/Pause, circular Record with red active dot, compact sound picker,
and master Volume dial. No purple. Keep geometry and interaction/sound logic.

Bottom rack keeps one expanded module and compact vertical tabs. Removed the
Effects & motion header container and explanatory microcopy; Shuffle is in the
main header. Real controls retain accessible names and native range key handling.

Personal comparison is enabled only with design=1 in the local URL. A single sun/moon
switch in the header changes theme without changing audio/settings. Ordinary
URLs keep the dark UI and do not show design controls. No authenticated privacy
claim; this is a preview-only feature.

Light reference sampled colors: #DBDBDB outer background, #EFEFEF main surface,
#E9E9E9 controls, #4B4B4B dark details. White version has no shadows or panel/button
outlines. Graph/geometry lines and dial position indicators remain functional.
Red is reserved for the active recording indicator. Geometry stroke ink changes
with theme; shape construction and motion are unchanged.

Preview is unpublished. User said the latest cleaner revision is much better;
retain it as base while comparing the white reference.

Layout uses 100% available width with a centered 1920px maximum. The logo is
centered; subtitle and footer UI are removed. Expanded effects fill rack space
beside the collapsed tabs. Mobile rack scroll is internal, without page overflow.

Production update: light is now the default for all visitors. The header icon
toggle is public, without design=1, and saves the choice under vox-theme.
Explicit theme URLs still override the saved preference.
