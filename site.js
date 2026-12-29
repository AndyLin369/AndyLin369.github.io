/* 这个文件做三件事：按真实数据画图（Spot、学习曲线、地图）、放跑步视频，放照片，切换中英文。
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
  return{play,set v(x){stop();v=x;paint()},len(m,s){stop();max=m;secs=s;bar.max=m;v=0}};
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

/* ---- 人形机器人跑步：MuJoCo 渲染的视频，同一遍训练的四个阶段，再加一次“站住” ---- */
{
const C=DATA.run.clips,vid=$('#runner'),bar=$('#runT'),out=$('#runOut'),btn=$('#runPlay'),say=$('#runSay'),url=(i,x)=>`assets/run/${C[i].id}.${x}`;
let now=3,goal=null,raf=0,blob='';                                                // goal：拖动后还没跳到的时间
const paint=()=>{
  const c=C[now],s=Math.min(goal??vid.currentTime,c.secs),l=s.toFixed(1)+t(' 秒',' s'),stop=c.cmd&&s>=c.cmd;
  bar.value=s;bar.setAttribute('aria-valuetext',l);out.textContent=l;
  say.textContent=c.cmd?stop?t('指令：站住','told to stop'):t('指令：跑','told to run'):Math.max(0,Math.round(c.x[Math.min(c.x.length-1,Math.round(s*10))]))+t(' 米',' m');say.classList.toggle('on',!!stop)};
const tick=()=>{paint();if(!vid.paused)raf=requestAnimationFrame(tick)};
const play=()=>vid.play().catch(()=>{});                                          // 浏览器不让自动播放时，就停在第一帧
const seek=v=>{goal=v;paint();if(vid.readyState&&!vid.seeking)vid.currentTime=v};
const open=i=>{now=i;goal=null;vid.poster=url(i,'webp');vid.preload='auto';vid.src=url(i,'mp4');bar.max=C[i].secs;paint()};
const whole=async()=>{const i=now,b=await(await fetch(url(i,'mp4'))).blob();if(i!==now)return;URL.revokeObjectURL(blob);vid.src=blob=URL.createObjectURL(b)};   // 服务器不支持从中间读时，整段下载再跳
vid.addEventListener('loadedmetadata',()=>{if(goal!=null)vid.currentTime=goal});
vid.addEventListener('seeked',()=>{
  if(goal==null)return paint();
  if(Math.abs(vid.currentTime-goal)<.05){goal=null;return paint()}
  const r=vid.seekable;if(r.length&&r.end(r.length-1)>=goal-.05)vid.currentTime=goal;else if(!vid.src.startsWith('blob:'))whole().catch(()=>{goal=null;paint()});else{goal=null;paint()}});
vid.addEventListener('play',()=>{btn.classList.add('on');cancelAnimationFrame(raf);tick()});
for(const e of['pause','ended'])vid.addEventListener(e,()=>{btn.classList.remove('on');paint()});
const flip=()=>vid.paused?play():vid.pause();btn.addEventListener('click',flip);vid.addEventListener('click',flip);
bar.addEventListener('input',()=>{const v=+bar.value;vid.pause();seek(v)});
const pick=()=>{$('#stages').innerHTML=C.map((c,i)=>`<label><input type="radio" name="stage" value="${i}"${i===now?' checked':''}><span>${c.cmd?t('叫它站住','Told to stop'):t(Math.round(c.steps*100)+' 万步',c.steps.toFixed(1)+'M steps')}</span><small>${c.fell?t((c.fell-(c.cmd||0)).toFixed(1)+' 秒后摔倒','falls in '+(c.fell-(c.cmd||0)).toFixed(1)+' s'):t(`10 秒跑 ${Math.round(c.dist)} 米`,Math.round(c.dist)+' m in 10 s')}</small></label>`).join('')};
pick();redraw.push(pick,paint);
$('#stages').addEventListener('change',e=>{open(+e.target.value);calm?seek(C[now].secs):play()});
const enter=()=>{if(!vid.src){open(now);if(calm)seek(5.15);else seen(vid,play)}};   // 打开这一页才下载
if($('#run').classList.contains('on'))enter();addEventListener('view',e=>e.detail==='run'?enter():vid.pause());
}

