/* ===== 1. Город после заката ===== */
const NIGHTS=[
 {n:'Ночь тёплых крыш',sky:['#2a0f2c','#b83a45','#ff9a5f'],far:'#7a2741',b:['#4a1a35','#5e2036','#3a1631'],g:'#1f0b18',lit:'#ffd27a'},
 {n:'Ночь стеклянных рыб',sky:['#04252f','#0e6168','#f3a98c'],far:'#12525a',b:['#0c3b45','#13505a','#0a303c'],g:'#051e26',lit:'#ffe3a0'},
 {n:'Ночь жёлтого тумана',sky:['#33210f','#a3621f','#f5cf6e'],far:'#7d4a1c',b:['#4d2b14','#643817','#3b2010'],g:'#21120a',lit:'#fff0b0'},
 {n:'Ночь розового снега',sky:['#1b2450','#7a4b8c','#f5a3b5'],far:'#544077',b:['#2b2f5e','#3d3a70','#23264f'],g:'#14173a',lit:'#ffe9b8'},
 {n:'Ночь красной луны',sky:['#160609','#6d1420','#e2472f'],far:'#4d0f1a',b:['#2b0a11','#3d0e17','#22070d'],g:'#120406',lit:'#ffb45c'}];
const STREETS=['улица Забытых зонтов','Лестничный переулок','Кошачья набережная','проспект Обратного времени','улица Тихих часов','Чернильный бульвар','улица Второй луны','Пуговичный проезд','Сырная площадь','улица Непришедших писем'];
const NAMES=['Аврелий','Тося','господин Крюк','Мирра','Филимон','тётушка Ночка','Болеслав','Зина','Огюст','Капа','Ерёма','мадам Шпиль'];
const HEADS=['cat','lamp','fish','clock','cup','moon','man'];
const LINES=['Вчера эта улица шла в другую сторону. Я проснулся на чердаке, а чердак оказался подвалом.','Не запоминайте дорогу. Дорога всё равно забудет вас.','Говорят, маяк погас, и с тех пор город не знает, каким ему быть утром.','Мой дом сегодня пахнет чужим супом. Значит, это не мой дом.','Я был пекарем до полуночи. Теперь я, кажется, нотариус.','Если в поезде пропажа, начните с места преступления: следы не умеют врать.','На сухой планете сначала сажайте мох. Всё остальное растёт на его плечах.','Остров тонет с краёв. Собирайте то, что лежит низко, пока оно не под водой.','Дракону не носят сладкого, если он просил горького. Слушайте, что говорит клиент.','Во сне верьте не глазам, а другу. Его глазам.','Портал не спасает от стены, если шагнуть в неё с другой стороны.','Фонарщик ходит среди нас в чужом лице. Но свет помнит его и проходит насквозь.','Кораблю мало мелькнувшего луча. Держите его в свете, пока он не повернёт.'];
W.city={name:'Город после заката',bg:'#2a0f1f',intro:'Каждую ночь улицы, дома и жители становятся другими.',rules:['Ходи по двум улицам, заходи в светящиеся двери, говори с жителями.','Найди Фонарщика: он меняет лицо, но никогда не отбрасывает тень. Узнай его три ночи.','Чтобы наступила новая ночь, переночуй в гостинице или побывай в другом мире.'],
start(st){
 const r=rngOf(S.seed+S.night*7919), N=NIGHTS[(S.night-1+S.seed)%5], roof=pick(['spire','dome','flat','book','shroom'],r), weather=pick(['fire','snow','rain','leaf','up'],r);
 const names=shuf(STREETS,r), doors=shuf(ORDER.slice(1),r), sets=[[...doors.slice(0,4),'inn'],[...doors.slice(4),'kiosk']];
 const lines=shuf(LINES,r), nm=shuf(NAMES,r), thief=ri(0,6,r);let li=0;
 const streets=sets.map((ds,si)=>{const slots=shuf([...ds,null,null],r);slots.splice(ri(1,4,r),0,'arch');let x=60;const bs=slots.map(d=>{const w=ri(165,225,r),b={x,w,h:ri(190,320,r),c:pick(N.b,r),d,s:ri(0,99,r)};if(d==='arch')b.h=230;x+=w+ri(6,26,r);return b});
  const ps=[];const cnt=si?3:4;for(let i=0;i<cnt;i++){ps.push({x:140+(x-280)*(i+.2+r()*.6)/cnt,h:pick(HEADS,r),c:pick(['#e8a33d','#d65a7c','#3fa3a0','#8f6bd1','#c8d0d8','#6f9a45'],r),n:nm[li],l:lines[li],lamp:li===thief,p:r()*6});li++}
  return{bs,ps,len:x+60,name:names[si]}});
 let si=0,px=S.cx&&S.cn===S.night?S.cx:140,dir=1,ph=0,cam=0,target=null,act=null,near=null;
 const pt=[...Array(46)].map(()=>[Math.random(),Math.random(),.4+Math.random()]);
 const ctl=lampBtns([[['◀',()=>{keys.add('ArrowLeft');target=null},()=>keys.delete('ArrowLeft')],['▶',()=>{keys.add('ArrowRight');target=null},()=>keys.delete('ArrowRight')]],[]]);
 const bAct=document.createElement('button');bAct.id='act';bAct.hidden=true;bAct.onclick=()=>use(near);ctl.lastChild.append(bAct);
 loop(st,step,draw);st.append(ctl);
 if(!S.begun){ctl.style.display='none';const t=document.createElement('div');t.id='title';t.innerHTML='<h1>Город восьми огней</h1><p>Старый маяк погас, и город теперь забывает себя каждую ночь. Ты курьер с порталом. За дверями города спрятаны восемь огней: собери их и верни городу утро.</p><button id="bGo">Начать первую ночь</button>';st.append(t);$('#bGo').onclick=()=>{S.begun=true;save();t.remove();ctl.style.display='';sfx.ok();dlg('Город после заката',`<ul>${W.city.rules.map(x=>`<li>${x}</li>`).join('')}</ul><p>Управление: стрелки или касание улицы, действие на E или кнопкой. Любой мир можно открыть и через «Миры».</p>`,[['Пойти на улицу']])}}
 else if(nLights()===8&&!S.ended)setTimeout(finale,300);
 const label=o=>o.t==='p'?'Поговорить':o.d==='arch'?'На другую улицу':o.d==='inn'?'Гостиница':o.d==='kiosk'?'Киоск':'Войти';
 function list(){const s=streets[si];return[...s.bs.filter(b=>b.d).map(b=>({t:'d',d:b.d,x:b.x+b.w/2})),...s.ps.map(p=>({t:'p',p,x:p.x}))]}
 function use(o){if(!o||dlgOpen)return;target=null;act=null;S.cx=px;S.cn=S.night;sfx.tap();
  if(o.t==='p')return talk(o.p);
  if(o.d==='arch'){si=1-si;px=streets[si].bs.find(b=>b.d==='arch');px=px.x+px.w/2;cam=px-VW/2;toast(streets[si].name[0].toUpperCase()+streets[si].name.slice(1));return}
  if(o.d==='inn')return dlg('Гостиница «До завтра»','<p>Ключи здесь выдают без номера: к утру комната всё равно станет другой. Лечь спать и проснуться в новом городе?</p>',[['Переночевать',()=>{newNight();go('city');toast('Ночь '+S.night+'. Город изменился')}],['Остаться']]);
  if(o.d==='kiosk')return kiosk();enter(o.d)}
 function talk(p){const can=S.found<3&&S.guess!==S.night;dlg(p.n[0].toUpperCase()+p.n.slice(1),`<p>«${p.l}»</p>${S.found<3?`<p>Фонарщик узнан: ${S.found} из 3.${can?'':' Сегодня ты уже назвал имя, жди следующей ночи.'}</p>`:''}`,[['Попрощаться'],...(can?[['Ты и есть Фонарщик',()=>{S.guess=S.night;if(p.lamp){S.found++;hud();if(S.found>=3)win('city',30,'Фонарщик снимает третье лицо и смеётся: «Ты смотришь под ноги, а не в глаза. Держи». В его ладони огонь самого города.');else{sfx.ok();dlg('Узнал!',`<p>«Верно. Завтра я буду кем-нибудь другим». Узнано: ${S.found} из 3.</p>`,[['До завтра']])}}else{sfx.bad();save();dlg('Не он','<p>«Я? Да у меня и тень есть, взгляните». Попробуй следующей ночью и смотри на мостовую под ногами.</p>',[['Извиниться']])}}]]:[])])}
 function step(dt){let v=0;if(keys.has('ArrowLeft')||keys.has('a'))v=-1;if(keys.has('ArrowRight')||keys.has('d'))v=1;if(v)target=act=null;
  if(target!=null){if(Math.abs(target-px)<5){target=null;if(act){const a=act;act=null;use(a)}}else v=Math.sign(target-px)}
  if(v){dir=v;ph+=dt*11;px=clamp(px+v*dt*(S.up.boots?300:215),40,streets[si].len-40)}else ph=0;
  const goal=clamp(px-VW/2,0,Math.max(0,streets[si].len-VW));cam+=(goal-cam)*Math.min(1,dt*6);
  let best=null,bd=46;for(const o of list()){const d=Math.abs(o.x-px)+(o.t==='p'?-6:0);if(d<bd){bd=d;best=o}}near=best;bAct.hidden=!near;if(near)bAct.textContent=label(near)}
 function roofD(b,top){const m=b.x+b.w/2;
  if(roof==='spire'){P([[b.x-6,top],[m,top-90-b.s%30],[b.x+b.w+6,top]],N.far);P([[m,top-90-b.s%30],[b.x+b.w+6,top],[m+14,top]],b.c)}
  else if(roof==='dome'){cx.fillStyle=N.far;cx.beginPath();cx.ellipse(m,top,b.w/2,58,0,Math.PI,0);cx.fill();L(m,top-58,m,top-86,N.far,4);C(m,top-88,6,N.lit)}
  else if(roof==='shroom'){cx.fillStyle=N.far;cx.beginPath();cx.ellipse(m,top+8,b.w/2+16,72,0,Math.PI,0);cx.fill();[[-.28,-22,9],[.05,-42,12],[.3,-18,8]].forEach(q=>C(m+q[0]*b.w,top+q[1],q[2],N.lit+'99'))}
  else if(roof==='book'){for(let i=0;i<4;i++)R(b.x-8+((b.s*(i+3))%17),top-16*(i+1),b.w-6,14,i%2?N.far:N.lit+'66',3)}
  else{R(b.x-6,top-12,b.w+12,14,N.far,3);R(b.x+22,top-54,20,44,b.c);L(b.x+b.w-40,top-12,b.x+b.w-40,top-62,N.far,3);L(b.x+b.w-56,top-50,b.x+b.w-24,top-50,N.far,3)}}
 function draw(t){const s=streets[si],G=VH-112;R(0,0,VW,VH,grad(0,G,...N.sky));
  for(let i=0;i<40;i++)C((i*97.3)%VW,(i*53.7)%(G*.45),i%5?1:1.9,'#fff9');
  const mx=VW*.76-cam*.03;C(mx,92,40,'#fff2d8');C(mx+13,84,34,N.sky[0]==='#160609'?'#e2472f':'#fff9ec');
  /* маяк вдали */
  const lx=VW*.3-cam*.06+80,ly=G-178,n=nLights();if(n){const a=calm?-.35:Math.sin(t*.4)*.5-.35;cx.globalAlpha=.08+n*.045;P([[lx,ly-8],[lx+Math.cos(a)*900,ly+Math.sin(a)*900-90],[lx+Math.cos(a)*900,ly+Math.sin(a)*900+90]],'#fff1a8');cx.globalAlpha=1}
  P([[lx-10,ly],[lx+10,ly],[lx+20,G],[lx-20,G]],'#ffeadd');P([[lx-13,ly+50],[lx+13,ly+50],[lx+16,ly+84],[lx-16,ly+84]],'#ff6240');P([[lx+4,ly],[lx+10,ly],[lx+20,G],[lx+8,G]],'#2a0f1f33');R(lx-11,ly-20,22,20,n?'#fff1a8':'#4b1f38');P([[lx-14,ly-20],[lx,ly-36],[lx+14,ly-20]],'#ff6240');
  cx.save();cx.translate(-cam*.35,0);for(let i=0;i<34;i++){const h=70+(i*61+S.night*37)%120;R(i*74-20,G-h,62,h,N.far);P([[i*74-20,G-h],[i*74+11,G-h-22-(i*13)%30],[i*74+42,G-h]],N.far);if(i%2)R(i*74+4,G-h+22,8,12,N.lit+'88')}cx.restore();
  R(0,G-2,VW,VH,N.g);
  cx.save();cx.translate(-cam,0);
  for(const b of s.bs){if(b.x>cam+VW+40||b.x+b.w<cam-40)continue;const top=G-b.h,m=b.x+b.w/2;
   if(b.d==='arch'){R(b.x,top,b.w,b.h,b.c);roofD(b,top);cx.fillStyle=grad(top+60,G,N.sky[1],N.sky[2]);cx.beginPath();cx.moveTo(m-46,G);cx.lineTo(m-46,G-92);cx.arc(m,G-92,46,Math.PI,0);cx.lineTo(m+46,G);cx.fill();for(let i=0;i<5;i++)R(m-40+i*4,G-12*(i+1),80-i*8,11,N.g);T('Переулок',m,top+48,N.lit,16);continue}
   R(b.x,top,b.w,b.h,b.c);R(b.x+b.w-26,top,26,b.h,'#0000002b');roofD(b,top);
   for(let j=0;top+26+j*52<G-150;j++)for(let i=0;i<3;i++){const wx=b.x+20+i*(b.w-68)/2,wy=top+26+j*52,on=(b.s*(i+2)+j*7+i)%3;R(wx,wy,28,34,on?N.lit:'#0004',roof==='dome'||roof==='shroom'?14:3);if(on){L(wx+14,wy+1,wx+14,wy+33,b.c,2.5);L(wx+1,wy+17,wx+27,wy+17,b.c,2.5)}}
   if(b.d){const c=COL[b.d]||(b.d==='inn'?'#ffeadd':'#ffc65c');cx.globalAlpha=.2+(calm?0:.06*Math.sin(t*2+b.s));C(m,G-46,62,c,74);cx.globalAlpha=1;cx.fillStyle='#160a10';cx.beginPath();cx.roundRect(m-30,G-94,60,94,[30,30,0,0]);cx.fill();cx.fillStyle=c;cx.beginPath();cx.roundRect(m-25,G-89,50,89,[25,25,0,0]);cx.fill();P([[m+4,G-88],[m+25,G-66],[m+25,G],[m+4,G]],'#0002');C(m+14,G-40,3.5,'#160a10');
    const nmv=b.d==='inn'?['Гостиница']:b.d==='kiosk'?['Киоск']:W[b.d].sign;const h=nmv.length*17+12;R(m-68,G-106-h,136,h,'#ffeadd',6);nmv.forEach((q,i)=>T(q,m,G-106-h+20+i*17,'#2a0f1f',14));if(S.lights[b.d]){C(m+60,G-106-h,11,'#8fe3cf');L(m+55,G-106-h,m+59,G-102-h,'#0c2f28',3);L(m+59,G-102-h,m+66,G-111-h,'#0c2f28',3)}}
   else{R(m-19,G-64,38,64,'#0005',4)}}
  for(let x=30;x<s.len;x+=230){L(x,G+10,x,G-128,'#150810',5);L(x,G-128,x+20,G-134,'#150810',4);cx.globalAlpha=.13;P([[x+20,G-128],[x-36,G+22],[x+76,G+22]],N.lit);cx.globalAlpha=1;C(x+20,G-128,8,N.lit)}
  cx.globalAlpha=.55;R(0,G+6,s.len,34,N.far);cx.globalAlpha=1;for(let x=0;x<s.len;x+=38)L(x,G+8,x-10,G+38,N.g,2);
  for(const p of s.ps)person(p,G+26,t);
  C(px,G+34,19,'#0009',5);hero(px,G+34,ph,dir);cx.restore();
  if(!calm)for(const q of pt){let x=q[0],y=q[1];if(weather==='snow'){x=(x+Math.sin(t+q[2]*9)*.02+1)%1;y=(y+t*.04*q[2])%1;C(x*VW,y*VH,2.4*q[2],'#fffc')}else if(weather==='rain'){y=(y+t*q[2])%1;L(x*VW,y*VH,x*VW-3,y*VH+13,'#cfe9f544',1.5)}else if(weather==='fire'){C((x+Math.sin(t*.3+q[2]*20)*.04)*VW,(y+Math.cos(t*.4+q[2]*9)*.03)*VH,2,N.lit)}else if(weather==='leaf'){x=(x+t*.03)%1;y=(y+t*.05*q[2])%1;C(x*VW,y*VH,4,'#ff9a5f',2)}else{y=(y-t*.05*q[2]+99)%1;R(x*VW,y*VH,5,7,'#ffeadd77')}}
  if(!S.begun)return;T(s.name[0].toUpperCase()+s.name.slice(1),16,30,'#ffeadd',17,'left');T(`${N.n}, №${S.night}`,16,51,'#ffeaddcc',14,'left','500');}
 function person(p,y,t){const b=calm?0:Math.sin(t*2+p.p)*1.5;if(!p.lamp)C(p.x+5,y+1,22,'#000a',6);cx.save();cx.translate(p.x,y);R(-9,-14,7,14,'#160a10',2);R(3,-14,7,14,'#160a10',2);cx.translate(0,b);P([[-11,-52],[11,-52],[18,-10],[-18,-10]],p.c);P([[3,-52],[11,-52],[18,-10],[6,-10]],'#0003');L(-10,-46,-18,-26,p.c,6);L(10,-46,18,-26,p.c,6);for(let i=0;i<3;i++)C(0,-44+i*11,1.8,'#fff9');
  const e=()=>{C(-4,-66,1.8,'#160a10');C(5,-66,1.8,'#160a10')};
  if(p.h==='cat'){P([[-13,-68],[-11,-86],[-2,-76]],'#3b3038');P([[13,-68],[11,-86],[2,-76]],'#3b3038');C(0,-66,13,'#3b3038',11);C(-5,-67,3,'#ffe27a');C(5,-67,3,'#ffe27a');C(-5,-67,1.2,'#160a10',2.6);C(5,-67,1.2,'#160a10',2.6)}
  else if(p.h==='lamp'){L(0,-52,0,-60,'#160a10',4);P([[-9,-82],[9,-82],[17,-60],[-17,-60]],N.lit);P([[3,-82],[9,-82],[17,-60],[7,-60]],'#0002')}
  else if(p.h==='fish'){C(0,-67,15,'#f08a5d',12);P([[-12,-67],[-24,-77],[-24,-57]],'#f08a5d');C(7,-70,4,'#fff');C(8,-70,2,'#160a10')}
  else if(p.h==='clock'){C(0,-68,15,'#ffeadd');C(0,-68,12,'#fff');L(0,-68,0,-77,'#160a10',2);L(0,-68,6,-65,'#160a10',2)}
  else if(p.h==='cup'){R(-12,-80,24,26,'#ffeadd',6);cx.strokeStyle='#ffeadd';cx.lineWidth=4;cx.beginPath();cx.arc(13,-68,6,-1.5,1.5);cx.stroke();e()}
  else if(p.h==='moon'){cx.fillStyle='#fff1a8';cx.beginPath();cx.arc(0,-68,15,.6,5.2);cx.quadraticCurveTo(-4,-68,12,-59);cx.fill();C(-6,-70,1.8,'#160a10')}
  else{C(0,-65,11,'#f0c09c');R(-13,-76,26,4,'#160a10');R(-8,-90,16,15,'#160a10',2);e();L(-6,-60,6,-60,'#5a3420',3)}cx.restore()}
 cv.onpointerdown=e=>{if(!S.begun)return;const[x]=at(e),wx=x+cam;let o=null,d=52;for(const q of list())if(Math.abs(q.x-wx)<d){d=Math.abs(q.x-wx);o=q}act=o;target=o?o.x:clamp(wx,40,streets[si].len-40)};
 cam=clamp(px-VW/2,0,9999);
 return{key:k=>{if((k==='e'||k==='у'||k==='ArrowUp')&&near)use(near)},api:{streets,use,set:v=>px=v,get si(){return si}}}
}};
const UPS=[['boots','Сапоги-скороходы','Быстрее ходишь по городу',25],['thermos','Термос с храбростью','+1 жизнь в доставке',30],['lens','Карманная лупа','+2 часа в поезде',30],['compost','Мешок компоста','+1 энергия в саду каждый день',35],['rope','Связка досок','Остров: старт с 4 досками',30],['bell','Дверной колокольчик','Монстры ждут на 20 секунд дольше',30]];
function kiosk(){dlg('Киоск «Всё ещё открыто»',`<p>У тебя монет: ${S.coins}</p>`+UPS.map(u=>`<button data-u="${u[0]}" ${S.up[u[0]]||S.coins<u[3]?'disabled':''}>${lampSvg('#ffc65c',S.up[u[0]])}<span>${u[1]}<small>${u[2]}</small></span><b>${S.up[u[0]]?'куплено':u[3]}</b></button>`).join(''),[['Закрыть']]);
 $$('[data-u]').forEach(b=>b.onclick=()=>{const u=UPS.find(q=>q[0]===b.dataset.u);S.coins-=u[3];S.up[u[0]]=1;hud();sfx.ok();kiosk()})}
