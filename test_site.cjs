// Exercise the site's data and controls without external packages or a browser account.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(__dirname+'/site/'+name,'utf8');
const data=read('events.js'),app=read('app.js')+'\n'+read('studio.js'),page=read('index.html');
assert(!data.toLowerCase().includes('</script'));
const offline=read('offline.html');
assert(offline.includes(data)&&offline.includes('data:image/png;base64,'));
assert(!offline.includes('<script src=')&&!offline.includes('href="main.css"'));
const noop=()=>{},stored={},els={};
function el(k){
  return els[k]??={setAttribute:noop,addEventListener:noop,querySelector:el,querySelectorAll:()=>[],focus:noop,insertAdjacentHTML:noop,
    textContent:'',innerHTML:'',classList:{toggle:noop},style:{},children:Array(10).fill({scrollIntoView:noop})};
}
const doc={querySelector:el,querySelectorAll:()=>[],getElementById:el,addEventListener:noop};
const ctx={assert,console,URL,document:doc,window:{addEventListener:noop},requestAnimationFrame:noop,
  cancelAnimationFrame:noop,location:{protocol:'https:'},localStorage:{getItem:k=>stored[k],setItem:(k,v)=>stored[k]=v}};
const tests=()=>{
  const initial=records.length;
  assert(initial>=130);
  assert.equal(new Set(records.map(r=>r.id)).size,initial);
  assert.equal(new Set(bulletin.items.map(r=>r.id)).size,bulletin.items.length);
  for(const [w,h] of [[1536,560],[1160,380],[740,600],[390,430],[320,282]]){
    W=w;H=h;margin=clamp(W*.055,26,116);inner=W-margin*2;
    for(const d of [cutoff,'2022-11-29','2016-03-15','1956-09-01']){
      asof=d;
      for(sector=0;sector<8;sector++)for(major of [false,true]){
        update();
        assert(!items.some(e=>e.stamp>d||major&&e.rank<6||sector&&e.field!==fields[sector]));
        for(const z of [1,9,90]){
          t0=domain-domain/z;t1=domain;
          vis=items.map((e,i)=>({e,x:xOf(e.x),y:pos(e.x),ind:i,w:focusRank[e.id]||e.rank*6})).filter(a=>a.x>=margin-1&&a.x<=W-margin+1);
          for(const e of vis)assert(Number.isFinite(e.x+e.y));
          choose()
        }
      }
    }
  }
  for(let i=1;i<=500;i++){
    const start=timeX(2022),dx=(1-start)/500;
    assert(trend.at(start+dx*i)<trend.at(start+dx*(i-1)))
  }
  sector=0;major=false;asof=cutoff;update();
  assert(items.some(e=>e.id==='a58'));
  const row={title:'测试',id:'u1111111',date:'2026-12-15',summary:'简介',url:'https://example.org',by:'测试',field:'数学',rank:7};
  saveRows([row]);assert.equal(records.length,initial+1);assert(byId.get(row.id).local);
  assert.throws(()=>saveRows([row,row]));assert.throws(()=>validRow({...row,date:'2026-02-30'}));
  assert.throws(()=>validRow({...row,url:'javascript:alert(1)'}));saveRows([]);
  assert.equal(records.length,initial);
  for(const e of records)assert(Math.abs(year(e.stamp)-fromX(e.x))<1e-5);
  showFeed();assert.equal(mode,'feed');
  for(const tab of ['updates','research','models','papers','all']){
    const result=filterFeed(bulletin.items,{tab,field:'',q:''});
    if(tab==='research')assert(result.every(r=>['研究仓库','独立核验','期刊动态'].includes(r.kind)));
    if(tab==='papers')assert(result.every(r=>r.kind==='预印本'));
    if(tab==='updates')assert(result.every(r=>r.kind!=='预印本'));
    if(tab==='all')assert.equal(result.length,bulletin.items.length);
    for(const r of result)assert(feedCard(r).includes(esc(r.title)))
  }
  if(bulletin.items.length){
    const item=bulletin.items[0];
    assert(!feedCard({...item,title:'<script>test'}).includes('<script>'));
    assert.equal(filterFeed(bulletin.items,{tab:'all',q:item.id}).length,1)
  }
  assert.equal(bulletin.items.length,filterFeed(bulletin.items,{q:'',tab:'all'}).length);
  for(const s of bulletin.sources)assert(filterFeed(bulletin.items,{channel:s.key,tab:'all',q:''}).every(r=>r.channel===s.key));
  for(const [, , nodes,edges] of Object.values(routes)){
    for(const n of nodes)assert(!n[0].startsWith('@'));
    for(const [p,q,k] of edges)assert(nodes[p][1]<nodes[q][1] && relNames[k]);
  }
  const y=latestYear(),counts=tally(y);
  assert.equal(counts.monthly.flat().length,baseEvents.filter(e=>e.date.startsWith(y+'-')).length);
  assert.equal(counts.majors.length,counts.all.filter(majorEvent).length);
  for (const t of Object.values(trails))for(const [,,stages]of t.parts)assert(stages.every(p=>!p[1].startsWith('@')));
  console.log('Timeline, trend, local edits, feed views, offline edition OK');
};
vm.runInNewContext(data+'\n'+app.replace("window.addEventListener('resize',resize);restore();update();resize();","restore();update();")+'\n('+tests.toString()+')()',ctx)