/* ---- 跑步的学习曲线 ---- */
{
const C=DATA.run.curve,svg=$('#curve'),n=C.steps.length,mean=C.steps.map((_,i)=>C.runs.reduce((s,r)=>s+r[i],0)/C.runs.length);
const paint=()=>{
  const w=svg.clientWidth;if(!w)return;
  const s=w<480,h=s?240:272,l=34,r=s?8:14,X=v=>l+v/12.8*(w-l-r),Y=v=>h-30-v/60*(h-66);
  set(svg,{viewBox:`0 0 ${w} ${h}`,height:h});svg.replaceChildren();
  const txt=(x,y,v,a='start',c='')=>{const e=el('text',{x,y,'text-anchor':a,class:c},svg);e.textContent=v;return e};
  for(const v of[0,20,40,60]){el('path',{d:`M${l} ${Y(v)}H${w-r}`,class:v<60?'c-grid':'c-goal'},svg);txt(l-9,Y(v)+4.5,v,'end')}
  for(const v of[0,4,8,12])txt(v===12&&s?w-r:X(v),h-8,v?t(v*100+' 万步',v+'M'+(v===4?' steps':'')):'0',v?v===12&&s?'end':'middle':'start');
  txt(0,15,t('10 秒跑多远（米）','Distance in 10 s (m)'),'start','c-name');txt(w-r,Y(60)-8,t('目标速度 6 米/秒','target speed 6 m/s'),'end');
  for(const q of C.runs)el('path',{d:line(q.map((v,i)=>[X(C.steps[i]),Y(v)])),class:'c-run'},svg);
  el('path',{d:line(mean.map((v,i)=>[X(C.steps[i]),Y(v)])),class:'c-mean'},svg);
  const o=C.old.map(p=>[X(p[0]),Y(p[1])]),y=Y(27),m=(o[0][0]+o[1][0])/2;
  el('path',{d:o.map(p=>`M${p[0]} ${p[1]-6}L${m} ${y}`).join(''),class:'c-lead'},svg);o.forEach(p=>el('circle',{cx:p[0],cy:p[1],r:4.5,class:'c-old'},svg));
  txt(m-26,y-26,t('前两次','first two'));txt(m-26,y-8,t('停在这里','stopped here'));
  const tip=el('g',{class:'c-tip'},svg),hair=el('path',{},tip),dot=el('circle',{r:4.5},tip),bg=el('rect',{rx:8,height:28},tip),lab=el('text',{'text-anchor':'middle'},tip);tip.style.display='none';
  svg.onpointermove=e=>{const b=svg.getBoundingClientRect(),x=(e.clientX-b.left)*w/b.width;let i=0;C.steps.forEach((v,j)=>{if(Math.abs(X(v)-x)<Math.abs(X(C.steps[i])-x))i=j});
    const px=X(C.steps[i]),py=Y(mean[i]);tip.style.display='';lab.textContent=t(`${Math.round(C.steps[i]*100)} 万步，${mean[i].toFixed(1)} 米`,`${C.steps[i].toFixed(1)}M steps, ${mean[i].toFixed(1)} m`);
    const tw=lab.getBBox().width+22,cx=Math.max(l+tw/2,Math.min(w-r-tw/2,px)),ty=Math.max(2,py-44);
    hair.setAttribute('d',`M${px} ${Y(60)}V${Y(0)}`);set(dot,{cx:px,cy:py});set(bg,{x:cx-tw/2,y:ty,width:tw});set(lab,{x:cx,y:ty+19})};
  svg.onpointerleave=()=>tip.style.display='none'};
new ResizeObserver(paint).observe(svg);redraw.push(paint);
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
