import sys, tempfile, csv, unittest, uuid
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from build_catalog import build
def ID(n): return str(uuid.UUID(int=n))
def write(p,cols,rows):
    with p.open('w',newline='',encoding='utf-8') as f:
        w=csv.writer(f);w.writerow(cols);w.writerows(rows)
class TestImport(unittest.TestCase):
    def test_scale_dedup_context_and_limits(self):
        with tempfile.TemporaryDirectory() as d:
            d=Path(d); p=d/'profiles.csv'; r=d/'core.csv'; c=d/'contexts.csv'
            write(p,['artist_mbid','genre'],[(ID(i+1),'jazz') for i in range(1000)])
            data=[(ID(i+1001),f'Track {i}',ID(i%1000+1),f'Artist {i%1000}') for i in range(10000)]
            write(r,['recording_mbid','title','artist_mbid','artist'],data+[data[0],(ID(12000),'unknown',ID(12001),'Unknown')])
            write(c,['recording_mbid','tags','evidence'],[(ID(1001),'sleep|relax','synthetic proof'),(ID(1002),'sleep','')])
            rows=build(r,p,c)
            self.assertEqual(len(rows),10000)
            self.assertEqual(len({x['artist_mbid'] for x in rows}),1000)
            self.assertEqual(sum(bool(x['tags']) for x in rows),1)
            self.assertEqual(len(build(r,p,c,limit=15)),15)
            self.assertEqual(len({x['artist_mbid'] for x in build(r,p,c,limit=15)}),15)
if __name__=='__main__':unittest.main()
