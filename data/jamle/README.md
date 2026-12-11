# Jamle artist data (V1.1)

This branch is staging only. Do not import staging JSON into public Astro pages or use it to select live puzzles.

## Approved selection rules
- A changing artist pool, refreshed on the first day of each month (America/Chicago).
- More than 1,000,000 Spotify monthly listeners for the editorial rock/metal pool; more than 10,000,000 for other genres; or current worldwide top 500 by monthly listeners.
- At least one original studio album; exclude EPs, singles, live releases, compilations, remasters and deluxe editions. Review release groups rather than counting editions. Country is origin, not current residence. Genre/subgenre are Jam Lab editorial classifications.
- Aim for 50/50 rock/metal and other puzzles; do not repeat an artist within 365 days. A candidate can be eligible without being selected. Keep prior daily puzzles and clue snapshots immutable.
- Use stable identities (prefer Spotify artist ID linked to MusicBrainz ID), maintain aliases and resolve collisions; never join ambiguous names automatically.
- Last-album clue exposes the year only. First-letter clue ignores a leading "The".

## Source plan
Spotify's documented artist API does not provide monthly listeners. Use a permitted, sufficiently broad listener-ranking export (global top 500 and >10M, plus rock/metal >1M); verify coverage, identities, date and reuse terms before bulk ingestion. Public ranking pages such as Kworb and Streamclout are research references, not a confirmed licensed bulk feed. MusicBrainz core data can help identify artists and release groups; review its API terms and distinct supplementary-data license before automation or commercial use. Cross-check album counts with artist/label discographies where ambiguous.

A refresh must stage a complete source snapshot and editorially reviewed clues before promotion. A partial source outage must not mark previously eligible artists ineligible. Exact counts and rank must come from the dated source; the UI may round listeners for display. Store source URL and observed date, and retain prior snapshots independently of the active pool. Do not commit credentials, unpublished daily schedules or server-only answer data into this public repository.

## Current deliverables
- `data/jamle/staging/2026-12-11.json`: three individually sourced development records, not the complete pool and not a first-of-month production snapshot.
- `scripts/jamle/validate-snapshot.mjs`: validation, strict eligibility thresholds, duplicate detection, pending/excluded separation and guarded atomic export.
- `scripts/jamle/validate-snapshot.test.mjs`: regression tests.

Run:
```sh
node --test scripts/jamle/validate-snapshot.test.mjs
node scripts/jamle/validate-snapshot.mjs data/jamle/staging/2026-12-11.json
```

For a staging export only:
```sh
node scripts/jamle/validate-snapshot.mjs data/jamle/staging/2026-12-11.json /tmp/jamle-staging.json --staging
```

A production export (without --staging) requires coverage=complete, coverageEvidence, sourcePermission, a first-of-month date, zero pending records and at least 183 eligible artists in each pool. These checks do not independently verify the claims of source coverage or editorial review; the importer/operator must verify them. The conservative pool floor supports the approved cooldown and mix. No scheduled workflow, source downloader, database hosting, public game, or daily scheduler is implemented here yet.
