/* 这个文件做三件事：按真实数据画图（Spot、地图），放照片，切换中英文。
   页面之间的切换写在 index.html 最后。 */
{
const $=(s,r=document)=>r.querySelector(s),NS='http://www.w3.org/2000/svg';
const el=(n,a={},p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e};
const set=(e,a)=>{for(const k in a)e.setAttribute(k,a[k])};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const i16=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Int16Array(u.buffer)};
const zh=()=>document.documentElement.lang!=='en',t=(a,b)=>zh()?a:b;
const redraw=[];                                   // 切换语言时要重写的文字
const line=q=>'M'+q.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L');
const seen=(e,f)=>{const o=new IntersectionObserver(x=>{if(x[0].isIntersecting){o.disconnect();f()}},{threshold:.4});o.observe(e)};

/* 播放条：按钮、滑块、时间 */
function player({btn,bar,out,max,secs,draw,label}){
  let v=+bar.value,on=false,last=0;
  const paint=()=>{bar.value=v;draw(v);out.textContent=label(v);bar.setAttribute('aria-valuetext',label(v))};
  const stop=()=>{on=false;btn.classList.remove('on')};
  const tick=now=>{if(!on)return;v=Math.min(max,v+Math.max(0,now-last)/1000*max/secs);last=now;paint();v>=max?stop():requestAnimationFrame(tick)};
  const play=(from=v>=max?0:v)=>{v=from;on=true;btn.classList.add('on');last=performance.now();paint();requestAnimationFrame(tick)};
  btn.addEventListener('click',()=>on?stop():play());
  bar.addEventListener('input',()=>{stop();v=+bar.value;paint()});
  redraw.push(paint);paint();
  return{play,set v(x){stop();v=x;paint()}};
}

/* ---- Spot：一次真实仿真记录 ---- */
{
const S=DATA.spot,[N,K]=S.shape,A=i16(S.b64),X=v=>(v+4.3)*100,Y=v=>(6.7-v)*100,svg=$('#lab');
const g=(k,c)=>A[k*K+c]/1000,at=(u,c)=>{const a=Math.floor(u),b=Math.min(N-1,a+1),f=u-a;let p=g(a,c),q=g(b,c);if(c===2){while(q-p>Math.PI)q-=2*Math.PI;while(p-q>Math.PI)q+=2*Math.PI}return p+(q-p)*f};
const img=el('image',{class:'scan',x:0,y:0,width:1260,height:1490},svg),load=()=>img.setAttribute('href','assets/lab-scan.webp');   // 点云图较大，打开这一页才下载
if($('#spot').classList.contains('on'))load();else addEventListener('view',e=>{if(e.detail==='spot')load()});
const ref=[],way=[];for(let k=0;k<N;k++){way.push([X(g(k,0)),Y(g(k,1))]);if(k%6===0||k===N-1)ref.push([X(g(k,0)-g(k,17)),Y(g(k,1)-g(k,18))])}
el('path',{d:line(ref),class:'s-ref'},svg);const done=el('path',{class:'s-way'},svg);
const mark=(p,dx,dy,a,b)=>{el('circle',{cx:p[0],cy:p[1],r:8,class:'s-dot'},svg);const x=el('text',{x:p[0]+dx,y:p[1]+dy},svg),f=()=>x.textContent=t(a,b);f();redraw.push(f)};
mark(way[0],20,-16,'起点','Start');mark([X(2.25),Y(-2.5)],-30,88,'终点','Goal');
const obs=[0,1,2].map(()=>{const w=el('g',{},svg);return{l:el('path',{class:'s-aim'},w),e:el('circle',{r:17,class:'s-end'},w),c:el('circle',{r:19,class:'s-ob'},w)}});
const dog=el('g',{class:'s-dog'},svg);el('rect',{x:-52,y:-25,width:104,height:50,rx:13},dog);el('path',{d:'M14 -11L28 0L14 11'},dog);
const gap=el('g',{class:'s-gap'},svg),gl=el('path',{},gap),gt=el('text',{},gap);
const draw=u=>{
  const x=at(u,0),y=at(u,1),th=at(u,2);dog.setAttribute('transform',`translate(${X(x).toFixed(1)} ${Y(y).toFixed(1)}) rotate(${(-th*57.2958).toFixed(1)})`);
  done.setAttribute('d',line([...way.slice(0,Math.floor(u)+1),[X(x),Y(y)]]));
  let best=[9];obs.forEach((o,i)=>{const c=3+i*4,p=[at(u,c),at(u,c+1)],e=[p[0]+at(u,c+2)*5,p[1]+at(u,c+3)*5];
    set(o.c,{cx:X(p[0]),cy:Y(p[1])});set(o.e,{cx:X(e[0]),cy:Y(e[1])});o.l.setAttribute('d',line([[X(p[0]),Y(p[1])],[X(e[0]),Y(e[1])]]));
    const r=Math.hypot(p[0]-x,p[1]-y);if(r<best[0])best=[r,p]});
  const c=at(u,15),near=c<.32;gap.style.display=near?'':'none';
  if(near){const p=best[1];gl.setAttribute('d',line([[X(x),Y(y)],[X(p[0]),Y(p[1])]]));set(gt,{x:X(p[0])+30,y:Y(p[1])+11});gt.textContent=c.toFixed(2)+t(' 米',' m')}};
const marks=$('#labMarks');
for(let k=0,s=-1;k<=N;k++){const on=k<N&&g(k,16)>.5;if(on&&s<0)s=k;if(!on&&s>=0){const i=document.createElement('i');i.style.cssText=`left:${s/(N-1)*100}%;width:${(k-s)/(N-1)*100}%`;marks.append(i);s=-1}}   // 安全过滤器接管的时段
const pl=player({btn:$('#labPlay'),bar:$('#labT'),out:$('#labOut'),max:N-1,secs:12,draw,label:v=>(v*.1).toFixed(1)+t(' 秒',' s')});
if(!calm)seen(svg,()=>pl.play(0));
}

