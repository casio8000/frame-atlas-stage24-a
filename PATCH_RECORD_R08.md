# R08 patch record — fail-closed backup/restore entry points

- Parent: `v14.25-20261204-r07-admin-links-safeguard`
- Build: `v14.25-20261204-r08-fail-closed-backup-handlers`
- Cache key: `fa3-v14-25-20261204-r08-fail-closed-backup-handlers`

## Code changes

1. The main backup button calls only `window.exportBackup`; if the integrity-checked handler is unavailable, it aborts with a warning.
2. The More-menu backup button no longer falls back to the legacy `exportBackup()` function; it uses the same fail-closed behavior.
3. The photo-save recovery backup button checks for the safe export handler and aborts with a warning when it is unavailable. Its status text reports a download request, not a completed save.
4. The restore file input calls only `window.handleRestore`; if unavailable, it clears the selection and aborts without invoking the legacy restore.
5. The pre-update snapshot notice describes a download request and asks the user to verify it in the browser download list.

## Regression checks

`tests/r08-fail-closed-backup-handlers.test.cjs`: 6/6 PASS.

The full candidate validator also re-ran the R06 recovery/restore tests (14/14), R07 report-link tests (2/2), shipped data integrity, cross-page build/cache identity, JavaScript/CSS syntax, and Service Worker path checks.

## Boundaries

- The legacy function definitions remain in source for history but are no longer invoked by the reviewed UI entry points.
- No personal browser storage, user backup file, Place/Case/Reference ID, map coordinate, or image dataset was modified.
- Windows Edge, physical iPhone Safari, live deployment, actual personal-data restore and remote image rendering remain untested.
