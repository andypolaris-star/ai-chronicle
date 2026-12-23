"""Fetch public feeds. No API keys or third-party packages. Python 3.10+."""
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from datetime import date, datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
import hashlib
import gzip
import io
import html
import json
import re
import time
from urllib.parse import urljoin, urlsplit, urlunsplit
from urllib.request import Request, HTTPRedirectHandler, build_opener
from xml.etree import ElementTree as ET

UTC = timezone.utc
MAX_BYTES = 10_000_000
DAYS = 60
# Limit per channel so a single busy feed cannot evict all the others.
@dataclass(frozen=True)
class Source:
    key: str
    name: str
    url: str
    fmt: str = 'rss'
    quota: int = 45

SOURCES = [
    Source('openai', 'OpenAI', 'https://openai.com/news/rss.xml'),
    Source('anthropic', 'Anthropic', 'https://www.anthropic.com/news', 'anthropic'),
    Source('research', 'Anthropic 研究', 'https://www.anthropic.com/research', 'anthropic'),
    Source('deepmind', 'Google DeepMind', 'https://deepmind.google/blog/rss.xml'),
    Source('google', 'Google AI', 'https://blog.google/technology/ai/rss/'),
    Source('gemini', 'Gemini', 'https://blog.google/innovation-and-ai/models-and-research/gemini-models/rss/'),
    Source('deepseek', 'DeepSeek', 'https://api-docs.deepseek.com/updates/', 'deepseek'),
    Source('hf', 'Hugging Face', 'https://huggingface.co/blog/feed.xml'),
    *[Source(author, name, 'https://huggingface.co/api/models?author=' + author +
             '&sort=createdAt&limit=10', 'models', 16)
      for author,name in [('Qwen','通义千问'),('moonshotai','Kimi'),('zai-org','智谱')]],
    Source('papers', 'arXiv · AI', 'https://rss.arxiv.org/rss/cs.AI', 'arxiv', 90)
]
FIELDS = {'理论':0,'模型':7,'多模态':12,'数学':9,'科学':16,'编程':3,'机器人':10}
RULES = [
    ('数学',r'\b(?:math(?:ematics|ematical)?|theorem\w*|proofs?|formalization|lean 4|conjecture\w*|olympiad|ramsey|zeta|geometry)\b|数学|定理|猜想'),
    ('机器人',r'\b(?:robot\w*|embodied|physical ai|humanoid\w*|dexterous|manipulation|autonomous driving)\b|机器人|具身'),
    ('科学',r'\b(?:science|scientific|physics|physicists?|quantum|cosmo\w*|astrono\w*|dark matter|particle\w*|weather|climate|materials?|fusion|protein\w*|chemistr\w*|molecul\w*|biolog\w*|health\w*|medic\w*|solar|energy|cancer|brain|biomedic\w*|alphafold\w*)\b|科学|物理'),
    ('多模态',r'\b(?:image\w*|audio|voice|spee(ch|king)|music|video\w*|multimodal|visual|vision|3d|lyria|veo|tts|nano banana|gemini live)\b|多模态|视频|图像'),
    ('编程',r'\b(?:coding|codex|code|programming|software|debug\w*|compiler\w*|github|developer\w*|agentic engineering)\b|编程'),
    ('理论',r'\b(?:theory|theoretical|alignment|aligning|oversight|self.improvement|interpretability|scaling laws?|optimization|reasoning|reinforcement learning)\b|理论'),
]
def classify(title, summary='', paper=False):
    for text in (title, summary[:230]):
        for field,pattern in RULES:
            if re.search(pattern, text, re.I):
                return field
        if re.search(r'\b(?:gpt|llm|claude|gemini|qwen|deepseek|kimi|glm|models?)\b',text,re.I):
            return '模型'
    return '理论' if paper else '综合'

def topic(title, paper, model, field):
    if paper:
        return '预印本'
    if model:
        return '模型仓库'
    if (re.search(r'(?i)\b(introducing|unveil\w*|releasing|launch\w*|announcing|update|now available|new)\b', title)
        and re.search(r'(?i)\b(GPT|Claude|Gemini|DeepSeek|Qwen|Lyria|Veo|Gemma|models?|Sora|AlphaFold|Kimi|GLM)\b',title)
        and not re.search(r'\b(?:API|adapters|services|conjectures)\b',title,re.I)):
        return '模型更新'
    return '机构发布'

def clean(raw):
    value = html.unescape(re.sub(r'<[^>]+>', ' ', raw or ''))
    return ' '.join(re.sub(r'[\x00-\x08\x0b-\x1f\x7f\u200b\u202a-\u202e\u2066-\u2069]', '', value).split())

def brief(text):
    text = clean(text)
    part = ' '.join(text.split()[:34])[:230]
    return part.rstrip(' ,.;')+'…' if len(part)<len(text) else text

