# First Principles: five-part article series (PRIVATE DRAFTS, not published)

Status: drafts prepared 2026-11-28 from the `first-principles-dl` bundle outlines. Nothing here is on the
site. Nich reviews and approves before any post goes to Ghost. This folder is on the `ghost-rebuild` branch and
is not pushed.

Code repo (private): https://github.com/nnamu-cl/first-principles-dl (scaffold commit 6e5d7ec, 60 files).
Answer key and START_HERE.md kept out of git at `/root/first-principles-dl-private/`.

## The series

| # | Draft file | Working title | Unblocked by |
|---|---|---|---|
| 1 | `01-distribution-transformers.md` | Width-2 networks can't untangle circles | Phase 1 built, `make reproduce-p1` |
| 2 | `02-every-loss-is-a-likelihood.md` | Every loss is a likelihood | Phase 2, `make reproduce-p2` |
| 3 | `03-representable-is-not-learnable.md` | Representable is not learnable | Phase 3, `make reproduce-p3` |
| 4 | `04-double-descent-and-memorization.md` | Double descent and memorization on a laptop | Phase 4, `make reproduce-p4` |
| 5 | `05-grokking-on-a-laptop.md` | Grokking on a laptop (flagship) | Phase 5, `make reproduce-p5` |

## How the drafts are written
- Every number in a draft marked `[MEASURE]` is the bundle author's seed-0 expectation, NOT Nich's result. It
  stays in square brackets until the experiment has been run on his machine and the JSON in `figures/` says so.
  Rule 2 of the series plan: every number traces to `figures/*.json` or a test.
- Every draft leads with one falsifiable thesis, carries a claims-to-evidence table, a reproduce line, and credits
  FCV and UDL by section. Figures are his own (`figures/*.png`), never slide images.
- No em dashes or en dashes anywhere (site rule).
- Ghost front matter block at the top of each draft is for the publish step; `status: draft` until he says go.

## Publish checklist (per article, after his approval)
1. Phase tests green (`make test-pN`), `make reproduce-pN` run, wall-clock and CPU model noted.
2. Replace every `[MEASURE]` with the measured value and its CI; delete any claim the data does not support.
3. Figures exported to `figures/` and uploaded through Ghost (deploy/ghost_admin.py).
4. Create the post as a Ghost DRAFT first (`status: draft`), he reads it on the live preview, then publish.
5. Code repo flipped to public the same day as article 1 (`gh repo edit nnamu-cl/first-principles-dl --visibility public`); README badge then resolves.
6. One LinkedIn post per article, after the site post is live; no cross-posting of the full text (canonical copy stays on namusanga.com).
