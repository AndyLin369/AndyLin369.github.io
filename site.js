/* 这个文件做三件事：按真实数据画图（毕设、Spot、跑步、地图），放照片，切换中英文。
   页面之间的切换写在 index.html 最后。 */
{
const $=(s,r=document)=>r.querySelector(s),NS='http://www.w3.org/2000/svg';
const el=(n,a={},p)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(p)p.append(e);return e};
const set=(e,a)=>{for(const k in a)e.setAttribute(k,a[k])};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const i16=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return new Int16Array(u.buffer)};
const zh=()=>document.documentElement.lang!=='en',t=(a,b)=>zh()?a:b;
const redraw=[];                                   // 切换语言时要重写的文字
const smooth=q=>{let d=`M${q[0][0].toFixed(1)} ${q[0][1].toFixed(1)}`;for(let i=1;i<q.length-1;i++){const a=q[i],b=q[i+1];d+=`Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${((a[0]+b[0])/2).toFixed(1)} ${((a[1]+b[1])/2).toFixed(1)}`}const z=q.at(-1);return d+`L${z[0].toFixed(1)} ${z[1].toFixed(1)}`};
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

/* ---- 毕设：五个动子、四根线缆 ---- */
{
const F=DATA.fork,[,NT,NP]=F.shape,P=i16(F.b64),svg=$('#fork');
const raw=(v,k,p)=>{const i=(v*NT*NP+k*NP+p)*2;return[P[i]/10+14,350-P[i+1]/10]};       // 数据是毫米，画布 1 个单位是 1 厘米
const pt=(v,u,p)=>{const a=Math.floor(u),b=Math.min(NT-1,a+1),f=u-a,A=raw(v,a,p),B=raw(v,b,p);return[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]};
const names=[['照旧','No change'],['停住','Stop'],['速度减半','Half speed'],['左转 30°','Left 30°'],['右转 30°','Right 30°'],['后退','Reverse']];
const cmd=[[-.3,-.95],[0,0],[-.15,-.48],[.22,-.98],[-.74,-.68],[.15,.48]];              // 4 号最初 5 步的指令
let d='';for(let m=0;m<4;m++)d+=`M${14+m*100} -50V420M-50 ${350-m*100}H450`;el('path',{d,class:'b-grid'},svg);
const ghosts=el('g',{class:'b-ghost'},svg),arrow=el('g',{class:'b-cmd'},svg);
const rope=()=>{const a=el('path',{class:'b-case'},svg),b=el('path',{class:'b-cable'},svg);return d=>{a.setAttribute('d',d);b.setAttribute('d',d)}};
const box=i=>{const m=el('g',{class:'b-m'+(i===4?' me':'')},svg);el('rect',{x:-15,y:-15,width:30,height:30,rx:6},m);el('text',{y:5},m).textContent=i;return m};
const cab=[],M=[];cab[0]=rope();M[1]=box(1);for(const k of[1,2,3])cab[k]=rope();for(const i of[2,3,0,4])M[i]=box(i);   // 先画 1 号，线缆才会压在它上面
let run=0;
const draw=u=>{
  let o=5;F.seg.forEach((n,k)=>{const q=[];for(let j=0;j<n;j++)q.push(pt(run,u,o+j));o+=n;cab[k](smooth(q))});
  for(let i=0;i<5;i++){const p=pt(run,u,i);M[i].setAttribute('transform',`translate(${p[0].toFixed(1)} ${p[1].toFixed(1)})`)}
  M[1].classList.toggle('hit',u>=1&&F.runs[run].hit[Math.ceil(u)-1]===1)};
const fan=()=>{
  ghosts.replaceChildren();F.runs.forEach((r,v)=>{if(v!==run)for(const i of[0,4]){const e=raw(v,NT-1,i);el('rect',{x:e[0]-15,y:e[1]-15,width:30,height:30,rx:6},ghosts)}});
  arrow.replaceChildren();const s=raw(0,0,4),[cx,cy]=cmd[run];
  if(cx||cy){const x=s[0]+cx*44,y=s[1]-cy*44,a=Math.atan2(y-s[1],x-s[0]);el('path',{d:`M${s[0]} ${s[1]}L${x} ${y}M${x-7*Math.cos(a-.6)} ${y-7*Math.sin(a-.6)}L${x} ${y}L${x-7*Math.cos(a+.6)} ${y-7*Math.sin(a+.6)}`},arrow)}};
fan();
const pl=player({btn:$('#forkPlay'),bar:$('#forkT'),out:$('#forkOut'),max:NT-1,secs:3.6,draw,label:v=>(v*.018).toFixed(2)+t(' 秒',' s')});
const opts=()=>{$('#opts').innerHTML=F.runs.map((r,i)=>`<label><input type="radio" name="cmd" id="cmd${i}" value="${i}"${i===run?' checked':''}><span>${t(...names[i])}</span><i style="width:${r.n*2}%"></i><b>${(r.n*.018).toFixed(2)}${t(' 秒',' s')}</b></label>`).join('')};
opts();redraw.push(opts);
$('#opts').addEventListener('change',e=>{run=+e.target.value;fan();calm?(pl.v=NT-1):pl.play(0)});
if(calm)pl.v=NT-1;else seen(svg,()=>pl.play(0));
}

