import copy
import gzip
from datetime import date, datetime, timezone
import unittest

from collect import SOURCES, canonical, classify, merge, parse, refresh, safe_link
from update import compile_data, load, review, script_json, validate

DAY=date(2026,12,23)
NOW=datetime(2026,12,23,tzinfo=timezone.utc)
RSS=b"""<rss><channel><item><title>New model release</title>
<link>https://openai.com/index/model/?utm_source=x</link>
<pubDate>Tue, 22 Dec 2026 00:00:00 GMT</pubDate>
<description>Research &amp; progress</description></item></channel></rss>"""

class TestUpdate(unittest.TestCase):
    def setUp(self):
        self.items=parse(SOURCES[0],RSS,DAY)
        self.key=self.items[0]['id']
        self.feed=dict(items=self.items,sources=[])
        self.picks=dict(approved={},hidden=[])
        self.history=load('history.json')

    def test_history(self):
        validate(self.history)
        self.assertGreaterEqual(len(self.history),130)
        self.assertEqual(self.history[0]['date'],'1943-12')
        compile_data(self.history,load('feed.json'),load('selection.json'))

    def test_duplicate_links_and_titles(self):
        self.assertEqual(self.items,parse(SOURCES[0],gzip.compress(RSS),DAY))
        self.assertEqual(canonical(self.items[0]['url']),'https://openai.com/index/model')
        more=parse(SOURCES[0],RSS.replace(b'model/',b'model'),DAY)
        self.assertEqual(len(merge(self.items+more)),1)
        related=[{**self.items[0],'id':str(n),'title':t} for n,t in enumerate(
            ('Gemini Live & Translate','Gemini Live and Translate'))]
        self.assertEqual(len(merge(related)),1)
        self.assertEqual(len(merge(self.items+[{**self.items[0],'id':'different'}])),1)
        self.assertNotEqual(canonical('https://api-docs.deepseek.com/updates/#date-2026-01-02'),
                            canonical('https://api-docs.deepseek.com/updates/#date-2026-01-03'))

    def test_alt_sources(self):
        anth=b'<article><time>Dec 21, 2026</time><a href="/news/abc"><h2>Introducing Claude</h2></a><p>Summary</p></article>'
        alt=b'<li data-listing-row="id"><a href="/news/two"><h3>Second theorem</h3></a><time>Dec 18, 2026</time></li>'
        self.assertEqual([r['field'] for r in parse(SOURCES[1],anth+alt,DAY)],['模型','数学'])
        self.assertEqual(len(parse(SOURCES[6],b'<h2 id="date-2026-12-14">Date</h2><h3>A</h3><p>Notes</p>',DAY)),1)
        self.assertEqual(parse(SOURCES[8],b'[{"id":"Qwen/test","createdAt":"2026-12-01"}]',DAY)[0]['kind'],'模型仓库')
        article=RSS.replace(b'openai.com/index/model/',b'arxiv.org/abs/1234.12345').replace(b'New model release',b'AI theorem proving')
        self.assertEqual(parse(SOURCES[-1],article,DAY)[0]['kind'],'预印本')

    def test_classification(self):
        for term,result in [('Robot learning','机器人'),('Math Olympiad','数学'),('dark matter','科学'),
                            ('code reviews','编程'),('Video generation','多模态'),('alignment','理论')]:
            self.assertEqual(classify(term),result)

    def test_keep_cache_on_failure(self):
        def reader(s):
            if s.key=='openai':
                raise TimeoutError()
            return RSS.replace(b'openai.com',b'blog.google').replace(b'model',b'different')
        res=refresh(self.feed,[SOURCES[0],SOURCES[4]],reader,NOW,0)
        self.assertEqual(len(res['items']),2)
        self.assertFalse(res['sources'][0]['ok'])
        self.assertTrue(res['sources'][1]['ok'])
        stale=refresh(res,[SOURCES[0],SOURCES[4]],lambda _:b'blocked',NOW,0)
        self.assertEqual(stale['items'],res['items'])
        self.assertEqual(stale['lastOK'],res['lastOK'])

    def test_review(self):
        def act(action):
            review(self.history,self.feed,self.picks,action,self.key,'示例','测试简介','数学')
        original=copy.deepcopy(self.history)
        act('重大收录')
        row=self.picks['approved'][self.key]
        self.assertEqual(row['rank'],7)
        self.assertIn('2026-12-22',compile_data(self.history,self.feed,self.picks))
        act('普通收录')
        self.assertEqual(len(self.picks['approved']),1)
        self.assertEqual(self.picks['approved'][self.key]['rank'],4)
        act('隐藏动态')
        self.assertFalse(self.picks['approved'])
        self.assertNotIn(self.key,compile_data(self.history,self.feed,self.picks))
        act('撤下或恢复')
        self.assertIn(self.key,compile_data(self.history,self.feed,self.picks))
        self.assertEqual(self.history,original)
        with self.assertRaises(ValueError):
            review(self.history,self.feed,self.picks,'重大收录','abba')

    def test_unsafe_input(self):
        for v in ['javascript:alert(1)','http://openai.com','https://user@x.com','file:///tmp','https://example.com\\@x']:
            self.assertFalse(safe_link(v))
        self.assertNotIn('</script',script_json('</script><script>alert(1)</script>'))
        for doc in [RSS.replace(b'openai.com',b'example.org'),b'<!DOCTYPE rss>'+RSS,b'<rss><channel/></rss>']:
            with self.assertRaises(ValueError):
                parse(SOURCES[0],doc,DAY)
        self.assertFalse(parse(SOURCES[0],RSS.replace(b'2026',b'2099'),DAY))

if __name__=='__main__':
    unittest.main()