def safe_link(url):
    if not isinstance(url,str) or len(url)>1500 or re.search(r'[\x00-\x20\\]',url):
        return False
    try:
        parsed=urlsplit(url)
        return bool(parsed.scheme=='https' and parsed.hostname and not parsed.username
                    and parsed.password is None and parsed.port in (None,443))
    except ValueError:
        return False

def canonical(url):
    p = urlsplit(url)
    # Article paths identify these sources. DeepSeek uses one section per date.
    anchor = p.fragment if p.hostname=='api-docs.deepseek.com' and p.fragment.startswith('date-') else ''
    path = p.path.rstrip('/')
    if p.hostname=='arxiv.org':
        path = re.sub(r'v\d+$','',path)
    return urlunsplit(('https',p.hostname.removeprefix('www.'),path,'',anchor))

def identity(url):
    return hashlib.sha256(canonical(url).encode()).hexdigest()[:12]

def date_string(s):
    s=clean(s)
    if re.match(r'^\d{4}-\d\d-\d\d',s):
        return date.fromisoformat(s[:10]).isoformat()
    if re.fullmatch(r'[A-Za-z]{3,9} \d{1,2}, \d{4}',s):
        month,d,y=s.replace(',','').split()
        m='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split().index(month[:3])+1
        return date(int(y),m,int(d)).isoformat()
    return parsedate_to_datetime(s).date().isoformat()

def xml_entries(s, body):
    if b'<!DOCTYPE' in body.upper() or b'<!ENTITY' in body.upper():
        raise ValueError('拒绝 XML 文档类型声明')
    root=ET.fromstring(body)
    channel=root.find('channel')
    if channel is None:
        raise ValueError('订阅源格式发生变化')
    for item in channel.findall('item'):
        title=item.findtext('title','')
        url=item.findtext('link','')
        raw=item.findtext('description','')
        by=s.name
        if s.fmt=='arxiv':
            if re.search(r'Announce Type:\s*(?:replace|withdraw)',raw,re.I):
                continue
            raw=raw.partition('Abstract:')[2] or raw
            by=item.findtext('{http://purl.org/dc/elements/1.1/}creator') or s.name
            if ',' in by:
                by=by.split(',')[0]+' 等'
        yield title,url,item.findtext('pubDate',''),raw,by

def anthropic_entries(s, markup):
    # Featured articles and compact rows use different nesting.
    for match in re.finditer(r'<(article|li)\b([^>]*)>(.*?)</\1>',markup,re.S|re.I):
        kind,attrs,card=match.groups()
        if kind=='li' and 'data-listing-row' not in attrs and '<time' not in card:
            continue
        stamp=re.search(r'<time\b[^>]*>([^<]+)</time>',card)
        title=re.search(r'<h[23]\b[^>]*>(.*?)</h[23]>',card,re.S)
        if not stamp or not title:
            continue
        links=re.findall(r'<a\b[^>]*\bhref="([^"]+)"',card[:title.end()])
        if not links:
            continue
        note=re.search(r'<p\b[^>]*>(.*?)</p>',card[title.end():],re.S)
        yield title[1],urljoin(s.url,html.unescape(links[-1])),stamp[1],note[1] if note else '',s.name

def deepseek_entries(s, markup):
    entries=re.split(r'<h2\b[^>]*id="date-(\d{4}-\d\d-\d\d)"[^>]*>',markup)
    for day,section in zip(entries[1::2],entries[2::2]):
        title=re.search(r'<h3\b[^>]*>(.*?)</h3>',section,re.S)
        note=re.search(r'<p\b[^>]*>(.*?)</p>',section,re.S)
        yield (title[1] if title else 'DeepSeek 更新', s.url+'#date-'+day,
               day,note[1] if note else '',s.name)

def model_entries(s,body):
    for model in json.loads(body):
        name=model.get('id','')
        if not name.startswith(s.key+'/') or model.get('private'):
            continue
        if re.search(r'-(?:fp8|awq|gguf|gptq|int[48])(?:-|$)',name,re.I):
            continue
        tag=model.get('pipeline_tag','')
        task={'text-generation':'文本生成','image-text-to-text':'图文理解',
              'image-to-text':'图像理解','text-to-image':'图像生成','automatic-speech-recognition':'语音识别'}.get(tag,tag)
        note=s.name+' 的 Hugging Face 仓库建档。'+('任务类型为 '+task+'。' if task else '')+'日期取仓库创建日，正式发布日期请核对模型卡。'
        yield name.split('/',1)[1],'https://huggingface.co/'+name,model.get('createdAt'),note,s.name

