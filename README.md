# Proofdoku

Sudoku where you must prove each move. Pick an empty cell, select the filled
cells that force its value, and an answer set solver (clingo) checks your
argument and offers hints. Built in 2017 by Nick Warren, Mason Reed, and
Adam M. Smith at UC Santa Cruz.

Play: <https://proofdoku.com/> (also <https://proofdoku-game.appspot.com/>,
and on itch.io at <https://proofdoku.itch.io/play>).
Status: **paused** since 2026-12-10; see [PAUSED.md](PAUSED.md).

## Design intent

> Proofdoku was built to be *evergreen*: "the game should always feel fresh
> and up-to-date, even years after initial deployment with no recent
> developer attention," with "system architecture choices consistent [with]
> leaving the game deployed with near-zero running costs." The game is a
> static page plus daily puzzles in a storage bucket; the solver runs as a
> small cloud function behind two layers of caching (in the browser and in
> memcache) to stay within free-tier limits.
>
> Smith, A. M. (2017). Answer Set Programming in Proofdoku. In *Proceedings
> of the Fourth Workshop on Experimental AI in Games (EXAG 4)*, AIIDE 2017,
> 13(2), 118–124. <https://doi.org/10.1609/aiide.v13i2.12972>

```bibtex
@inproceedings{smith2017proofdoku,
  author    = {Adam M. Smith},
  title     = {Answer Set Programming in Proofdoku},
  booktitle = {Proceedings of the Fourth Workshop on Experimental AI in Games (EXAG 4), AIIDE 2017},
  volume    = {13},
  number    = {2},
  pages     = {118--124},
  year      = {2017},
  doi       = {10.1609/aiide.v13i2.12972}
}
```

## Ten-year retrospective (2017–2026)

| When | What happened |
|---|---|
| 2017-02 | `proofdoku.com` registered (10-year registration, ends 2027-02-23) |
| 2017-03 – 11 | Active development (51 commits), itch.io listing, EXAG paper |
| 2021-08 | Last deploy: App Engine (Python 2.7) and the clingo function (Node.js 14) |
| 2022-01-13 | USA Today daily puzzle feed last succeeded (now HTTP 402, paywalled) |
| 2025-03-04 | NYT daily puzzles last succeeded (page moved, now part of NYT Games) |
| 2026-11 – 12 | Still played: in 30 days of logs, three real play sessions, including one player who found it on itch.io and came back two days later for a second long session |
| 2026-12-10 | Paused; scrapers retired; solver hardened (see below) |

**What held:** the static, nearly serverless design, the parts that needed no
one outside the project. The game ran nine years without attention, within
the free tier, and a stranger could still find it, get hints, have proofs
checked, and return to play again.

**What didn't:** the "fresh daily puzzles" half of evergreen. Both feeds ended
as newspapers paywalled their puzzles, and the failures were silent for years
(the scrape handler swallowed errors and returned 200). Puzzles we generate
ourselves would have stayed fresh.

**What we missed:** the solver function passed request input to a shell and
ran embedded Lua from the program text, so anyone could run code with
project-editor rights from 2017 until 2026-12-10. No sign of abuse was found
in the logs. An unattended deployment still needs its failures and its
attack surface to be visible to someone.

## Layout

- `app-engine/`: static game (`www/`), puzzle scrapers (`tasks.py`, retired), memcache wrapper for the solver (`clingo.py`)
- `cloud-functions/clingo/`: the clingo web service (Linux binary + Node.js wrapper)
- `nwjs/`: desktop build that runs clingo locally
