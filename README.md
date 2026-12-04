# FRAME ATLAS 3.0 — R03 home reference-count correction

- Active candidate build: `v14.25-20261204-r03-home-reference-count-fix`
- Service Worker cache: `fa3-v14-25-20261204-r03-home-reference-count-fix`
- Base: Stage24-A/R02 candidate `v14.25-20261204-ram-photo-jeju-map-r02`
- Status: separate review package · not deployed by this task
- Targeted change: home-page location-reference count now derives from the loaded `FRAME_ATLAS_SHOOT_LOCATION_REFERENCES` array (179 rows), with metadata fallback only if the array is unavailable.

## Preserved data

- Catalog places: 637
- Location-reference records: 179
- Actual ShootCase records: 92
- Place IDs, reference IDs, ShootCase IDs, map coordinate ledger, image assets, and personal data structures are unchanged from R02.

## Remaining verification

- The Stage24-A/R02 deployment previously showed 92 cases / 0 location references on the home shortcut, while the archive stated 179. R03 corrects the source expression; the R03 screen still needs a real browser render check after the candidate is opened.
- RAM STUDIO's current thumbnail endpoint and app rendering remain unverified.
- Jeju map first-frame rendering in Edge and iPhone Safari remains unverified.
- No GitHub/Cloudflare deployment, Windows Edge retest, physical iPhone Safari test, or personal-data migration was performed.

See `SUBMISSION_REPORT_20261204.md`, `PUBLICATION-REVIEW.md`, and `VALIDATION_REPORT_20261204_R03.json`.