def parse(s,body,today):
    # Some CDN edges gzip RSS even when the request preferred identity.
    if body.startswith(b'\x1f\x8b'):
        with gzip.GzipFile(fileobj=io.BytesIO(body)) as source:
            body=source.read(MAX_BYTES+1)
        if len(body)>MAX_BYTES:
            raise ValueError('展开后超出体积限制')
    if s.fmt in ('rss','arxiv'):
        entries=xml_entries(s,body)
    elif s.fmt=='models':
        entries=model_entries(s,body)
    else:
        parser=anthropic_entries if s.fmt=='anthropic' else deepseek_entries
        entries=parser(s,body.decode('utf-8'))
    valid,rows=0,[]
    hosts={urlsplit(s.url).hostname.removeprefix('www.')}
    if s.fmt=='arxiv':
        hosts.add('arxiv.org')
    if s.key=='deepmind':
        hosts.add('blog.google')
    for title,url,stamp,note,by in entries:
        url=(url or '').strip()
        if not safe_link(url) or urlsplit(url).hostname.removeprefix('www.') not in hosts:
            continue
        title=clean(title)[:240]
        if not title:
            continue
        try:
            day=date_string(stamp)
        except (ValueError,TypeError,OverflowError):
            continue
        valid+=1
        if not (today-timedelta(days=DAYS)<=date.fromisoformat(day)<=today):
            continue
        note=brief(note)
        paper=s.fmt=='arxiv'
        field=classify(title,note,paper)
        if s.fmt=='models' and field=='综合':
            field='模型'
        if paper and field in ('理论','模型') and not re.search(
            r'foundation models?|frontier|reasoning|large language|llms?|agents?|self.improv',title,re.I):
            continue
        rows.append(dict(id=identity(url),date=day,field=field,title=title,by=clean(by)[:78] or s.name,
                         url=url,summary=note,channel=s.key,source=s.name,kind=topic(title,paper,s.fmt=='models',field)))
    if not valid:
        raise ValueError('未识别到带日期和安全链接的条目')
    if s.fmt=='arxiv':
        # Keep a balanced daily sample. RSS covers announcements, not all submissions.
        groups={}
        for item in rows:
            groups.setdefault(item['field'],[]).append(item)
        rows=[group[i] for i in range(3) for group in groups.values() if i<len(group)]
    return rows[:s.quota]

class SameOriginRedirect(HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not safe_link(newurl) or urlsplit(req.full_url).hostname!=urlsplit(newurl).hostname:
            raise ValueError('拒绝跨站重定向')
        return super().redirect_request(req,fp,code,msg,headers,newurl)

def fetch(s):
    req=Request(s.url,headers={'User-Agent':'AI-Chronicle/1.0 (+https://github.com/andypolaris-star/ai-chronicle)',
                               'Accept-Encoding':'identity'})
    with build_opener(SameOriginRedirect()).open(req,timeout=22) as response:
        body=response.read(MAX_BYTES+1)
        if len(body)>MAX_BYTES:
            raise ValueError('来源体积超限')
        return body

def merge(rows,sources=SOURCES):
    seen,labels,out,counts=set(),set(),[],{}
    caps={s.key:s.quota for s in sources}
    for row in sorted(rows,key=lambda r:r['date'],reverse=True):
        label=re.sub(r'[\W_]+','',row['title'].casefold().replace('&',' and '))
        key=row['channel']
        if row['id'] in seen or (len(label)>8 and label in labels) or counts.get(key,0)>=caps.get(key,0):
            continue
        out.append(row)
        seen.add(row['id'])
        labels.add(label)
        counts[key]=counts.get(key,0)+1
    return out

def refresh(old,sources=SOURCES,request=fetch,now=None,retries=1):
    now=now or datetime.now(UTC)
    today=now.date()
    stamp=now.isoformat(timespec='seconds')
    last={status['key']:status for status in old.get('sources',[])}
    def read(s):
        for attempt in range(retries+1):
            try:
                return parse(s,request(s),today),None
            except Exception as exc:
                error=type(exc).__name__+(' '+str(exc.code) if hasattr(exc,'code') else '')
                if attempt<retries:
                    time.sleep(2)
        return [],error
    new,states,failed=[],[],set()
    with ThreadPoolExecutor(max_workers=4) as pool:
        for s,(rows,error) in zip(sources,pool.map(read,sources)):
            if error:
                failed.add(s.key)
            print(s.name, '失败 '+error if error else str(len(rows))+' 条',flush=True)
            states.append(dict(key=s.key,name=s.name,url=s.url,ok=not error,
                          lastOK=last.get(s.key,{}).get('lastOK') if error else stamp,error=error))
            new.extend(rows)
    # Never expire failed channels while their most recent data cannot be checked.
    floor=(today-timedelta(days=DAYS)).isoformat()
    cached=[r for r in old.get('items',[]) if r['date']>=floor or r['channel'] in failed]
    items=merge(new+cached,sources)
    if not items and old.get('items'):
        items=old['items']
    print('去重后保留',len(items),'条，成功读取',len(states)-len(failed),'/',len(states))
    return dict(checked=stamp,lastOK=stamp if len(failed)<len(states) else old.get('lastOK'),
                sources=states,items=items)