function finale(){S.ended=true;save();sfx.win();dlg('Маяк горит',`${svg(500,210,`<defs><linearGradient id="dw" x2="0" y2="1"><stop stop-color="#ff9a5f"/><stop offset="1" stop-color="#ffe3a0"/></linearGradient></defs><rect width="500" height="210" rx="14" fill="url(#dw)"/><circle cx="330" cy="150" r="52" fill="#fff6dc"/><path d="M120 46 500 0v120z" fill="#fff" opacity=".45"/><path d="M0 150q120-30 250 0t250 0v60H0z" fill="#b83a45"/><path d="M0 175q120-20 250 0t250 0v35H0z" fill="#7a2741"/><path d="M108 58h24l14 110h-52z" fill="#ffeadd"/><path d="M103 95h34l4 32h-42z" fill="#ff6240"/><path d="M106 36h28v22h-28z" fill="#fff1a8"/><path d="m102 36 18-20 18 20z" fill="#ff6240"/><g transform="translate(190 118)">${heroSvg}</g>`)}<p>Восемь огней сливаются в один луч. Впервые за сто ночей город просыпается на том же месте, где заснул: те же улицы, те же лица, и почтальон знает дорогу домой.</p><p>Ночей в пути: ${S.night}. Заработано и не потрачено монет: ${S.coins}.</p>`,[['Гулять дальше'],['Начать заново',reset]])}
function reset(){Object.assign(S,{night:1,seed:Math.floor(Math.random()*1e6),coins:0,lights:{},found:0,guess:0,up:{},fruit:0,begun:false,ended:false,cx:0});save();go('city')}
