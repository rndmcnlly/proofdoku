# Proofdoku is paused

As of 2026-12-10 the daily puzzle scrapers are retired. The game remains
playable at <https://proofdoku-game.appspot.com/> with frozen snapshots of
the last puzzles each scraper fetched successfully.

## Current state

| Piece | State |
|---|---|
| App Engine `default` service | Version `20210806t051457` (Python 2.7) still serving |
| Cron jobs | None (empty `app-engine/cron.yaml` deployed 2026-12-10) |
| `gs://proofdoku-game.appspot.com/nyt.json` | Frozen at the 2025-03-04 NYT puzzles (easy, medium, hard) |
| `gs://proofdoku-game.appspot.com/usa.json` | Frozen at the 2022-01-13 USA Today puzzle |
| `www/puzzle.js` | Reads both JSON files from Cloud Storage, plus built-in puzzles |
| Cloud Function `clingo` | Node.js 22 (1st gen), hardened 2026-12-10: no shell, allowlisted flags, no `#script`/`#include` |
| `proofdoku-game@appspot.gserviceaccount.com` | No project roles (`roles/editor` removed 2026-12-10); the game does not need any |

## Why

Both scrapers had been failing on every run for a long time:

- **USA Today**: the JSONP feed at `www.usatoday.com/services/games/sudoku/`
  returns HTTP 402. Sudoku moved to `play.usatoday.com` (built by Arkadium,
  loaded client-side, with subscription prompts). Last success: 2022-01-13.
- **NYT**: the old URL returns 404. The puzzle now lives at
  `https://www.nytimes.com/puzzles/sudoku/easy` as plain JSON in
  `window.gameData` (the same shape `puzzle.js` expects), but it is part of
  the paid NYT Games subscription. Last success: 2025-03-04.

The failures were silent: `tasks.py` catches the exception, logs it, and
returns 200, so request logs looked healthy. Error Reporting grouped the
402s and 404s into one error group first seen in 2018, so no new alert
ever fired. A one-off `InternalTransientError` on 2026-12-07 finally
triggered a "New error" email, which led to this diagnosis.

We chose not to repair the scrapers: daily newspaper puzzles became a
paywalled product, and copying them now clearly violates their terms.

## If you revive it

- Prefer generating puzzles (e.g. ASP in clingo) over scraping. Write the
  result to the same `nyt.json` / `usa.json` shape, or update `puzzle.js`.
- Any scheduled job can run outside App Engine (a GitHub Action or a
  Cloudflare Worker cron job) and only needs to write JSON to the bucket.
- If a scrape fails, the handler should return 5xx, not 200.
- The Python 2.7 runtime is legacy; plan a migration before redeploying code.
- `gcloud app deploy app.yaml` alone does not touch cron; only deploying
  `cron.yaml` does.
