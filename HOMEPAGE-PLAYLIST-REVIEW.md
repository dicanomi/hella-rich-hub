# Local playlist refresh after homepage 1.2.0

Status: user approved local QA and authorized homepage 1.2.1 publication to GitHub, Desktop and production. See RELEASES.md for validation and rollback.

- Remove film-5.mp4 from the active manifest: the clip with two forehead dots identified from the supplied description.
- Replace the active film-11.mp4 entry with film-13.mp4, from salsa.mov. Preserve the original 720x1280 geometry, 30fps and full 12-second duration; H.264 High 4.1/yuv420p/CRF22 slow, faststart. 11,249,909 to 6,273,399 bytes (44.2% smaller). Original AAC packets copied unchanged. Keep the previously approved upper hero framing.
- Add film-12.mp4 from hf_20261220_005845_86345454-1c43-4ee1-b5f5-c53b45b9f518.mp4. Source is 1244x1664, 24fps, 12.04 seconds. Full-duration crop detection found no baked black side bars. User approved portrait 4:5: crop rectangle 1240x1550 at x2/y56, uniformly downscale to 1080x1350 with square pixels. No stretch, grade or baked TV effect. H.264 High 4.1/yuv420p/CRF22 slow, faststart. 28,817,165 to 6,666,690 bytes (76.9% smaller). Original AAC packets copied unchanged.
- Eleven active films remain. Opening film and opener/shuffled-shorts behavior are unchanged. Excluded media stays retained outside playback, in Git history and local backups.

Validation: both new files decoded completely without errors; copied audio packet hashes match sources; moov precedes mdat; both files are below 25 MiB. All previously tracked public files except films.json match homepage-v1.2.0 byte-for-byte. TypeScript, all three queue tests and Cloudflare Vite production build passed with Node 24.24.0. No app/player/CSS/dependency changes.

Originals, excluded film copies, comparison frames and validation receipts are under the sibling hella-rich-preview-reviews/playlist-update directory. User approved local QA covering: new 4:5 crop, desktop face framing, salsa audio/quality, Safari/mobile rotation and existing sound/swipe/chat behavior.

Preview: http://127.0.0.1:4177/?review=playlist-refresh
Phone, same Wi-Fi: http://192.168.1.147:4177/?review=playlist-refresh
