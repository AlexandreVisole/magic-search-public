# Magic Search Public — 4.0.3 Magic Music Index (alpha)

Independent browser-based music discovery. No Spotify credentials, server fees, API keys, or runtime external data requests. Personal 3.2.0 lives in a separate repository and is not affected.

## Local preview
Open index.html in a browser, or run `python -m http.server 8000` in this directory and open localhost:8000. 37 pilot tracks; 13 factual artist/title pairs checked, 24 draft candidates. This is not the 10,000-recording catalog yet. Each item identifies provenance and uncertainty. Results cap at 15; no unrelated filler. Favorites/history retain their public localStorage keys.

## Bulk build (offline, no paid API)
1. Use a local MusicBrainz **core** database from https://musicbrainz.org/doc/MusicBrainz_Database/Download. See the official import instructions. Large downloads, storage and time are required; avoid the supplementary/derived dump. No fee for core data. Run `psql -d YOUR_DATABASE -f scripts/export_core.sql` locally (outputs core.csv).
2. Run scripts/profiles.rq in https://query.wikidata.org and download CSV as profiles.csv. If it times out, split VALUES into smaller batches and combine CSVs with one header. Audit artist IDs and genre labels. CSV columns: artist_mbid,genre. Alternatively provide original editorial profiles in the same format. Artist genre is a proxy.
3. Optionally prepare contexts.csv with recording_mbid,tags,evidence. Tags separated by |, e.g. sleep|relax; manually check actual quiet dynamics, harsh peaks, vocals and scary content. Use negative tags aggressive, vocals, shrill, scary, upbeat to exclude unsuitable sleep/relaxation candidates. Do not label unknown popularity as measured.
4. Run `python scripts/build_catalog.py --recordings core.csv --profiles profiles.csv --output imported.js` (add `--contexts contexts.csv` if reviewed). Builder uses UUIDs, removes duplicate artist/title pairs and recording IDs, caps default 30 tracks per artist, balances artists, reports real counts and refuses empty overwrite. Default cap 10,000 recordings. Review counts and sources before committing the generated file. Never commit the full core dump.
5. Run `node tests/search.test.cjs` and `python tests/test_import.py`. Synthetic bulk tests do not establish real coverage or musical relevance. Retest all 8 search examples with actual listening and record rating.

## Acceptance still pending
Target 10,000 real recordings / 1,000 artists / 50 represented genres / 4.5 out of 5 subjective relevance / 15 valid results per round where available. Taxonomy has 50 supported categories but the pilot covers fewer. No browser or listening homologation yet; no audio rights asserted. No Spotify replacement playback in this release. See DATA-PROVENANCE.md.