/* ---- 地图 ---- */
{
const m=DATA.map,svg=$('#map');
el('path',{d:m.grid,class:'m-grid'},svg);el('path',{d:m.land,class:'m-land'},svg);el('path',{d:m.arc,class:'m-arc'},svg);
for(const[p,a,b,dx,an]of[[m.E,'埃尔朗根，纽伦堡','Erlangen, Nuremberg',-62,'start'],[m.S,'沈阳','Shenyang',0,'middle']]){
  el('circle',{cx:p[0],cy:p[1],r:5},svg);const x=el('text',{x:p[0]+dx,y:p[1]+36,'text-anchor':an},svg),f=()=>x.textContent=t(a,b);f();redraw.push(f)}
}

/* ---- 摄影：photos/list.js 里有照片就显示照片，没有就留空位 ---- */
const shots=()=>{
  $('#shots').replaceChildren(...(PHOTOS.length?PHOTOS:[0,0,0]).map(p=>{
    if(!p)return document.createElement('div');
    const f=document.createElement('figure'),im=new Image,c=document.createElement('figcaption');
    im.src=p.src;im.loading='lazy';im.alt=c.textContent=t(p.zh,p.en);f.append(im,c);return f}));
  $('#shotsNote').hidden=PHOTOS.length>0};
shots();redraw.push(shots);

/* ---- 项目页右侧的目录 ---- */
for(const v of document.querySelectorAll('.doc')){
  const n=document.createElement('nav');n.className='toc';n.innerHTML='<b><span lang="zh">目录</span><span lang="en">Contents</span></b>';
  for(const h of v.querySelectorAll('h2')){const a=document.createElement('a');a.href='#'+h.id;a.innerHTML=h.innerHTML;n.append(a)}
  v.append(n)}
const bar=$('.top');
const here=()=>{bar.classList.toggle('float',scrollY>24);
  const v=$('.doc.on');if(!v)return;const k=[...v.querySelectorAll('h2')].findLastIndex(h=>h.getBoundingClientRect().top<170);
  v.querySelectorAll('.toc a').forEach((a,i)=>a.classList.toggle('at',i===Math.max(0,k)))};
addEventListener('scroll',here,{passive:true});addEventListener('view',here);here();

$('#lang').addEventListener('click',()=>{const l=zh()?'en':'zh-CN';document.documentElement.lang=l;try{localStorage.lang=l==='en'?'en':'zh'}catch(e){}
  redraw.forEach(f=>f());dispatchEvent(new Event('relabel'))});
}
