# Local audio normalization preview

User requested consistent film audio and chose to keep the default master volume at 10%. User approved the local listening QA and authorized homepage 1.2.2 release to GitHub, Desktop and production. See RELEASES.md for validation and rollback.

The rejected logo experiment is removed: original image, placement and click-to-refresh are restored, with no hover motion or comparison panel.

All eleven active film soundtracks were measured and processed with two-pass FFmpeg loudnorm targeting -17 LUFS, using linear mode to retain dynamics. Stereo AAC is encoded at 160 kb/s, 48 kHz. Salsa receives an additional 0.25 dB attenuation for encoded peak headroom. Re-measured final tracks span -17.35 to -17.01 LUFS (0.34 LU spread), with the highest true peak -2.17 dBTP. Previous tracks spanned -25.62 to -15.20 LUFS (10.42 LU spread). No browser compressor or new runtime audio processing was added. Different musical timbres and short-term dynamics can still sound different; listening QA remains necessary.

Only audio is re-encoded. All eleven H.264 video packet hashes match their source films, complete decodes pass, metadata is faststart and every file remains below 25 MiB. New -balanced.mp4 URLs prevent stale cached audio. Original video files are retained byte-for-byte; the original manifest and additional before-processing media copies are in the sibling hella-rich-preview-reviews/audio-normalization/before folder. Measurements and processing receipts are retained beside it. Summary: qa/homepage-audio-normalization.json.

The manifest selects balanced files. The two initial opener references in VideoHero.tsx also select the balanced opener, including the desktop pre-manifest fallback. Playback behavior, shuffle, transitions, scroll fades, mute controls, 10% master default and mobile tap-to-play are unchanged. App code, images, original films, logo and TV-overlay settings are untouched.

Validation: TypeScript, queue tests, production build and diff checks. User review: compare salsa with the other films at 10%; check that the music feels consistently loud, stays clear and scroll fades remain smooth. Publication is authorized by the user after listening QA.

Preview: http://127.0.0.1:4177/?review=balanced-audio
Phone on the same Wi-Fi: http://192.168.1.147:4177/?review=balanced-audio
