'use strict';
const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shapes={
branch:'M8 12H11Q14 12 14 6H17 M11 12Q14 12 14 18H17 M8 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0 M22 6a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0 M22 18a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0',
bars:'M3 3V21H22 M8 16V12 M13 16V8 M18 16V4',
broadcast:'M14 12a2 2 0 1 1-4 0a2 2 0 1 1 4 0M7 7Q2 12 7 17M17 7Q22 12 17 17M4 4Q-3 12 4 20M20 4Q27 12 20 20',
curve:'M2 18C10 19 7 11 12 12S17 3 22 4 M4 22H22 M2 3V18',
list:'M9 5H21 M9 12H21 M9 19H21 M3 5H4 M3 12H4 M3 19H4',save:'M6 3H18Q19 3 19 4V21L12 16L5 21V4Q5 3 6 3Z',search:'M17.5 10A7.5 7.5 0 1 1 2.5 10A7.5 7.5 0 1 1 17.5 10 M16 16L22 22',
full:'M3 9V3H9 M15 3H21V9 M3 15V21H9 M15 21H21V15',fit:'M8 3H5Q3 3 3 5V8 M16 3H19Q21 3 21 5V8 M8 21H5Q3 21 3 19V16 M21 16V19Q21 21 19 21H16 M8 8H16V16H8Z',info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12 M12 16V11H11 M12 7.3v.5',
history:'M3 4V10H9 M3.5 10A9 9 0 1 1 4 17 M12 7V12L15.5 14.5',down:'M5 9L12 16L19 9',minus:'M5 12H19',plus:'M5 12H19M12 5V19',target:'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12 M12 1V6 M12 18V23 M1 12H6 M18 12H23 M14 12A2 2 0 1 1 10 12A2 2 0 1 1 14 12',
hand:'M6 12V6A1.5 1.5 0 1 1 9 6V10V3A1.5 1.5 0 1 1 12 3V10V4A1.5 1.5 0 1 1 15 4V10V6A1.5 1.5 0 1 1 18 6V14Q18 22 12 22H11Q8 22 6 19L2 13Q2 10 5 12L7 14',wheel:'M5 9A7 7 0 0 1 19 9V15A7 7 0 0 1 5 15Z M12 6V10',tap:'M7 7L21 13L15 15L13 21Z M2 7H3 M3 3L4.5 4.5 M7 2V3 M12 2L11 4 M2 12L4 11',all:'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM14 14H21V21H14Z',
theory:'M12 2L22 8L12 14L2 8Z M2 12L12 18L22 12 M2 16L12 22L22 16',model:'M12 2L21 7V17L12 22L3 17V7Z M3 7L12 12L21 7 M12 12V22',
media:'M3 4H21V20H3Z M3 16L8 11L13 16L17 12L21 16 M17 8A1 1 0 1 1 15 8A1 1 0 1 1 17 8',
math:'M19 7V4H5L13 12L5 20H19V17',
science:'M9 3H15 M10 3V9L4 19Q3 21 6 21H18Q21 21 20 19L14 9V3 M8 14Q10 13 12 14T17 14',
code:'M7 6L1.5 12L7 18 M17 6L22.5 12L17 18 M14 3L10 21',
robot:'M6 7H18Q21 7 21 10V17Q21 20 18 20H6Q3 20 3 17V10Q3 7 6 7 M12 7V3H10 M8 12V14 M16 12V14 M1 12V15 M23 12V15',
close:'M5 5L19 19M5 19L19 5',link:'M10 14A4 4 0 0 1 10 8L14 4A4 4 0 0 1 20 10L17 13 M14 10A4 4 0 0 1 14 16L10 20A4 4 0 0 1 4 14L7 11',
prev:'M15 5L8 12L15 19',next:'M9 5L16 12L9 19',check:'M4 12L9 17L20 6',copy:'M8 8H20V21H8Z M4 16V3H16',star:'M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z'
};
const icon=(name,fill=false)=>'<i><svg aria-hidden="true" viewBox="0 0 24 24"><path '+(fill?'fill="currentColor" ':'')+'d="'+shapes[name]+'"/></svg></i>';
document.querySelectorAll('[data-ico]').forEach(x=>x.outerHTML=icon(x.dataset.ico));
document.querySelectorAll('nav button').forEach(b=>{b.title=b.textContent;b.setAttribute('aria-label',b.title)});
const fields=['全部领域','理论','模型','多模态','数学','科学','编程','机器人'];
const icons=['all','theory','model','media','math','science','code','robot'];
const labels=['全部领域','基础理论','模型','多模态','数学','科学','编程','机器人'];
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v)),mix=(a,b,t)=>a+(b-a)*t;
const graph=$('graph'),mini=$('mini'),map=$('overview'),under=$('labels'),PI=Math.PI;
let W,H,margin,inner,t0=0,t1=1,domain=1,sector=0,major=false,asof=cutoff,items=[],pts=[],hit=[],vis=[],motion=0,active=null,mode='',focusBefore,backTo=null,saved=new Set(),hover='',toastTimer,drawPending=0,pan=null;
const minSpan=.0013,day=86400000;
const getDay=s=>Date.parse(s+'T00:00:00Z')/day;
const year=s=>{let y=parseInt(s);return y+(getDay(s)-getDay(y+'-01-01'))/(getDay((y+1)+'-01-01')-getDay(y+'-01-01'))};
const ymd=y=>{let a=Math.floor(y);return new Date(Math.round(mix(getDay(a+'-01-01'),getDay((a+1)+'-01-01'),y-a))*day).toISOString().slice(0,10)};
function interp(grid,val,col=0,idx=1){
 let j=1;while(j<grid.length-1&&grid[j][col]<val)j++;
 const a=grid[j-1],b=grid[j];return mix(a[idx],b[idx],clamp((val-a[col])/(b[col]-a[col])));
}
// Horizontal scale deliberately allocates more space to densely documented recent years.
const firstEdition='2026-12-15';
let lastDate=cutoff;
const eras=[[1943,0],[1950,.062],[1956,.133],[1966,.228],[1975,.297],[1986,.38],[1997,.47],[2006,.532],[2012,.59],[2016,.665],[2017.45,.714],[2020,.761],[2022.91,.825],[2024,.867],[2025,.90],[2026,.943],[2026.65,.973],[year(firstEdition),1]];
const timeX=y=>interp(eras,y),fromX=x=>interp(eras,x,1,0);
const artTime={a0:'1943-12-01',a4:'1956-06-18',a14:'1974-01-01',a18:'1987-01-01'};
const byId=new Map;
records.forEach(e=>{
 e.stamp=artTime[e.id]||(e.date.length===4?e.date+'-01-01':e.date.length===7?e.date+'-01':e.date);
 e.x=timeX(year(e.stamp));byId.set(e.id,e);
});
records.sort((a,b)=>a.x-b.x);
const majorEvent=e=>e.rank>=6;
const fmt=s=>s.replaceAll('-','.');
const pretty=s=>s.split('-').map((n,i)=>Number(n)+[' 年',' 月',' 日'][i]).join(' ');
function restore(){try{saved=new Set(JSON.parse(localStorage.getItem('ait.saved')||'[]').filter(k=>byId.has(k)))}catch{}$('savedCount').textContent=saved.size||''}
function message(s){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2100)}
function ctxFor(el,w,h){
 const ratio=Math.min(2,window.devicePixelRatio||1.0);
 const a=Math.round(w*ratio),b=Math.round(h*ratio);
 if(el.width!==a||el.height!==b){el.width=a;el.height=b;el.style.width=w+'px';el.style.height=h+'px'}
 const c=el.getContext('2d');c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);return c;
}
function randomize(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
function blob(c,x,y,r,color,alpha=1){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+color+','+alpha+')');g.addColorStop(.32,'rgba('+color+','+alpha*.37+')');g.addColorStop(1,'rgba('+color+',0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()}
function background(){
 let w=innerWidth,h=innerHeight,c=ctxFor($('sky'),w,h),rnd=randomize(7723);
 c.fillStyle='#070a10';c.fillRect(0,0,w,h);
 blob(c,w*.65,h*.59,w*.66,'29,50,82',.39);
 blob(c,w*.04,h*.61,h*.64,'31,51,75',.34);
 blob(c,w*.89,h*.36,w*.31,'137,88,40',.15);
 c.save();c.globalCompositeOperation='lighter';
 for(let i=0;i<145;i++){let u=rnd(),x=u*w,y=h*(.7-u*.37+.1*Math.sin(u*8)+(rnd()+rnd()-1)*.32);
 blob(c,x,y,(.03+rnd()*.16)*h,i%3===0?'160,129,92':'59,91,132',.016+rnd()*.025)}
 for(let i=0;i<w*h/400;i++){
 let x=rnd()*w,y=rnd()*h,l=rnd()**4,a=(.14+rnd()*.45)*(.36+.64*Math.sin(y/h*PI));
 let rgb=rnd()<.28?'247,217,164':'195,213,246';
 if(l>.965)blob(c,x,y,5,rgb,.15);
 dot(c,x,y,.27+.74*l,'rgba('+rgb+','+a+')');
 if(l>.993){c.fillStyle='rgba('+rgb+',.26)';c.fillRect(x-3,y-.3,6,.6);c.fillRect(x-.3,y-3,.6,6)}
 }
 c.restore();
 // A faint wire surface below the arc.
 for(let j=0;j<39;j++){
 c.beginPath();
 for(let x=0;x<=w+4;x+=4){let u=x/w,v=j/39;
 let y=h*(.8-.095*u+.10*v+.04*Math.sin(u*7+v*4)+.025*Math.sin(u*16-v*5)+.028*Math.cos(u*12+v*2));
 c.lineTo(x,y)}
 c.strokeStyle='rgba(112,151,190,'+(.05+.053*Math.sin(j/39*PI))+')';c.lineWidth=.7;c.stroke();
 }
}
// Screen y decreases as the curve rises. Dates, not fixed pixel positions,
// keep the two winters aligned when a personal event extends the timeline.
function buildTrend(){
 const start=timeX(2022),span=1-start,base=.461,rise=base-.080;
 // Piecewise quadratic sum of the contributions (t - eventTime)² for past
 // events. A batch is one entry. All filters trace the same underlying arc.
 const sums=[{x:0,n:0,sum:0,sq:0}];
 for(const e of records){
   if(e.x<start)continue;
   const x=(e.x-start)/span,p=sums.at(-1);
   sums.push({x,n:p.n+1,sum:p.sum+x,sq:p.sq+x*x});
 }
 function accrued(t){
   let lo=0,hi=sums.length;
   while(hi-lo>1){let k=(lo+hi)>>1;if(sums[k].x<=t)lo=k;else hi=k}
   const p=sums[lo];return Math.max(0,p.n*t*t-2*t*p.sum+p.sq)
 }
 const total=accrued(1);
 const rate=17.5,slow=Math.expm1(3),fast=Math.expm1(rate);
 const tangent=-rise*(.21+.30*3/slow+.35*rate/fast)/span;
 // Cubic Hermite interpolation. Zero tangents occur only at the four turns.
 const knots=[[0,.695,-.40],[timeX(1974),.579,0],[timeX(1980),.667,0],
              [timeX(1987),.553,0],[timeX(1993),.636,0],[start,base,tangent]];
 function at(x){
   x=clamp(x);
   if(x>=start){
     const t=(x-start)/span;
     const growth=.21*t+.30*Math.expm1(3*t)/slow+.35*Math.expm1(rate*t)/fast+.14*(total?accrued(t)/total:t*t);
     return base-rise*growth
   }
   let j=1;while(knots[j][0]<x)j++;
   const [x0,y0,m0]=knots[j-1],[x1,y1,m1]=knots[j],w=x1-x0,t=(x-x0)/w;
   return mix(y0,y1,t*t*(3-2*t))+w*t*(1-t)*((1-t)*m0-t*m1)
 }
 return {at,knots}
}
let trend=buildTrend(),frame=null;
function xOf(u){return margin+inner*(u-t0)/(t1-t0)}
function uOf(x){return t0+(x-margin)/inner*(t1-t0)}
function trendBounds(left,right){
 const a=trend.at(left),b=trend.at(right);
 let top=Math.min(a,b),bottom=Math.max(a,b);
 for(const [x,y] of trend.knots)if(x>left&&x<right){top=Math.min(top,y);bottom=Math.max(bottom,y)}
 return {top,bottom}
}
function pos(u){
 // Fit the entire visible segment with one affine transform. Clipping
 // individual heights here would flatten the steep end during zoom.
 if(!frame||frame.a!==t0||frame.b!==t1||frame.trend!==trend){
   const {top,bottom}=trendBounds(t0,t1),zoom=1/(t1-t0);
   const p=clamp(Math.log2(zoom)/2),weight=p*p*(3-2*p);
   const scale=Math.min(.54/Math.max(bottom-top,1e-8),Math.pow(zoom,.96));
   frame={a:t0,b:t1,trend,scale:mix(1,scale,weight),offset:weight*(.496-scale*(top+bottom)*.5)}
 }
 return H*(frame.offset+frame.scale*trend.at(u))
}
function glow(c,x,y,k){
 blob(c,x,y,49*k,'245,153,49',.30);blob(c,x,y,16*k,'255,176,60',.61);
 dot(c,x,y,5.3*k,'#ffcd72');dot(c,x,y,3.9*k,'#fff7d5');
}
function pathLayer(c){
 const r=randomize(17), end=Math.min(W+1,xOf(domain)),start=Math.max(-1,xOf(0)),ys=x=>pos(uOf(x));
 if(end<=start)return;
 c.save();c.globalCompositeOperation='lighter';
 let path=new Path2D;
 for(let x=start;x<end;x+=.85)path.lineTo(x,ys(x));path.lineTo(end,ys(end));
 let alpha=items.length?.98:.17;
 c.globalAlpha=alpha;
 for(const [line,stroke] of [[50,'#ff9a1805'],[25,'#ff982008'],[10,'#ffad2b13'],[5,'#ffad2633'],[2.3,'#f3943a'],[1,'#ffc77b']]){
 c.lineJoin='round';c.strokeStyle=stroke;c.lineWidth=line;c.stroke(path)}
 // Layers of light follow the same trajectory, including the steep tip.
 for(const [width,opacity] of [[15,.042],[8,.052],[4,.07]]){
   c.strokeStyle='rgba(248,177,77,'+opacity+')';c.lineWidth=width;c.stroke(path)
 }
 for(let j=0;j<(end-start)*4.2;j++){
 let x=mix(start,end,r()),size=r()**4,v=r(),dist=(r()+r()+r()-1.5)*(4+v**3*125);
 let y=ys(x)+dist;dot(c,x,y,.22+.9*size,'rgba(255,'+Math.round(163+70*r())+',99,'+(.05+.72*r()**2*(1-.78*v))+')')
 }
 c.restore();
}
function plate(e,size){let a=e.art%9;return '<span aria-hidden="true" class="plate" style="'+(size?'--size:'+size+'px;':'')+'background-image:url('+(e.art>8?'instruments':'plates')+'.png);background-position:'+a%3*50+'% '+(e.art>8?[0,45,94][Math.floor(a/3)]:Math.floor(a/3)*50)+'%'+(e.art>8?';background-size:300% 321%':'')+'"></span>'}
function lens(e){return e.id==='a2'||e.id==='a25'||e.id==='a37'||e.id==='a58'||e.id==='a4'||e.id==='a30'||e.id==='m12'||e.id==='m4'||e.id==='a0'}
const pref={a0:1,a2:-1,a4:1,a10:-1,a14:1,a17:-1,a25:1,a30:-1,a37:1,a38:-1,a50:1,a58:1,m4:-1,m12:1};
const focusRank={a2:101,a25:93,a37:97,a58:99,a4:86,a17:88,a38:85,a30:84,a0:82,a10:71,a14:62,m4:104,m12:89};
function winterLabels(){
 if(sector||major||W<970||H<270||t1-t0<.8||asof<'1994-01-01')return [];
 const winters=[['a14',1980,'第一次寒冬'],['a18',1993,'第二次寒冬']].map(([id,end,label])=>{
   const e=byId.get(id),u=timeX(end),x=xOf(u)-8,y=pos(u)+31;
   return {e,label,x,y,l:x-44,r:x+44,t:y-16,b:y+16}
 });
 return winters[1].l-winters[0].r>=7&&winters.every(w=>w.l>0&&w.r<W&&w.b<H)?winters:[]
}
function choose(winters=winterLabels()){
 const used=new Set,placed=[],z=1/(t1-t0),compact=W<730,full=z<1.25&&!sector&&!major,spare=H<246;
 const room=Math.min(W/11,H*.21,138);
 let maxPic=Math.round(clamp(room,compact?58:66,135));
 if(compact)maxPic=clamp(Math.min(W*.17,H*.175),45,92);
 const select=vis.slice().sort((a,b)=>b.w-a.w);
 for(let p of select){
 let e=p.e, dir=pref[e.id]||((p.ind%2===0)?-1:1);
 if(winters.some(w=>w.e===e))continue;
 if(full&&e!==active&&!e.local&&!focusRank[e.id]&&W<1850)continue;
 if(full&&compact&&e!==active&&!e.local&&![104,101,99,93,97,88,89].includes(p.w))continue;
 let yr=z>24?fmt(e.date):z>7&&e.date.length>5?fmt(e.date.slice(0,7)):e.date.slice(0,4);
 if(full&&(e.id==='m4'||e.id==='m12'))yr=fmt(e.date.slice(0,7));
 let title=compact&&e.id==='a37'?'AlphaGo':e.title;
 if(e.id==='m4'&&(full||compact))title=compact?'722 篇数学手稿':'OpenAI · 722 篇数学手稿';
 if(e.id==='m12'&&z<2)title='比尔猜想证明稿';
 const fs=compact||W<=940?14:clamp(W/80,16,22);
 let tw=[...title].reduce((a,l)=>a+(/[^\x00-\xff]/.test(l)?1:.60),0)*fs;
 if(tw>Math.min(W*.37,220)&&title.length>7&&e.id!=='m4'){
   title=title.slice(0,compact?7:11)+'…';tw=[...title].reduce((a,l)=>a+(/[^\x00-\xff]/.test(l)?1:.6),0)*fs;
 }
 const pic=!spare&&!used.has(e.art)&&(full?['a2','a25','a37','a30','a58'].includes(e.id):e.rank>=5||select.length<=6||placed.length<3);
 const textH=compact||H<340?44:54;
 let result;
 for(let size of pic?[maxPic,Math.round(maxPic*.77),0]:[0]){
   if(size&&size<45)continue;
   let width=Math.ceil(Math.max(tw+10,yr.length*10+5,size)),height=textH+(size?size+8:0);
   if(width>W-24)continue;
   const steep=p.x>W*.58&&pos(uOf(p.x-15))-p.y>12;
   for(let offset of steep?[-1,0,1,2]:[0,1,2]){
   for(let side of [dir,-dir]){
    const angled=offset===-1;
    let cx=clamp(p.x+(angled?side*(width/2+(compact?22:36)):0),width/2+13,W-width/2-13);
    let lead=angled?Math.max(-height*.38,Math.min(compact?11:21,(side<0?p.y:H-p.y)-height-6)):(spare?14:compact?19:35)+offset*(spare?22:45);
    let y=p.y+side*(lead+height*.5);
    let rect={l:cx-width/2,r:cx+width/2,t:y-height/2,b:y+height/2};
    if(rect.t<1||rect.b>H-4)continue;
    if(winters.some(w=>rect.r>w.l-5&&rect.l<w.r+5&&rect.b>w.t-5&&rect.t<w.b+5))continue;
    if(winters.some(w=>p.x>w.l&&p.x<w.r&&Math.min(p.y,y)<w.b&&Math.max(p.y,y)>w.t))continue;
    if(placed.some(a=>!(rect.r+11<a.l||rect.l>a.r+11||rect.t>a.b+13||rect.b+13<a.t)))continue;
    if(placed.some(a=>a.x>rect.l-2&&a.x<rect.r+2&&Math.min(a.y,a.p.y)<rect.b&&Math.max(a.y,a.p.y)>rect.t))continue;
    if(placed.some(a=>p.x>a.l&&p.x<a.r&&Math.min(p.y,y)<a.b&&Math.max(p.y,y)>a.t))continue;
    const left=Math.max(0,uOf(rect.l-5)),right=Math.min(domain,uOf(rect.r+5));
    if(left<right){
     const {top,bottom}=trendBounds(left,right);
     if(H*(frame.offset+frame.scale*top)<=rect.b+10&&H*(frame.offset+frame.scale*bottom)>=rect.t-10)continue;
    }
    const anchorX=angled?cx-side*(width/2+3):cx,anchorY=angled?y:p.y+side*(lead-4);
    if(angled&&side*(anchorX-p.x)<12)continue;
    result={...rect,x:cx,y,p,side,size,title,yr,lead,anchorX,anchorY};break;
   }
   if(result)break;
   }
   if(result)break;
 }
 if(result){placed.push(result);if(result.size)used.add(e.art)}
 if(placed.length>=Math.max(4,Math.round(W/(full?123:110)))+(full?0:1))break;
 }
 return placed
}
function draw(){
 let z=1/(t1-t0);
 let c=ctxFor($('path'),W,H+80);c.translate(0,40);
 const from=ymd(fromX(t0)),to=t1>=domain-.000001?asof:ymd(fromX(t1));
 const n=from.slice(0,4)===to.slice(0,4)?(from.slice(0,7)===to.slice(0,7)?10:7):4;
 $('period').classList.toggle('tight',n>4);
 let heading=fmt(from.slice(0,n))+'<span></span>'+fmt(to.slice(0,n));
 if(W<=530&&n===10)heading=fmt(from.slice(5))+'<span></span>'+fmt(to.slice(5));
 if($('period').innerHTML!==heading)$('period').innerHTML=heading;
 pts=items.map((e,i)=>({e,x:xOf(e.x),y:pos(e.x),ind:i,w:(focusRank[e.id]||e.rank*6)+(e===active?150:0)}));
 vis=pts.filter(p=>p.x>=margin-1&&p.x<=W-margin+1);
 let ct=vis.length;
 $('count').textContent=(W<=530&&n===10?from.slice(0,4)+' 年 · ':'')+ct+' 个事件'+(ct!==items.length?' / 共 '+items.length+' 个':'');
 let winters=winterLabels(),lines=choose(winters);
 const selected=new Set(lines.map(a=>a.p));
 pathLayer(c);
 c.save();c.globalCompositeOperation='lighter';
 for(const p of vis){
  let {x,y,e}=p;
  if(selected.has(p))continue;
  let big=majorEvent(e);dot(c,x,y,big?3.5:2.35,big?'#ffe7a6':'#c29654');
  if(big)blob(c,x,y,13,'255,172,51',.48)
 }
 hit=vis.slice().sort((a,b)=>+selected.has(b)-(+selected.has(a))||b.w-a.w);
 let s=winters.map(({e,label,x,y})=>'<button data-id="'+e.id+'" class="winter" aria-label="'+e.title+'" style="left:'+x+'px;top:'+y+'px"><i><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 1v22M3 6.8l18 10.4M3 17.2 21 6.8M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1 1-4M21 14l-4 1-1 4M3 14l4 1 1 4M21 10l-4-1-1-4"/></svg></i>'+label+'</button>').join('');
 for(const a of lines){
  const {p,yr,title,lead,side,size}=a,{e,x,y}=p;
  const g=c.createLinearGradient(x,y,a.anchorX,a.anchorY);g.addColorStop(0,'#ffe7abac');g.addColorStop(1,'#ffe7ab52');
  c.strokeStyle=g;c.beginPath();c.moveTo(x,y);
  if(e.id==='m12'&&z<1.25&&side>0&&a.anchorY-y>50)c.lineTo(x+16,y+24);
  c.lineTo(a.anchorX,a.anchorY);c.lineWidth=1;c.stroke();
  dot(c,a.anchorX,a.anchorY,1.65,'#e5c28b');
  const scale=hover===e.id||active===e?1.36:lens(e)?1.03:.84;
  glow(c,x,y,scale);
  c.lineWidth=1;c.strokeStyle='#ffce76bc';c.beginPath();c.arc(x,y,8.6*scale,0,2*PI);c.stroke();
  if(lens(e)){c.beginPath();c.arc(x,y,12.5*scale,0,2*PI);c.strokeStyle='#ffce763e';c.stroke()}
  s+='<button data-id="'+e.id+'" aria-label="'+esc(pretty(e.date)+' '+e.title)+'" class="point '+(e.rank>=6?'feature ':'')+(side>0?'below ':'')+(hover===e.id?'hot':'')+'" style="left:'+a.x+'px;top:'+a.y+'px">'+(size?plate(e,size):'')+'<span class="year">'+yr+'</span><strong>'+esc(title)+'</strong></button>';
 }
 if(!sector&&!major&&xOf(domain)<W&&items.length){
 let x=xOf(domain),y=pos(domain);
 blob(c,x,y,69,'255,166,55',.39);glow(c,x,y,1.23);
 for(let k=0;k<4;k++){
 c.save();c.translate(x,y);c.rotate(k*PI/2);let g=c.createLinearGradient(0,0,k%2?26:54,0);g.addColorStop(0,'#ffead7e0');g.addColorStop(1,'#ffa34a00');c.beginPath();c.moveTo(0,-1.5);c.lineTo(56,0);c.lineTo(0,1.5);c.fillStyle=g;c.fill();c.restore()}
 s+='<span class="pulse" style="left:'+x+'px;top:'+y+'px"></span>'
 }
 c.restore();under.innerHTML=s;
 $('zero').hidden=ct>0;
 $('less').disabled=t1-t0>=domain-.00001;$('more').disabled=t1-t0<=Math.min(minSpan,domain)+.000001;
 $('factor').textContent=+(domain*z).toFixed(domain*z>=10?0:1)+'×';
 $('window').style.left=(t0/domain*100)+'%';$('window').style.width=((t1-t0)/domain*100)+'%';
}
function drawMini(){
 let w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;
 let c=ctxFor(mini,w,h);
 let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#dab57570');g.addColorStop(1,'#bb8e470d');
 c.fillStyle='#12151c';c.fillRect(0,0,w,h);
 let curve=x=>h*(.02+1.18*trend.at(x/w*domain));
 let path=new Path2D();
 for(let i=0;i<w;i+=.75)path.lineTo(i,curve(i));path.lineTo(w,curve(w));
 c.lineWidth=1.2;c.strokeStyle='#dab16d9e';c.stroke(path);path.lineTo(w,h);path.lineTo(0,h);c.fillStyle=g;c.fill(path);
 for(let e of items){let x=e.x/domain*w,y=curve(x);c.fillStyle='#fac98033';c.fillRect(x,y,1,h-y);dot(c,x,y,majorEvent(e)?2:1.25,majorEvent(e)?'#edc484':'#c1a779')}
 let ticks='',last=-Infinity;
 let years=[1943,1950,1960,1970,1980,1990,2000,2010,2016,2020,2022,2025,parseInt(asof)];
 for(let y of new Set(years)){
 if(y>parseInt(asof))continue;
 let final=y===parseInt(asof)&&y!==1943,x=final?w:timeX(y)/domain*w;
 if(!final&&((x>0&&w-x<(w<600?67:80))||x-last<(w<600?58:68)))continue;
 last=x;
 ticks+='<span style="left:'+100*x/w+'%">'+y+'</span>';
 c.fillStyle='#bac2d024';c.fillRect(x,0,1,h)
 }
 $('ticks').innerHTML=ticks;
}
function resize(){
 W=graph.clientWidth;H=graph.clientHeight;margin=clamp(W*.055,26,116);inner=W-margin*2;
 background();drawMini();if(H>0)draw()
}
function update(){
 domain=Math.max(.012,timeX(year(asof)));
 items=records.filter(e=>e.stamp<=asof&&(!sector||fields[sector]===e.field)&&(!major||majorEvent(e)));
 $('keyOnly').setAttribute('aria-checked',major);
 $('timeLabel').textContent=asof===lastDate?'时间回溯':fmt(asof);
 $('time').classList.toggle('active',asof!==lastDate);
 $('chips').innerHTML=labels.map((s,i)=>'<button data-filter="'+i+'" class="'+(i===sector?'on':'')+'" aria-pressed="'+(i===sector)+'">'+icon(icons[i])+s+'</button>').join('');
 $('chips').children[sector].scrollIntoView({block:'nearest',inline:'nearest'});
 drawMini()
}
function range(a,b,smooth=false){
 cancelAnimationFrame(motion);tipOff();
 let size=clamp(b-a,Math.min(minSpan,domain),domain);
 a=clamp(a,0,domain-size);b=a+size;
 if(smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 let A=t0,B=t1,start=performance.now();
 const go=ts=>{let p=clamp((ts-start)/375),f=1-(1-p)**3;t0=mix(A,a,f);t1=mix(B,b,f);draw();if(p<1)motion=requestAnimationFrame(go)};
 motion=requestAnimationFrame(go)
 }else{t0=a;t1=b;requestDraw()}
}
function requestDraw(){if(!drawPending)drawPending=requestAnimationFrame(()=>{drawPending=0;draw()})}
function zoom(f,x=W/2){let u=clamp((x-margin)/inner),old=t1-t0,size=clamp(old/f,minSpan,domain);let a=t0+u*(old-size);range(a,a+size,true)}
function reset(){sector=0;major=false;asof=lastDate;active=null;update();range(0,domain,true)}
function filterRange(){
 update();let a=items[0]?.x,b=items.at(-1)?.x;
 if(fields[sector]==='数学'&&asof===lastDate){range(timeX(2023.7),domain,true);return}
 if(!items.length||(!major&&!sector)){range(0,domain,true);return}
 let half=Math.max((b-a)*.54,.017);range((a+b)/2-half,(a+b)/2+half,true)
}
$('chips').onclick=ev=>{let b=ev.target.closest('button');if(!b)return;sector=+b.dataset.filter;filterRange()};
$('keyOnly').onclick=()=>{major=!major;filterRange()};
$('clear').onclick=reset;$('home').onclick=reset;
$('less').onclick=()=>zoom(1/1.65);$('more').onclick=()=>zoom(1.7);
$('fit').onclick=$('factor').onclick=()=>range(0,domain,true);
$('now').onclick=()=>{
 asof=lastDate;update();let n=items.at(-1);if(!n){reset();return}
 const a=ymd(Math.max(1943,year(n.stamp)-90/365));
 const span=Math.max(.006,n.x-timeX(year(a)));
 range(n.x-span,n.x+span*.04,true);
 message('已展开'+(sector?labels[sector]:'')+'最近收录的事件')
};
function pick(x,y,el,loose){
 let btn=el?.closest('[data-id]');if(btn)return hit.find(a=>a.e.id===btn.dataset.id);
 let d=loose?25:15,res;
 for(let p of hit){let z=Math.hypot(x-p.x,y-p.y);if(z<d){d=z;res=p}}
 return res
}
function tipOff(){if(hover){$('tip').hidden=true;under.querySelector('.hot')?.classList.remove('hot');hover='';graph.style.cursor=''}}
function nearby(p){return vis.filter(q=>Math.hypot(q.x-p.x,q.y-p.y)<9).map(p=>p.e)}
function hoverAt(ev,x,y){
 const p=pick(x,y,ev.target,false);if(!p){tipOff();return}
 if(p.e.id===hover)return;
 tipOff();hover=p.e.id;graph.style.cursor='pointer';const e=p.e;
 under.querySelector('[data-id="'+e.id+'"]')?.classList.add('hot');
 if(ev.target.closest('button'))return;
 let tip=$('tip'),group=nearby(p);
 tip.innerHTML='<small>'+esc(fmt(e.date)+'  ·  '+e.field)+'</small>'+esc(e.title)+(group.length>1?' 等 '+group.length+' 项':'');tip.hidden=false;
 tip.style.left=clamp(x+12,12,W-tip.offsetWidth-12)+'px';tip.style.top=(y<100?y+28:y-30-tip.offsetHeight)+'px'
}
graph.addEventListener('wheel',ev=>{
 ev.preventDefault();let x=ev.clientX-graph.getBoundingClientRect().left;
 if(Math.abs(ev.deltaX)>Math.abs(ev.deltaY)||ev.shiftKey){let dt=(ev.deltaX||ev.deltaY)*(t1-t0)/inner;range(t0+dt,t1+dt)}
 else{let v=clamp((x-margin)/inner),f=clamp(ev.deltaY*(ev.deltaMode?18:1),-110,110),size=clamp((t1-t0)*Math.exp(.0035*f),minSpan,domain);let a=t0+v*(t1-t0-size);range(a,a+size)}
},{passive:false});
let fingers=new Map(),pinch;
graph.onpointerdown=ev=>{
 if(ev.button!==0)return;
 cancelAnimationFrame(motion);tipOff();let x=ev.clientX,y=ev.clientY-graph.getBoundingClientRect().top;
 fingers.set(ev.pointerId,x);
 if(fingers.size===2){
 let [l,r]=fingers.values();pinch={d:Math.max(Math.abs(r-l),12),u:uOf((l+r)/2),w:t1-t0};pan=null;
 }else pan={x,y,a:t0,b:t1,p:pick(x,y,ev.target,true),label:!!ev.target.closest('button')};
 graph.setPointerCapture(ev.pointerId)
};
graph.onpointermove=ev=>{
 const x=ev.clientX,y=ev.clientY-graph.getBoundingClientRect().top;
 if(fingers.has(ev.pointerId))fingers.set(ev.pointerId,x);
 if(pinch&&fingers.size>=2){let [l,r]=fingers.values(),v=((l+r)/2-margin)/inner;
 let size=clamp(pinch.w*pinch.d/Math.max(12,Math.abs(r-l)),minSpan,domain);
 range(pinch.u-v*size,pinch.u+(1-v)*size);return}
 if(!pan){if(ev.pointerType==='mouse')hoverAt(ev,x,y);return}
 if(Math.abs(x-pan.x)>4){pan.move=true;graph.classList.add('grab');let w=pan.b-pan.a;
 if(w>=domain-.000001){let dt=Math.abs(x-pan.x)/inner;w=domain*(1-clamp(dt,0,.6));let a=x<pan.x?domain-w:0;range(a,a+w)}
 else {let a=pan.a-(x-pan.x)/inner*w;range(a,a+w)}}
};
function release(ev){
 fingers.delete(ev.pointerId);if(!fingers.size)pinch=null;graph.classList.remove('grab');pan=null;
}
graph.onpointercancel=release;
graph.onpointerup=ev=>{
 let a=pan;release(ev);if(a&&!a.move&&a.p){
 let group=nearby(a.p);
 if(!a.label&&group.length>1)index('group',group);
 else detail(a.p.e)
 }
};
graph.onpointerleave=tipOff;
under.onclick=ev=>{let b=ev.target.closest('button');if(!ev.detail&&b)detail(byId.get(b.dataset.id))};
graph.ondblclick=ev=>{if(!ev.target.closest('button')&&!mode)zoom(2,ev.clientX)};
let drag;
map.onpointerdown=ev=>{
 if(ev.button!==0)return;
 cancelAnimationFrame(motion);
 let box=map.getBoundingClientRect(),x=(ev.clientX-box.left)/box.width*domain,part=ev.target.id;
 if(part==='overview'||part==='mini'||(part==='window'&&t1-t0>=domain-.00001)){let span=Math.min(t1-t0,domain*.32);range(x-span*.5,x+span*.5);part='window'}
 drag={sx:ev.clientX,a:t0,b:t1,w:box.width,part};
 map.setPointerCapture(ev.pointerId)
};
map.onpointermove=ev=>{
 if(!drag)return;let {a,b,sx,w,part}=drag,dt=(ev.clientX-sx)/w*domain;
 if(part==='start')range(clamp(a+dt,0,b-minSpan),b);
 else if(part==='end')range(a,clamp(b+dt,a+minSpan,domain));
 else range(a+dt,b+dt)
};
map.onpointerup=map.onpointercancel=()=>drag=null;

const tray=$('tray'),panel=$('panel');
function openPanel(type,heading,body,footer='',tools=''){
 if(typeof clearStudio==='function')clearStudio();
 if(!mode)focusBefore=document.activeElement;
 mode=type;tipOff();tray.hidden=false;
 document.querySelector('main').inert=true;document.querySelector('header').inert=true;
 panel.className=type==='feed'?'newsPanel':['archive','search','group','faves','since'].includes(type)?'wide':'';
 panel.innerHTML='<div class="phead">'+(backTo&&type==='detail'?'<button id="back" class="iconbtn" aria-label="返回列表">'+icon('prev')+'</button>':'')+'<h2 id="panelTitle">'+heading+'</h2>'+(type==='detail'?'<button id="star" class="iconbtn" aria-label="收藏事件" title="收藏事件"></button>':'')+'<button id="close" title="关闭" aria-label="关闭" class="iconbtn">'+icon('close')+'</button></div>'+tools+'<div class="pbody">'+body+'</div>'+(footer?'<div class="bar">'+footer+'</div>':'');
 $('close').onclick=closePanel;
 $('close').focus({preventScroll:true});
}
function closePanel(){
 if(typeof clearStudio==='function')clearStudio();
 mode='';active=null;backTo=null;tray.hidden=true;panel.innerHTML='';document.querySelector('main').inert=false;document.querySelector('header').inert=false;
 if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});
 else graph.focus({preventScroll:true});requestDraw()
}
tray.querySelector('.shade').onclick=closePanel;
const aliases={a0:'神经元 MP McCulloch Pitts',a2:'Turing 图灵机 模仿游戏',a4:'Dartmouth',a7:'perceptron',a14:'寒冬',a17:'BP Hinton',a25:'Deep Blue Kasparov',a30:'深度学习 ImageNet Hinton',a38:'注意力 谷歌',a37:'围棋 阿尔法狗 李世石',a58:'GPT-3.5 聊天机器人',g2:'IMO 金牌 数学',b0:'深度求索 R1'};
function entries(arr){
 return arr.map(e=>'<button class="record" data-rec="'+e.id+'"><span class="date">'+fmt(e.date)+'</span><div><strong>'+esc(e.title)+'</strong><small>'+esc((e.local?'个人 · ':'')+e.field+' · '+e.by)+'</small></div>'+(saved.has(e.id)?icon('save',true):majorEvent(e)?icon('star'):'')+'</button>').join('')
}
function index(type='archive',arr=null,term='',desc=true,scroll=0,since='',mathOnly=false){
 active=null;backTo=null;
 let data=arr|| (type==='faves'?records.filter(e=>saved.has(e.id)):items);
 let names={archive:'事件索引',search:'搜索事件',faves:'我的收藏',group:'邻近事件',since:fmt(since)+' 之后'};
 let tools='<div class="tools"><label class="input">'+icon('search')+'<input id="q" type="search" autocomplete="off" placeholder="搜索年份、事件、人物或机构" aria-label="搜索"></label><div class="sub"><span id="total"></span><button id="order" class="gold"></button></div></div>';
 const after=type==='since',mathCount=after?data.filter(e=>e.field==='数学').length:0;
 const compareTools=after?'<button id="showSpan" class="solid">'+icon('curve')+'在时间线上看</button>'+(mathCount&&mathCount<data.length?'<button id="mathOnly" class="outline"></button>':''):'';
 openPanel(type,names[type],'',type==='archive'?'<button id="newEvent" class="solid">'+icon('plus')+'添加事件</button><button class="outline" id="import">导入</button><input id="jsonFile" type="file" accept=".json" hidden>'+(custom.length?'<button class="outline" id="export">导出个人记录</button>':''):compareTools,tools);
 if(type==='archive')manage();
 let body=panel.querySelector('.pbody'),q=$('q');q.value=term;
 function list(){
 let query=q.value.trim().toLowerCase().split(/\s+/),norm=s=>s.toLowerCase().replace(/[- .·]/g,'');
 let results=data.filter(e=>{
 if(mathOnly&&e.field!=='数学')return false;
 const s=norm([e.date,e.title,e.by,e.field,e.summary,aliases[e.id]||''].join(' '));
 return query.every(k=>s.includes(norm(k)))});
 if(desc)results.reverse();
 if(after&&$('mathOnly')){$('mathOnly').textContent=mathOnly?'全部领域':'只看数学 · '+mathCount;$('mathOnly').setAttribute('aria-pressed',mathOnly)}
 $('total').textContent=after?(mathOnly?'数学':'全部领域')+' · '+results.length+' 个事件':(['archive','search'].includes(type)?(sector?labels[sector]:'全部领域')+(major?' · 重大':'')+(asof!==lastDate?' · 回溯':'')+' · ':'')+results.length+' 个事件';
 $('order').textContent=desc?'从新到旧':'从旧到新';
 body.innerHTML=entries(results)||'<div class="empty"><div class="picto">'+icon(type==='faves'?'save':'search')+'</div>'+(type==='faves'&&!data.length?'<h3>收藏感兴趣的节点</h3><p>在详情页点击书签，收藏会保存在当前浏览器。</p><button class="outline" id="goindex">浏览事件索引</button>':'<h3>没有找到相关事件</h3><p>试试其他关键词，或查看全部领域。</p><button class="outline" id="goindex">清除筛选</button>')+'</div>';
 if($('goindex'))$('goindex').onclick=()=>{reset();index('archive')};
 body.scrollTop=0;
 body.onclick=ev=>{let b=ev.target.closest('[data-rec]');if(!b)return;let old=body.scrollTop;
 backTo=()=>index(type,arr,q.value,desc,old,since,mathOnly);
 detail(byId.get(b.dataset.rec),results)}
 }
 if(after){
 if($('mathOnly'))$('mathOnly').onclick=()=>{mathOnly=!mathOnly;list()};
 $('showSpan').onclick=()=>{closePanel();asof=lastDate;sector=mathOnly?fields.indexOf('数学'):0;active=null;major=false;update();range(timeX(year(since)+.5/366),domain,true)}
 }
 $('order').onclick=()=>{desc=!desc;list()};q.oninput=list;list();body.scrollTop=scroll;if(type==='search')q.focus()
}
function bookmark(e){
 const b=$('star'),on=saved.has(e.id);b.innerHTML=icon('save',on);b.classList.toggle('gold',on);
 b.setAttribute('aria-pressed',on);b.title=on?'取消收藏':'收藏事件';b.onclick=()=>{
 if(on)saved.delete(e.id);else saved.add(e.id);
 let ok=true;try{localStorage.setItem('ait.saved',JSON.stringify([...saved]))}catch{ok=false}
 $('savedCount').textContent=saved.size||'';bookmark(e);message(ok?(on?'已取消收藏':'已加入收藏'):'浏览器限制存储，本次有效')
 }
}
function locate(e,animate=true){
 if(!items.includes(e)){sector=0;asof=lastDate;major=false;update()}
 let half=clamp(Math.min(t1-t0,.30)*.5,minSpan*.5,Math.max(.005,(1-e.x)*.36));
 if(e.x>.91)half=Math.min(.012,half);
 range(e.x-half,e.x+half,animate)
}
function detail(e,seq=items){
 active=e;
 let idx=seq.indexOf(e);
 const url=esc(e.url),savedLink='<a href="'+url+'" target="_blank" rel="noopener noreferrer" class="source">'+icon('link')+'查看来源 · '+esc(e.source)+'</a>';
 let same=records.filter(a=>a.date===e.date&&a!==e&&a.stamp<=asof);
 let rel=records.filter(a=>a.field===e.field&&a!==e&&a.date!==e.date&&a.stamp<=asof).sort((a,b)=>Math.abs(e.x-a.x)-Math.abs(e.x-b.x)).slice(0,3);
 openPanel('detail','事件详情','<div class="heroArt">'+plate(e)+'</div><span class="overline">'+pretty(e.date)+'　/　'+e.field+(majorEvent(e)?'　/　重大事件':'')+'</span><h3>'+esc(e.title)+'</h3><div class="sub">'+esc(e.by)+'</div><p>'+esc(e.summary)+'</p>'+savedLink+(e.local?'<button class="outline fullwidth" id="editEvent">编辑个人事件</button>':'')+(same.length?'<div class="subhead">同期事件</div>'+entries(same):'')+(rel.length?'<div class="subhead">同领域探索</div>'+entries(rel):''),'<button id="before" class="outline" '+(idx<=0?'disabled':'')+'>'+icon('prev')+'上一条</button><button id="loc" class="solid">'+icon('target')+'定位</button><button id="after" class="outline" '+(idx<0||idx>=seq.length-1?'disabled':'')+'>下一条'+icon('next')+'</button>');
 if(typeof linkStory==='function')linkStory(e);
 if($('back'))$('back').onclick=backTo;
 $('before').onclick=()=>detail(seq[idx-1],seq);
 $('after').onclick=()=>detail(seq[idx+1],seq);
 $('loc').onclick=()=>{closePanel();active=e;locate(e);message('已定位到 '+e.title)};
 panel.querySelector('.pbody').onclick=ev=>{let btn=ev.target.closest('[data-rec]');if(btn)detail(byId.get(btn.dataset.rec),records.filter(a=>a.stamp<=asof))};
 if(e.local)$('editEvent').onclick=()=>edit(e);
 bookmark(e)
}
const eventsAfter=s=>records.filter(e=>e.stamp>s);
function timePanel(){
 let dates=[['1956-09-01','达特茅斯会议之后'],['1997-05-11','深蓝击败棋王'],['2016-03-15','人机围棋对决之后'],['2022-11-29','ChatGPT 发布前夜'],['2024-12-31','2024 年末'],['2026-10-18','重看十月的前沿']];
 openPanel('time','时间回溯','<h3>回到过去的某一天</h3><p>选择日期，看看当时已有哪些成果，或单独浏览那之后的进展。</p><form id="dateForm"><label class="input">'+icon('history')+'<input id="when" type="date" min="1943-12-01" max="'+lastDate+'" required value="'+(asof===lastDate?'2026-10-18':asof)+'" aria-label="截止日期"></label><button class="solid fullwidth">回到这一天</button><button id="afterDay" type="button" class="outline fullwidth"></button></form><div class="dategrid">'+dates.map(([ds,t])=>'<button data-day="'+ds+'"><span>'+fmt(ds)+'</span>'+t+'</button>').join('')+'</div><p class="sub">部分早期记录仅精确到年或月。回溯按收录事件的发生日期截取，简介可能含有后来的研究背景。</p>','<button class="outline" id="present">回到最新收录日期</button>');
 function set(s){asof=s;sector=0;major=false;closePanel();update();range(0,domain);message(s===lastDate?'已返回最新记录':'时间线截至 '+fmt(s))}
 const when=$('when'),after=$('afterDay');
 function syncCount(){const n=when.value&&when.validity.valid?eventsAfter(when.value).length:0;after.disabled=!n;after.textContent=n?'查看此后的 '+n+' 个事件':'此后暂无收录事件'}
 when.oninput=syncCount;syncCount();
 after.onclick=()=>{
 const s=when.value;if(!when.reportValidity())return;
 const group=eventsAfter(s);if(!group.length)return;
 asof=lastDate;sector=0;major=false;update();range(timeX(year(s)+.5/366),domain);
 index('since',group,'',false,0,s)
 };
 $('dateForm').onsubmit=ev=>{ev.preventDefault();set($('when').value)};
 panel.querySelectorAll('[data-day]').forEach(b=>b.onclick=()=>set(b.dataset.day));$('present').onclick=()=>set(lastDate)
}
function info(){
 openPanel('info','探索指南','<div class="overline">AI TIMELINE　 /　'+fmt(cutoff)+'</div><h3>读一条生长的时间线</h3><p>从人工神经元出发，看看模型、科学和数学研究如何相互推动。当前版本收录 '+baseEvents.length+' 项公开事件，时间范围截至 '+pretty(cutoff)+'。</p><div class="subhead">自由探索</div><p>滚动鼠标或双指捏合来缩放。拖动曲线平移，底部的两个金色把手可以框选年代。点击光点或插图读详情，点「全景」查看完整时间范围。</p><div class="subhead">金线与光点</div><p>横轴按分段时间显示，越接近当代，给每一年留出的空间越多。两段下坡对应两次 AI 寒冬。2022 年后，金线随收录事件累积，按指数形态加速上扬。批量发布按一次事件计。曲线用于呈现历史脉络，斜率无法衡量 AI 能力的增长速度。亮点代表事件，索引中的四角星标记编辑选出的重大事件。</p><div class="subhead">资料与边界</div><p>主时间线由人工选录。前沿动态每 4 小时尝试抓取公开来源，按原文展示。自动分类可能有误，未经公开收录的消息不会改变历史曲线。研究稿、形式化证明与学界评审的范围不同，可通过每项的来源链接核查。仅标明年份或月份的事件按相应时段的首日排列。插图为 AI 创作的示意画。</p><div class="sub">早期时间与出处参考 <a href="https://github.com/Nyarlathoteppppp/video-claude/blob/main/ai_history/milestones.csv" target="_blank" rel="noopener">Nyarlathoteppppp / video-claude</a>，按 <a href="LICENSE-data.txt" target="_blank" rel="noopener">MIT 许可</a>整理。收藏和个人事件只保存在当前浏览器。打开「事件索引」即可添加事件，也可导出或导入个人记录。</div><div class="subhead">键盘</div><p class="sub">/ 搜索　　+ 或 − 缩放　　← → 平移<br>0 全景　　Esc 关闭面板</p>','<button id="got" class="solid">继续探索</button>');
 $('got').onclick=closePanel
}
$('find').onclick=()=>index('search');$('faves').onclick=()=>index('faves');
$('timeline').onclick=()=>{if(mode)closePanel();range(0,domain,true)};
$('archive').onclick=()=>index();$('info').onclick=info;$('time').onclick=timePanel;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{message('浏览器限制全屏，可尝试按 F11')}};
document.onkeydown=ev=>{
 if(ev.metaKey||ev.ctrlKey||ev.altKey)return;
 if(mode){
 if(ev.key==='Escape'){ev.preventDefault();if(backTo&&mode==='detail')backTo();else closePanel()}
 if(ev.key==='Tab'){
 const n=[...panel.querySelectorAll('button:not(:disabled),input,textarea,select,summary,a')].filter(el=>el.getClientRects().length),l=n.at(-1),f=n[0];
 if(ev.shiftKey&&document.activeElement===f){ev.preventDefault();l.focus()}else if(!ev.shiftKey&&document.activeElement===l){ev.preventDefault();f.focus()}
 }return
 }
 if(ev.key==='/'){ev.preventDefault();index('search')}
 if(ev.key==='+'||ev.key==='=')zoom(1.7);
 if(ev.key==='-')zoom(1/1.7);
 if(ev.key==='0')range(0,domain,true);
 if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){let v=(ev.key==='ArrowLeft'?-1:1)*(t1-t0)*.18;range(t0+v,t1+v,true)}
};
const baseEvents=records.slice(),baseEras=eras.map(x=>x.slice()),extraKey='ait.entries.1';
let custom=[];
function today(){let d=new Date();return [d.getFullYear(),('0'+(1+d.getMonth())).slice(-2),('0'+d.getDate()).slice(-2)].join('-')}
const limitDate=()=>[today(),cutoff].sort().at(-1);
function validRow(e){
 const {id,title,by,field,summary,date,url}=e, m=fields.indexOf(field);
 if(![title,by,summary,url,id,date].every(v=>typeof v==='string'&&v.trim())||!/^u[a-f0-9]{6,40}$/.test(id)||m<1||title.length>40||summary.length>600||by.length>80||url.length>1600||!/^\d{4}-\d\d-\d\d$/.test(date)||date<'1943-12-01'||date>limitDate()||new Date(date+'T00:00:00Z').toISOString().slice(0,10)!==date)throw Error('记录格式或日期有误');
 let u;try{u=new URL(url)}catch{throw Error('请填写完整的网址')}
 if(u.protocol!=='https:'||u.username||u.password)throw Error('来源需使用 HTTPS 链接');
 return {id,title:title.trim(),by:by.trim(),field,summary:summary.trim(),date,url:u.href,rank:e.rank===7?7:4,source:u.hostname,art:[0,0,7,12,9,16,3,10][m],local:true}
}
function rebuild(){
 lastDate=custom.reduce((m,e)=>e.date>m?e.date:m,cutoff);
 const extra=year(lastDate)-year(firstEdition),factor=1/(1+Math.min(.72,extra*.085));
 eras.splice(0,eras.length,...baseEras.map(([y,x])=>[y,x*factor]));
 if(extra>0)eras.push([year(lastDate),1]);
 records.splice(0,records.length,...baseEvents,...custom);
 byId.clear();
 for(let e of records){e.stamp=e.local?e.date:e.stamp;e.x=timeX(year(e.stamp));byId.set(e.id,e)}
 records.sort((a,b)=>a.x-b.x);trend=buildTrend();asof=lastDate
}
function saveRows(data){
 let clean=data.map(validRow);
 if(new Set(clean.map(e=>e.id)).size!==clean.length)throw Error('重复的编号');
 try{localStorage.setItem(extraKey,JSON.stringify(clean))}catch{throw Error('浏览器无法保存，请检查本地存储权限')}
 custom=clean;rebuild();sector=0;major=false;active=null;update();range(0,1)
}
function exportLocal(){
 const file=new Blob([JSON.stringify(custom,null,2)],{type:'application/json'});
 const link=document.createElement('a');link.download='AI发展史-个人事件-'+limitDate()+'.json';link.href=URL.createObjectURL(file);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
function edit(e=null,draft=null){
 backTo=null;
 openPanel('edit',e?'编辑个人事件':'添加个人事件',
 '<form id="eventForm" class="editor"><label>事件名称<input name="title" maxlength="40" required placeholder="简短描述这次突破"></label><div class="pair"><label>公开日期<input type="date" name="date" min="1943-12-01" max="'+limitDate()+'" required></label><label>所属领域<select name="field">'+fields.slice(1).map((s,i)=>'<option value="'+s+'">'+labels[i+1]+'</option>').join('')+'</select></label></div><label>人物或机构<input name="by" required maxlength="80"></label><label>事件简介<textarea name="summary" required maxlength="600" rows="4" placeholder="发生了什么？哪些结论仍在核查？"></textarea></label><label>原始来源<input type="url" required name="url" placeholder="https://" maxlength="1600"></label><label class="flag"><input type="checkbox" name="featured">标为重大事件</label><div class="sub">仅保存在当前浏览器。可在「事件索引」导出个人记录，备份后可在其他设备导入。</div><button class="solid fullwidth">保存到时间线</button></form>',
 '<button id="returnList" class="outline">返回索引</button>'+(e?'<button class="outline" id="remove">移除此条</button>':''));
 const f=$('eventForm');
 const prefill=e||draft;
 for(let key of ['title','by','summary','url','date','field'])f.elements[key].value=prefill?prefill[key]:key==='date'?limitDate():key==='field'?fields[sector||2]:'';
 f.elements.featured.checked=e?.rank===7;
 $('returnList').onclick=()=>index();
 if(draft){
    $('returnList').textContent='返回前沿动态';
    $('returnList').onclick=showFeed;
    if(!draft.title)f.elements.title.placeholder='请输入 40 字以内的标题';
 }
 if(e)$('remove').onclick=()=>{
 if(!confirm('从当前浏览器移除这条个人事件？'))return;
 try{saveRows(custom.filter(r=>r.id!==e.id));saved.delete(e.id);localStorage.setItem('ait.saved',JSON.stringify([...saved]));restore();index();message('个人事件已移除')}catch(err){message(err.message)}
 };
 f.onsubmit=ev=>{
 ev.preventDefault();
 try{
 let val=validRow({...Object.fromEntries(new FormData(f)),id:e?.id||'u'+Date.now().toString(16),rank:f.elements.featured.checked?7:4});
 if(records.some(a=>a.id!==val.id&&a.date===val.date&&a.title===val.title))throw Error('同一天已收录此事件');
 saveRows([...custom.filter(a=>a.id!==val.id),val]);
 closePanel();active=byId.get(val.id);locate(active);message('已保存在当前浏览器')
 }catch(err){message(err.message)}
 }
}
function manage(){
 $('newEvent').onclick=()=>edit();
 if($('export'))$('export').onclick=exportLocal;
 $('import').onclick=()=>$('jsonFile').click();
 $('jsonFile').onchange=async ev=>{
 let file=ev.target.files[0];if(!file)return;
 try{
 if(file.size>2e6)throw Error();
 let arr=JSON.parse(await file.text());
 if(!Array.isArray(arr)||arr.length>1200)throw Error();
 let rows=custom.slice();
 for(let v of arr){let e=validRow(v);if(!rows.some(r=>r.id===e.id)&&!records.some(r=>r.title===e.title&&r.date===e.date))rows.push(e)}
 let n=rows.length-custom.length;
 if(n===0){message('没有新的个人事件');return}
 if(!confirm('已检查格式。将 '+n+' 条新事件存入当前浏览器，保留已有记录？'))return;
 saveRows(rows);index();message('已导入 '+n+' 条事件')
 }catch{message('无法导入，请使用本站导出的个人事件 JSON 文件')}
 finally{ev.target.value=''}
 }
}
try{custom=JSON.parse(localStorage.getItem(extraKey)||'[]').map(validRow)}catch{custom=[]}
rebuild()

window.addEventListener('resize',resize);restore();update();resize();

// The feed and the reviewed collection share the same snapshot, including offline.
const actionsURL='https://github.com/andypolaris-star/ai-chronicle/actions/workflows/chronicle.yml';
const viewState={tab:'updates',q:'',field:'',limit:20,scroll:0};
const localEdition=location.protocol==='file:'||!document.querySelector('script[src]');
const checkedAt=s=>s?new Date(s).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',month:'2-digit',day:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}):'还未成功';
function health(){
 const n=bulletin.sources.filter(s=>s.ok).length,total=bulletin.sources.length;
 const overdue=!bulletin.lastOK||Date.now()-Date.parse(bulletin.lastOK)>12*3600*1000;
 const label=localEdition?'离线快照':overdue?'更新延迟':n<total?'部分延迟':'定时更新';
 return {n,total,label,warn:overdue||n<total||localEdition}
}
function feedIndicator(){
 const {label,warn}=health();
 $('frontier').classList.toggle('lag',warn);
 $('frontier').title='前沿动态 · '+label+' · '+checkedAt(bulletin.checked)+' 北京时间';
}
feedIndicator();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)feedIndicator()});
$('frontier').onclick=()=>{viewState.scroll=0;showFeed()};
function sourceList(){
 const {n,total,label,warn}=health();
 const at=checkedAt(bulletin.checked);
 const about=localEdition?'离线版展示打包时的内容。联网后可打开线上版查看更新。':
 '计划每 4 小时检查。下列日期分别是最近成功读取和本次匹配材料中最新的来源日期。首次比对后开始记载内容变化。';
 return '<details class="feedHealth"><summary><span class="led '+(warn?'amber':'')+'"></span>'+label+' · '+at+'<span>'+n+'/'+total+' 个来源 '+icon('down')+'</span></summary>'+
 '<div class="healthBody"><p>'+about+'<br>机构按来源日期，模型按建仓日，预印本按公告日，GitHub 和 MIT 核验页按 UTC 更新日。通常保留 60 天的有限样本，固定核验页保留最新状态。</p>'+
 bulletin.sources.map(s=>'<div><a target="_blank" rel="noopener noreferrer" href="'+esc(s.url)+'">'+esc(s.name)+'</a><span class="'+(s.ok?'passed':'delayed')+'">'+(s.ok?'读取成功':'读取延迟')+' · '+(s.lastOK?checkedAt(s.lastOK):'暂无成功记录')+'<small>最近材料　'+(s.latest?fmt(s.latest):'暂无匹配')+(s.changed?'<br>检测到变化　'+checkedAt(s.changed):'')+'</small></span></div>').join('')+
 '<p>采集状态反映来源能否读取。机构公告、模型仓库和预印本均需查看原文判断。公开收录由站长决定。</p></div></details>'
}
function sameAddress(a,b){return a.replace(/\/$/,'')===b.replace(/\/$/,'')}
function feedCard(r){
 const savedRow=records.find(e=>sameAddress(e.url,r.url));
 const note=r.summary?'<p>'+esc(r.summary)+'</p>':'';
 const tag=r.kind==='预印本'?'paper':r.kind==='模型更新'||r.kind==='模型仓库'?'model':'';
 const topicKey=feedTopic(r);
 const track=topicKey?'<button class="follow" data-follow="'+topicKey+'">'+icon('branch')+'追踪进度</button>':'';
 const add=savedRow?'<button data-goto="'+savedRow.id+'">'+icon('check')+(savedRow.local?'在我的时间线':r.kind==='独立核验'&&savedRow.date!==r.date?'关联旧记录':'已公开收录')+'</button>':
 '<button data-personal="'+r.id+'">'+icon('plus')+'个人收录</button>';
 return '<article class="story"><div class="meta"><span class="sourceType '+tag+'">'+esc(r.kind)+'</span><span>'+esc(r.source)+' · '+esc(r.field)+'</span>'+
 '<time datetime="'+esc(r.date)+'">'+fmt(r.date)+'</time></div>'+
 '<h3><a rel="noopener noreferrer" target="_blank" href="'+esc(r.url)+'">'+esc(r.title)+'</a></h3>'+
 (r.kind==='预印本'?'<div class="authors">'+esc(r.by)+'</div>':'')+note+
 '<div class="newsOps"><a rel="noopener noreferrer" target="_blank" href="'+esc(r.url)+'">原文 '+icon('link')+'</a>'+track+add+
 '<button data-copy="'+r.id+'" title="复制编号，用于站长收录" aria-label="复制动态编号 '+r.id+'">'+icon('copy')+'<span>'+r.id+'</span></button></div></article>'
}
function filterFeed(items,state){
 const terms=state.q.trim().toLowerCase().split(/\s+/);
 return items.filter(r=>{
   if(state.tab==='papers'&&r.kind!=='预印本'||state.tab==='updates'&&r.kind==='预印本')return false;
   if(state.tab==='research'&&!['研究仓库','独立核验','期刊动态'].includes(r.kind))return false;
   if(state.channel&&r.channel!==state.channel)return false;
   if(state.tab==='models'&&!['模型更新','模型仓库'].includes(r.kind))return false;
   if(state.field&&r.field!==state.field)return false;
   const text=[r.title,r.source,r.by,r.summary,r.kind,r.field,r.date,r.id].join(' ').toLowerCase();
   return terms.every(w=>text.includes(w))
 })
}
function showFeed(){
 backTo=null;feedIndicator();
 const tabs=[['updates','动态'],['research','科研追踪'],['models','模型'],['papers','预印本'],['all','全部']];
 const tools='<div class="newsTools"><div class="newsTabs">'+tabs.map(([value,name])=>'<button data-topic="'+value+'">'+name+'</button>').join('')+'</div>'+
 '<div class="newsFilters"><label class="input">'+icon('search')+'<input type="search" id="newsQuery" placeholder="搜标题、机构或编号" aria-label="搜索动态"></label>'+
 '<select id="newsField" aria-label="按动态领域筛选"><option value="">全部领域</option>'+fields.slice(1).concat(['综合']).map(s=>'<option>'+s+'</option>').join('')+'</select>'+
 '<select id="newsChannel" aria-label="筛选来源"><option value="">全部来源</option>'+bulletin.sources.map(s=>'<option value="'+esc(s.key)+'">'+esc(s.name)+'</option>').join('')+'</select></div></div>';
 const footer='<div class="newsFoot"><span id="found" aria-live="polite"></span>'+
 (localEdition?'<a href="https://andypolaris-star.github.io/ai-chronicle/" target="_blank" rel="noopener noreferrer">线上版</a>':
 '<a href="offline.html" download="AI发展史-离线版.html">下载离线版</a>')+
 '<button id="owner">站长收录 '+icon('next')+'</button></div>';
 openPanel('feed','前沿动态',sourceList()+'<div id="newsList"></div>',footer,tools);
 const body=panel.querySelector('.pbody'),list=$('newsList'),query=$('newsQuery'),selector=$('newsField');
 const buttons=panel.querySelectorAll('[data-topic]');
 const channel=$('newsChannel');
 query.value=viewState.q;selector.value=viewState.field;channel.value=viewState.channel||'';
 channel.onchange=()=>{viewState.channel=channel.value;viewState.tab='all';render()};
 function render(reset=true){
    if(reset){viewState.scroll=0;viewState.limit=20}
    buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.topic===viewState.tab));
    const result=filterFeed(bulletin.items,viewState);
    $('found').textContent=result.length+' 条动态';
    list.innerHTML=result.slice(0,viewState.limit).map(feedCard).join('')||
      '<div class="empty"><h3>没有匹配的动态</h3><p>可切换来源类型或清空搜索。</p><button id="newsReset" class="outline">查看全部动态</button></div>';
    if(result.length>viewState.limit)list.insertAdjacentHTML('beforeend','<button class="outline fullwidth" id="newsMore">继续浏览 · 还有 '+(result.length-viewState.limit)+' 条</button>');
    body.scrollTop=viewState.scroll;
 }
 buttons.forEach(b=>b.onclick=()=>{viewState.tab=b.dataset.topic;channel.value=viewState.channel='';render()});
 query.oninput=()=>{viewState.q=query.value;render()};
 selector.onchange=()=>{viewState.field=selector.value;render()};
 list.onclick=async ev=>{
   const b=ev.target.closest('button');if(!b)return;
   viewState.scroll=body.scrollTop;
   if(b.id==='newsMore'){viewState.limit+=20;render(false);return}
   if(b.dataset.follow){studioTopic(b.dataset.follow);return}
    if(b.id==='newsReset'){viewState.tab='all';channel.value=viewState.channel='';selector.value=query.value=viewState.q=viewState.field='';render();return}
   if(b.dataset.copy){
      try{await navigator.clipboard.writeText(b.dataset.copy);message('已复制动态编号 '+b.dataset.copy)}
      catch{window.prompt('复制动态编号',b.dataset.copy)}
      return
   }
   if(b.dataset.goto){
      const e=byId.get(b.dataset.goto);closePanel();active=e;locate(e);backTo=showFeed;detail(e);return
   }
   const r=bulletin.items.find(x=>x.id===b.dataset.personal);
   if(r)edit(null,{...r,title:r.title.length>40?'':r.title,field:fields.includes(r.field)?r.field:'模型'});
 };
 $('owner').onclick=()=>{
   viewState.scroll=body.scrollTop;
   openPanel('admin','公开收录','<div class="overline">GITHUB ACTIONS</div><h3>审核后加入历史</h3>'+
    '<p>个人收录只保存在本机。要修改所有人看到的时间线，需要仓库写入权限。</p>'+
    '<p>1. 先阅读原文，点击动态右下角的编号复制。<br>2. 打开下方管理页，选择 Run workflow。<br>3. 选择「普通收录」或「重大收录」，粘贴编号，填写简短中文标题与简介后运行。</p>'+
    '<p class="sub">运行成功后刷新网页。原始链接和日期会自动带入。再次使用同一编号可修改，选择「撤下或恢复」可取消收录。请勿在公开任务中填写私人信息。</p>'+
    '<a target="_blank" rel="noopener noreferrer" class="source" href="'+actionsURL+'">'+icon('link')+'打开 GitHub 管理页</a>',
    '<button class="outline" id="feedBack">返回前沿动态</button>');
   $('feedBack').onclick=showFeed
 };
 render(false)
}

