import unittest
from datetime import date, datetime, timezone, timedelta
from collect import SOURCES, refresh, parse
from update import snapshot

DAY=date(2027,1,1)
NOW=datetime(2027,1,1,8,tzinfo=timezone.utc)
def source(name):
    return next(s for s in SOURCES if s.key==name)

class TestObservation(unittest.TestCase):
    def test_math_merge(self):
        msg='Add December 31 mathematics manuscripts and Lean formalizations'
        merge='Merge pull request #12 from openai/codex/update-12-31'
        def entry(name,title,body):
            return ('<entry><link href="https://github.com/openai/math/commit/'+name+'"/><title>'+title+
                    '</title><content>'+body+'</content><updated>2026-12-31T22:34:17Z</updated></entry>')
        feed='<feed xmlns="http://www.w3.org/2005/Atom">'+entry('a',merge,merge+' '+msg)+entry('b',msg,msg)+'</feed>'
        items=parse(source('oa-math'),feed.encode(),DAY)
        self.assertEqual(len(items),1)
        self.assertEqual(items[0]['url'],'https://github.com/openai/math/pull/12')
        self.assertEqual(items[0]['kind'],'研究仓库')
        with self.assertRaises(ValueError):
            parse(source('oa-math'),feed.replace('github.com','example.org').encode(),DAY)

    def test_journal_and_cross_field(self):
        x=b'<rdf:RDF xmlns:rdf="test" xmlns:dc="dc"><item><title>AI for physics</title><link>https://www.nature.com/articles/demo</link><dc:date>2026-12-31</dc:date></item></rdf:RDF>'
        self.assertEqual(parse(source('nature'),x,DAY)[0]['kind'],'期刊动态')
        self.assertEqual(parse(source('nature'),x.replace(b'AI',b'A'),DAY),[])
        rss=b'<rss><channel><item><title>Investigating math</title><link>https://arxiv.org/abs/2212.12345</link><pubDate>2027-01-01</pubDate></item></channel></rss>'
        self.assertFalse(parse(source('math.NT'),rss,DAY))
        self.assertEqual('数学',parse(source('math.NT'),rss.replace(b'math',b'Lean 4'),DAY)[0]['field'])

    def test_same_address_new_state(self):
        s=source('mit-gln')
        page=b'<p>Page last updated 2026-12-31 23:42 UTC. 6 of 8 checks passed; 2 gave no verdict.</p>'
        def run(old,body,n):
            return refresh(old,[s],lambda _:body,NOW+timedelta(hours=n),0)
        a=run({},page,0)
        b=run(a,page,1)
        c=run(b,page.replace(b'6 of 8 checks passed; 2 gave no verdict',b'All 8 checks passed'),2)
        d=run(c,b'broken',3)
        self.assertEqual(len(c['items']),1)
        self.assertEqual(len(b['checks'][s.key]),1)
        self.assertIn('2 项未给出结论',a['items'][0]['summary'])
        self.assertEqual(len(c['checks'][s.key]),2)
        self.assertEqual(a['sources'][0]['changed'],b['sources'][0]['changed'])
        self.assertEqual(c['sources'][0]['changed'],c['checked'])
        self.assertFalse(d['sources'][0]['ok'])
        self.assertEqual(c['items'],d['items'])

    def test_snapshot_counts_additions(self):
        f=dict(sources=[],items=[])
        e=[dict(id='a',rank=7)]
        def snap(n):
            snapshot(e,f,dict(approved={},hidden=[]),NOW+timedelta(hours=n))
        snap(0);snap(3);snap(9)
        e.append(dict(id='b',rank=2))
        snap(10);snap(11)
        self.assertEqual(len(f['daily']),2)
        self.assertNotIn('added',f['daily'][0])
        self.assertEqual(f['daily'][1]['added'],1)
        self.assertEqual(f['daily'][1]['day'],'2027-01-02')

