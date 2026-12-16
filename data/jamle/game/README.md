# Jamle site data

This directory is independent of the research scripts. The snapshot is a candidate for playtesting. Keep it outside public/ and client scripts to avoid shipping future answers. No network access, API keys, or external services are required to play.

Import dailyPuzzle from ./daily.mjs in server-side code. Call dailyPuzzle() per request, or pass a Date for tests. Static Astro frontmatter runs at build time, so it cannot alone provide the daily reset. Keep the puzzle object on the server. Send only reveal(misses) to the player, using the actual game state. Check guesses with accepts(text). Use answer for the win screen. The game UI, progress storage, and refresh job are separate.

The first clues are debut year and primary genre. Each miss adds country, studio album count, Spotify monthly listeners, latest studio year, subgenre, then the first character of the displayed name (including The). A seventh miss reveals the answer. Names ignore punctuation, accents, and a leading The. Longer names also allow one insertion, deletion, substitution or adjacent transposition unless another listed name matches exactly.

The tentative schedule alternates 186 rock/metal and 186 other acts. Day zero is December 16, 2026 in America/Chicago. The cycle repeats every 372 calendar days. The schedule is frozen independently of catalog order. Preserve played dates when changing it and check historical repeat distances. The initial selection uses strict listener thresholds of 1 million and 10 million respectively. No separate top-500 exception was needed. Rotation membership does not certify factual accuracy.

## Evidence and review

- IDs and pools follow the 957 approvals in editorial-index.json on jamle-artist-database. Staging material on that branch includes Wikipedia revisions, MusicBrainz IDs and original candidate lists. The editorial pool can differ from the displayed genre.
- The snapshot collection date is not the measurement date. Listener figures are public third-party Spotify estimates matched by normalized artist names and selected aliases. Kworb pages are identified by URL. Supplemental trackers include artist.tools, Music Metrics Vault and CheckLeaked. Where present, sourceTiming records the search crawl age relative to collection or a source date. Check namesakes against artist profiles before launch.
- Album method wiki uses the previous structured Wikipedia extraction. list uses year-bearing entries in artist discographies. review includes individual adjustments or table readings. mb is a MusicBrainz fallback that may include other release types. Disputed entries and acts without a confirmed studio debut stay outside the rotation. Never infer a count of zero from a missing field.
- Country and genre clues combine available Wikipedia and MusicBrainz metadata with editorial inference. Some origins and subgenres are provisional. Check for solo versus group credits, regional releases, EPs, live albums, reissues and collaborations. Keep original album years and count each studio release only once.
- To refresh, match on stable artist IDs, review source dates and discrepancies, and replace the snapshot only after validation. This directory does not fetch new data automatically.

Run node data/jamle/game/daily.test.mjs with Node 22.12 or newer from the repository root. These checks validate structure and gameplay. They cannot establish the accuracy of the underlying sources.