/* ---- 毕设：线缆误差随时间 ---- */
{
const E=DATA.err,svg=$('#errt'),X0=E.steps.map(k=>k*.018),all=[['hybrid','混合','hybrid'],['learned','全学习','fully learned'],['latent','潜空间','latent']];
const paint=()=>{
  const w=svg.clientWidth;if(!w)return;
  const s=w<480,h=s?250:280,l=30,r=s?14:18,X=v=>l+v/1.62*(w-l-r),Y=v=>h-30-v/35*(h-62);
  set(svg,{viewBox:`0 0 ${w} ${h}`,height:h});svg.replaceChildren();
  const txt=(x,y,v,a='start',c='')=>{const e=el('text',{x,y,'text-anchor':a,class:c},svg);e.textContent=v;return e},P=q=>line(q.map((v,i)=>[X(X0[i]),Y(v)]));
  for(const v of[0,10,20,30]){el('path',{d:`M${l} ${Y(v)}H${w-r}`,class:'c-grid'},svg);txt(l-9,Y(v)+4.5,v,'end')}
  for(const v of[0,.45,.9,1.62])txt(X(v),h-8,v?v+t(' 秒',' s'):'0',v===1.62?'end':v?'middle':'start');
  txt(0,15,t('线缆误差（厘米）','Cable error (cm)'),'start','c-name');
  el('path',{d:`M${X(.45)} ${Y(0)}V${Y(31)}`,class:'c-goal'},svg);txt(X(.45)+7,Y(31)+5,t('训练到这里','trained up to here'));
  el('path',{d:P(E.base),class:'c-base'},svg);for(const[k]of all)el('path',{d:P(E[k]),class:'c-learn'},svg);
  txt(w-r,Y(25.6),t('运动学基线','kinematic baseline'),'end','c-name');txt(w-r,Y(s?11.6:12.4),s?t('三种学习模型','three learned models'):t('三种学习模型，几乎重合','three learned models, almost the same'),'end','c-pri');
  const tip=el('g',{class:'c-tip'},svg),hair=el('path',{},tip),bg=el('rect',{rx:8},tip),T=[0,1,2,3,4].map(()=>el('text',{},tip));tip.style.display='none';
  svg.onpointermove=e=>{const b=svg.getBoundingClientRect(),x=(e.clientX-b.left)*w/b.width;let i=0;X0.forEach((v,j)=>{if(Math.abs(X(v)-x)<Math.abs(X(X0[i])-x))i=j});
    const L=[X0[i].toFixed(2)+t(' 秒',' s'),...[['base','基线','baseline'],...all].map(([k,a,c])=>t(a,c)+' '+E[k][i].toFixed(1))];tip.style.display='';T.forEach((q,j)=>q.textContent=L[j]);
    const tw=Math.max(...T.map(q=>q.getBBox().width))+22,px=X(X0[i]),tx=px+12+tw>w?px-12-tw:px+12,ty=34;
    hair.setAttribute('d',`M${px} ${Y(31)}V${Y(0)}`);set(bg,{x:tx,y:ty,width:tw,height:104});T.forEach((q,j)=>set(q,{x:tx+11,y:ty+20+j*18.5}))};
  svg.onpointerleave=()=>tip.style.display='none'};
new ResizeObserver(paint).observe(svg);redraw.push(paint);
}

