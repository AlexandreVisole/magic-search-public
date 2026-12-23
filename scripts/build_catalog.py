"""Offline bulk index builder. Python 3, standard library only."""
import argparse, csv, json, uuid, re, unicodedata
from collections import defaultdict
from pathlib import Path

def uid(v): return str(uuid.UUID(v.strip()))
def norm(s): return ''.join(c for c in unicodedata.normalize('NFD',s.lower()) if not unicodedata.combining(c)).strip()
def read(path):
    with open(path,encoding='utf-8-sig',newline='') as f:
        yield from csv.DictReader(f)
def tags(s): return sorted(set(x.strip().lower() for x in s.split('|') if x.strip()))
def build(recordings, profiles, contexts=None, limit=10000, per_artist=30):
    taxonomy=Path(__file__).resolve().parents[1]/'engine.js'
    allowed=set(re.findall(r"'([^']+)':\[",taxonomy.read_text(encoding='utf-8').split('const aliases')[0]))
    artist_genres=defaultdict(set)
    for p in read(profiles):
        genre=norm(p['genre'])
        if genre in allowed: artist_genres[uid(p['artist_mbid'])].add(genre)
    track_context={}
    if contexts:
        for c in read(contexts):
            if not c.get('evidence','').strip(): continue
            track_context[uid(c['recording_mbid'])]=(tags(c['tags']),c['evidence'])
    groups=defaultdict(list); ids=set(); names=set()
    for r in read(recordings):
        a=uid(r['artist_mbid']); rid=uid(r['recording_mbid'])
        if a not in artist_genres or len(groups[a])>=per_artist or rid in ids: continue
        artist=r['artist'].strip(); title=r['title'].strip()
        k=(norm(artist),norm(title))
        if not artist or not title or k in names: continue
        gs=sorted(artist_genres[a]); ts,evidence=track_context.get(rid,([],None))
        groups[a].append(dict(artist=artist,title=title,genre=gs[0],genres=gs,artist_mbid=a,mbid=rid,
            source='MusicBrainz core CC0',sourceUrl='https://musicbrainz.org/recording/'+rid,
            verified=True,genreEvidence='artist-level profile; not track-level proof',tags=ts,contextEvidence=evidence))
        ids.add(rid); names.add(k)
    rows=[]
    while groups and len(rows)<limit:
        for a in sorted(list(groups)):
            rows.append(groups[a].pop(0))
            if not groups[a]: del groups[a]
            if len(rows)>=limit: break
    return rows

def main():
    p=argparse.ArgumentParser()
    for arg in ('recordings','profiles','output'):p.add_argument('--'+arg,required=True)
    p.add_argument('--contexts');p.add_argument('--limit',type=int,default=10000);p.add_argument('--per-artist',type=int,default=30)
    a=p.parse_args()
    if a.limit<=0 or a.per_artist<=0: p.error('positive limits required')
    rows=build(a.recordings,a.profiles,a.contexts,a.limit,a.per_artist)
    if not rows: p.error('no records matched profiles; refusing to overwrite output')
    output=Path(a.output); tmp=output.with_suffix(output.suffix+'.tmp')
    tmp.write_text('globalThis.MagicImported='+json.dumps(rows,ensure_ascii=True,separators=(',',':'))+';\n',encoding='utf-8')
    tmp.replace(output)
    print(json.dumps(dict(recordings=len(rows),artists=len({r['artist_mbid'] for r in rows}),genres=len({g for r in rows for g in r['genres']}),context_reviewed=sum(bool(r['contextEvidence']) for r in rows))))
if __name__=='__main__':main()
