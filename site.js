/* 这个文件做三件事：按真实数据画图（Spot、跑步、地图），放照片，切换中英文。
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

/* ---- 人形机器人跑步：同一遍训练的四个阶段，再加一次“站住”，都是真实仿真记录 ---- */
{
const R=DATA.run,K=31,svg=$('#runner'),S=170,CX=322,GY=316;                       // 1 米 = 170 个单位，地面在 GY
const ca=Math.cos(.4),sa=Math.sin(.4),cb=Math.cos(.17),sb=Math.sin(.17);          // 从右前方、略高的地方看
const rot=([w,x,y,z],[a,b,c])=>{const p=2*(y*c-z*b),q=2*(z*a-x*c),r=2*(x*b-y*a);return[a+w*p+y*r-z*q,b+w*q+z*p-x*r,c+w*r+x*q-y*p]};
let A,N,cam,now=3;
const open=i=>{now=i;A=i16(R.clips[i].b64);N=A.length/K;cam=[];                   // 镜头跟着骨盆走，前后各平均 0.3 秒
  for(let k=0;k<N;k++){let x=0,y=0,n=0;for(let j=Math.max(0,k-12);j<=Math.min(N-1,k+12);j++){x+=A[j*K];y+=A[j*K+1];n++}cam.push([x/n/500,y/n/500])}};
const grid=el('path',{class:'r-grid'},svg),tag=[0,1,2].map(()=>el('text',{'text-anchor':'middle'},svg)),say=el('text',{x:96,y:44,class:'r-say'},svg);
const part=(c,w,z='')=>{const g=el('g',{class:c},svg),o=el('path',{class:'h-l','stroke-width':w},g),f=el('path',{class:'h-f','stroke-width':w-2.6},g);return q=>{const d=line(q)+z;o.setAttribute('d',d);f.setAttribute('d',d)}};
const arm2=part('far',12),leg2=part('far',19),foot2=part('far',9,'Z'),neck=part('',11),trunk=part('trunk',17,'Z'),
  head=el('circle',{r:19,class:'h-head'},svg),eye=el('path',{class:'h-eye'},svg),
  leg1=part('near',19),foot1=part('near',9,'Z'),arm1=part('near',12);
const draw=u=>{
  const k=Math.min(N-2,Math.floor(u)),f=u-k,o=k*K,g=i=>A[o+i]+(A[o+K+i]-A[o+i])*f,mix=i=>cam[k][i]+(cam[k+1][i]-cam[k][i])*f,X=mix(0),Y=mix(1);
  const sc=(x,y,z)=>[CX+((x-X)*ca+(y-Y)*sa)*S,GY-(z*cb+((y-Y)*ca-(x-X)*sa)*sb)*S];
  let d='';for(let i=Math.ceil(X-3.6);i<=X+3.6;i++)d+=line([sc(i,Y-1.3,0),sc(i,Y+2.6,0)]);
  for(let j=Math.ceil(Y-1.3);j<=Y+2.6;j++)d+=line([sc(X-3.6,j,0),sc(X+3.6,j,0)]);
  grid.setAttribute('d',d);
  tag.forEach((e,i)=>{const m=(Math.floor(X/2)+i)*2,p=sc(m,Y-1.3,0);set(e,{x:p[0],y:p[1]+24});e.textContent=m+t(' 米',' m');e.style.display=m<0||p[0]<40||p[0]>600||p[1]>366?'none':''});
  const c=R.clips[now].cmd,h1=c&&u*.025>=c;say.textContent=c?h1?t('指令：站住','told to stop'):t('指令：跑','told to run'):'';say.classList.toggle('on',!!h1);
  const p=[g(0)/500,g(1)/500,g(2)/500],q0=[3,4,5,6].map(g),n=Math.hypot(...q0),q=q0.map(v=>v/n);
  const body=v=>{const r=rot(q,v);return sc(p[0]+r[0],p[1]+r[1],p[2]+r[2])},B=R.body.map(body);          // 0 颈 1 头 2-5 右肩肘腕髋 6-9 左肩肘腕髋
  const L=i=>sc(p[0]+g(7+i*3)/1000,p[1]+g(8+i*3)/1000,p[2]+g(9+i*3)/1000);                                // 0-3 右膝踝跟尖 4-7 左膝踝跟尖
  arm2([B[6],B[7],B[8]]);leg2([B[9],L(4),L(5)]);foot2([L(5),L(6),L(7)]);
  trunk([B[2],B[6],B[9],B[5]]);neck([[(B[2][0]+B[6][0])/2,(B[2][1]+B[6][1])/2],B[1]]);
  const h=R.body[1];set(head,{cx:B[1][0],cy:B[1][1]});eye.setAttribute('d',line([body([h[0]+.1,h[1]-.03,h[2]+.02]),body([h[0]+.1,h[1]+.045,h[2]+.02])]));
  leg1([B[5],L(0),L(1)]);foot1([L(1),L(2),L(3)]);arm1([B[2],B[3],B[4]])};
open(now);
const pl=player({btn:$('#runPlay'),bar:$('#runT'),out:$('#runOut'),max:N-1,secs:(N-1)*.025,draw,label:v=>(v*.025).toFixed(1)+t(' 秒',' s')});
const pick=()=>{$('#stages').innerHTML=R.clips.map((c,i)=>`<label><input type="radio" name="stage" value="${i}"${i===now?' checked':''}><span>${c.cmd?t('叫它站住','Told to stop'):t(Math.round(c.steps*100)+' 万步',c.steps.toFixed(1)+'M steps')}</span><small>${c.fell?t((c.fell-(c.cmd||0)).toFixed(1)+' 秒后摔倒','falls in '+(c.fell-(c.cmd||0)).toFixed(1)+' s'):t(`10 秒跑 ${Math.round(c.dist)} 米`,Math.round(c.dist)+' m in 10 s')}</small></label>`).join('')};
pick();redraw.push(pick);
$('#stages').addEventListener('change',e=>{open(+e.target.value);pl.len(N-1,(N-1)*.025);calm?(pl.v=N-1):pl.play(0)});
if(calm)pl.v=206;else seen(svg,()=>pl.play(0));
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
