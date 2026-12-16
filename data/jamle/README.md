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

## Bulk import (added December 11, 2026)

`scripts/jamle/import-snapshot.mjs` accepts a normalized, permitted global ranking export and a reviewed metadata catalog. Use stable 22-character Spotify artist IDs to join; never infer identity from names alone.

Feed envelope:
```json
{"snapshotDate":"2027-01-01","sourceUrl":"https://example.com/authorized-export","coverage":"partial","coverageEvidence":null,"sourcePermission":null,"rows":[]}
```
Each row needs spotifyId, name, integer monthlyListeners, integer worldRank, observedDate (YYYY-MM-DD). A complete import needs uninterrupted ranks beginning at 1, at least 500 rows, descending listener counts through a row at or below 1 million, and documented provider permission and completeness. This is a conservative operational proof, not independent verification of the provider's coverage. Catalog records are keyed by spotifyId and contain canonicalName, aliases, primaryGenre, subgenre, pool, country, debutYear, latestYear, studioAlbumCount, metadataSources and reviewStatus. Missing metadata stays pending. The album helper extracts tentative counts and dates from MusicBrainz album release groups without secondary types; manually check ambiguous dates, collaborative records, unauthorized releases and reissues. Never auto-mark those suggestions reviewed.

```sh
node scripts/jamle/import-snapshot.mjs authorized-feed.json reviewed-catalog.json staging.json
node scripts/jamle/validate-snapshot.mjs staging.json
```

Six additional individually researched records are in `staging/2026-12-11-rock-research.json` (partial, separate from the three-record fixture; no live selection). Their listener observations are from the Dec 11 public ranking snapshot and their album clues are cross-checked against artist sites and discography references. Six synthetic checks of the importer and studio-album suggestion functions passed in an isolated JS runtime; no full Node CLI integration or end-to-end refresh has been run.

Source investigation:
- https://spotify.tomgab.com/ displays 25,297 ranked artists on Dec 11, 2026, promising breadth; automated redistribution rights and feed access not established.
- https://kworb.net/faq.html permits making graphs and invites specific dataset requests; this is not explicit permission for recurring public game redistribution.
- https://developers.soundcharts.com/api/reference/artist/get-artists documents paginated global metric ranking; access and display/reuse rights need agreement.
- https://developer.spotify.com/policy restricts automated scraping; do not implement direct Spotify scraping.
- https://musicbrainz.org/doc/MusicBrainz_Database/Download documents core metadata downloads; use permitted metadata and respect licenses for supplementary data.

No paid service has been purchased, no source authorization has been obtained, no real bulk feed has been acquired, and no live first-of-month job has been enabled. Keep credentials and licensed source files outside the public repo. The prior estimate of 2,100–2,600 artists is a planning figure, not an observed database total.