/* ---- 毕设：框架图里的小图（取自 DATA.fork 的真实记录）和层与层之间的放大线 ---- */
{
const F=DATA.fork,[NV,NT,NP]=F.shape,P=i16(F.b64),raw=(v,k,p)=>{const i=(v*NT*NP+k*NP+p)*2;return[P[i]/10+14,350-P[i+1]/10]},best=F.runs.reduce((b,r,i)=>r.n<F.runs[b].n?i:b,0),R=[...Array(NV).keys()].sort((a,b)=>(a===best)-(b===best));
const scene=(s,v,k,c)=>{let o=5;for(const n of F.seg){el('path',{class:c,d:smooth([...Array(n)].map((_,j)=>raw(v,k,o+j)))},s);o+=n}for(let i=0;i<5;i++){const p=raw(v,k,i);el('rect',{class:c,x:p[0]-17,y:p[1]-17,width:34,height:34,rx:7},s)}};
const pics={state:s=>scene(s,0,0,'g'),paths:s=>{scene(s,0,0,'f');for(const v of R)for(const i of[0,2,3,4])el('path',{class:(v===best?'q':'p')+' d',d:line([...Array(NT)].map((_,k)=>raw(v,k,i)))},s)},ends:s=>{for(const v of R)scene(s,v,NT-1,v===best?'q':'p')},
  cost:s=>F.runs.forEach((r,i)=>el('rect',{class:i===best?'b1':'b0',x:62,y:40+i*52,width:r.n*7.2,height:32,rx:7},s))};
for(const s of document.querySelectorAll('.th'))pics[s.dataset.th](s);
const box=$('#arch'),Z=$('#archZ'),zoom=()=>{const b=box.getBoundingClientRect();if(!b.width)return;Z.replaceChildren();
  for(const[a,c]of[['#abWM','#lv2'],['#abPH','#lv3']]){const p=$(a).getBoundingClientRect(),q=$(c).getBoundingClientRect(),x=v=>(v-b.left-box.clientLeft).toFixed(1),y=v=>(v-b.top-box.clientTop).toFixed(1);el('path',{d:`M${x(p.left+8)} ${y(p.bottom)}L${x(q.left+12)} ${y(q.top)}H${x(q.right-12)}L${x(p.right-8)} ${y(p.bottom)}Z`},Z)}};
new ResizeObserver(zoom).observe(box);redraw.push(()=>requestAnimationFrame(zoom));
}

/* ---- 毕设：模型想象的未来和真实仿真 ---- */
{
const D=DATA.dream,[,NT,NP]=D.shape,P=i16(D.b64),svg=$('#dream');let now=0;
const W=340,H=356,x0=2.15,y1=3.72,raw=(w,k,p)=>{const i=((w*NT+k)*NP+p)*2;return[(P[i]/1000-x0)*100,(y1-P[i+1]/1000)*100]};
const at=(w,u,p)=>{const a=Math.floor(u),b=Math.min(NT-1,a+1),f=u-a,A=raw(w,a,p),B=raw(w,b,p);return[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f]};
let G=[];
const build=()=>{const w=svg.clientWidth;if(!w)return;const col=w<480,k=col?1:2;if(G.k!==k){
  svg.replaceChildren();G=[];G.k=k;set(svg,{viewBox:col?`0 0 ${W} ${2*(H+58)-18}`:`0 0 ${2*W+24} ${H+40}`});
  [['实体 Transformer','Entity transformer'],['LeWorldModel','LeWorldModel']].forEach((n,i)=>{
    const g=el('g',{transform:col?`translate(0 ${i*(H+58)})`:`translate(${i*(W+24)} 0)`},svg);
    const name=el('text',{x:1,y:16,class:'c-name'},g),err=el('text',{x:W-1,y:16,'text-anchor':'end'},g),b=el('g',{transform:'translate(0 32)'},g);
    let grid='';for(let v=3;v<=5;v++)grid+=`M${(v-x0)*100} 0V${H}`;for(let v=1;v<=3;v++)grid+=`M0 ${(y1-v)*100}H${W}`;el('path',{d:grid,class:'b-grid'},b);
    const lay=(c,w)=>{const L=D.seg.map(()=>el('path',{class:c},b)),M=[0,1,2,3,4].map(()=>el('rect',{class:c,width:28,height:28,rx:6},b));return u=>{let o=5;D.seg.forEach((n,j)=>{L[j].setAttribute('d',smooth([...Array(n)].map((_,q)=>at(w,u,o+q))));o+=n});M.forEach((m,j)=>{const p=at(w,u,j);set(m,{x:(p[0]-14).toFixed(1),y:(p[1]-14).toFixed(1)})})}};
    G.push({name,n,err,i,real:lay('d-real',0),pred:lay('d-pred',i+1)})})}
  draw(now)};
const draw=u=>{now=u;for(const g of G){g.name.textContent=t(...g.n);g.real(u);g.pred(u);const a=Math.floor(u),b=Math.min(NT-1,a+1),e=D.err[g.i][0],v=e[a]+(e[b]-e[a])*(u-a);g.err.textContent=t('动子误差 ','mover error ')+v.toFixed(1)+t(' 厘米',' cm')}};
const pl=player({btn:$('#dreamPlay'),bar:$('#dreamT'),out:$('#dreamOut'),max:NT-1,secs:7.2,draw,label:v=>(v*.09).toFixed(2)+t(' 秒',' s')});
new ResizeObserver(build).observe(svg);redraw.push(()=>draw(now));if(!calm)seen(svg,()=>pl.play(0));
}

