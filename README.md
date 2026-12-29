# PPL Pocket
Mobile-first personal training log. No account, backend, build tools or dependencies required. The 34 exercise slots and 99 sets follow the supplied spreadsheet exactly.

## Run locally
Open index.html in a desktop browser for a preview, or run `python -m http.server 8000` in this folder and open http://localhost:8000. Browser storage on file URLs varies, so use a hosted copy for regular logging.

## Install on a phone
Host the entire folder on any static HTTPS host (for example GitHub Pages or Cloudflare Pages). Keep the files together at the same relative paths. Open the resulting HTTPS URL on your phone. Android Chrome: menu > Install app / Add to Home screen. iPhone Safari: Share > Add to Home Screen. The service worker caches the app shell after the first successful hosted load. Remote exercise images may require internet.

## Use
Choose date and workout, enter weight and reps, tap the checkmark, rest, repeat. Use last weights copies weights from the most recent earlier logged date for that exercise, but does not copy reps or mark sets done. The same date and workout identifies one session. Sunday defaults to Push A; choose another if needed. History supports reviewing or deleting sessions. Progress shows this week's sets and exercise history. The graph shows maximum logged weight, not estimated 1RM or a true PR. Assisted pull-up weight is assistance, where less is harder.

## Data
All data is stored in localStorage in the browser on that origin. No cloud sync. Export a JSON backup in Settings before clearing browser data, changing devices or moving hosts; Restore replaces local data after confirmation. CSV exports completed sets for Google Sheets. This version does not import spreadsheet history. Rest notifications may not work while the phone is locked; the timer recalculates from the actual deadline while open. Exercise reference images use URLs from the supplied workbook; variations are labeled, image availability is not guaranteed. Source: https://github.com/yuhonas/free-exercise-db.
