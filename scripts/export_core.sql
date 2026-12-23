-- Run with psql against a local MusicBrainz core database.
-- Export only stand-alone single-artist recording credits (no misleading attribution).
\copy (SELECT r.gid AS recording_mbid,r.name AS title,a.gid AS artist_mbid,a.name AS artist FROM recording r JOIN artist_credit ac ON ac.id=r.artist_credit JOIN artist_credit_name acn ON acn.artist_credit=ac.id AND acn.position=0 JOIN artist a ON a.id=acn.artist WHERE ac.artist_count=1 ORDER BY a.gid,r.gid) TO 'core.csv' WITH CSV HEADER