/* ---- 毕设：训练曲线，对数坐标 ---- */
{
const L=DATA.loss,chart=(svg,panels)=>{const paint=()=>{
  const w=svg.clientWidth;if(!w)return;const col=w<560&&panels.length>1,n=col?1:panels.length,gap=34,pw=(w-gap*(n-1))/n,h=n>1||col?220:260;
  set(svg,{viewBox:`0 0 ${w} ${col?h*panels.length+22:h}`,height:col?h*panels.length+22:h});svg.replaceChildren();
  panels.forEach((q,i)=>{const g=el('g',{transform:col?`translate(0 ${i*(h+22)})`:`translate(${i*(pw+gap)} 0)`},svg),l=q.l||34,[a,b]=q.y.map(Math.log10),X=v=>l+v/q.x*(pw-l-6),Y=v=>h-30-(Math.log10(v)-a)/(b-a)*(h-64);
    const txt=(x,y,v,an='start',c='')=>{const e=el('text',{x,y,'text-anchor':an,class:c},g);e.textContent=v;return e};
    for(const v of q.ticks){el('path',{d:`M${l} ${Y(v)}H${pw-6}`,class:'c-grid'},g);txt(l-8,Y(v)+4.5,v,'end')}
    q.xt.forEach((v,j)=>txt(X(v),h-8,v?v.toLocaleString('en')+(j===q.xt.length-1?t(' 步',' steps'):''):'0',j===q.xt.length-1?'end':v?'middle':'start'));
    txt(0,15,t(...q.name),'start','c-name');
    for(const s of q.s){for(const d of s.d)el('path',{d:line(d.map((v,j)=>[X(s.at(j)),Y(v)])),class:s.c},g);if(s.say)txt(X(s.p[0]),Y(s.p[1]),t(...s.say),'end',s.c==='c-learn'?'c-pri':'c-name')}})};
  new ResizeObserver(paint).observe(svg);redraw.push(paint)},k=j=>j?j*1000-500:100,r=j=>(j+1)*1000;
chart($('#loss1'),[{name:['训练损失','Training loss'],x:30000,xt:[0,10000,20000,30000],y:[.13,4.2],ticks:[.2,.5,1,2,4],s:[{d:L.mc,at:k,c:'c-base',say:['输入：规划器的指令','input: planner command'],p:[29700,.68]},{d:L.ex,at:k,c:'c-learn',say:['输入：实际执行的动作','input: executed motion'],p:[29700,.24]}]}]);
chart($('#loss2'),[{name:['LeWorldModel 训练损失','LeWorldModel training loss'],x:30000,xt:[0,15000,30000],y:[.08,8],ticks:[.1,.3,1,3],s:[{d:L.lw,at:k,c:'c-learn'}]},{name:['读出当前位置的损失','Loss of reading out positions'],l:52,x:10000,xt:[0,5000,10000],y:[.0002,.2],ticks:[.001,.01,.1],s:[{d:[L.lat],at:r,c:'c-learn',say:['从潜向量读','from the latent vector'],p:[9900,.022]},{d:[L.raw],at:r,c:'c-base',say:['直接读状态','from the raw state'],p:[9900,.0021]}]}]);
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

/* ---- 地图：去过的地方，欧洲和中国各一张 ---- */
for(const[k,id]of[['eu','#mapEU'],['cn','#mapCN']]){
  const m=DATA.map[k],svg=$(id);
  el('path',{d:m.grid,class:'m-grid'},svg);el('path',{d:m.land,class:'m-land'},svg);
  for(const[x,y]of m.p)el('circle',{cx:x,cy:y,r:3.7},svg);
  for(const[x,y,a,b,dx,dy,an]of m.p){const q=el('text',{x:x+dx,y:y+dy,'text-anchor':an},svg),f=()=>q.textContent=t(a,b);f();redraw.push(f)}
}

/* ---- 摄影：photos/list.js 里有照片就显示照片，点开看大图，左右键换一张 ---- */
{
const big=$('#big'),im=big.querySelector('img'),cap=big.querySelector('p');let at=0;
const show=i=>{at=(i+PHOTOS.length)%PHOTOS.length;const p=PHOTOS[at];im.src=`photos/${p.n}.webp`;im.alt=cap.textContent=t(p.zh,p.en)};
const shots=()=>{
  $('#shots').replaceChildren(...PHOTOS.map((p,i)=>{
    const b=document.createElement('button'),k=new Image;b.type='button';b.style.setProperty('--r',p.r);
    k.src=`photos/${p.n}-s.webp`;k.loading='lazy';k.alt=t(p.zh,p.en);b.append(k);b.onclick=()=>{show(i);big.showModal()};return b}));
  $('#shotsNote').hidden=!PHOTOS.length};
shots();redraw.push(shots);
big.onclick=()=>big.close();
big.onkeydown=e=>{if(e.key==='ArrowRight')show(at+1);if(e.key==='ArrowLeft')show(at-1)};
}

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
