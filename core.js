/* шрифты грузятся после игры и не задерживают её */
addEventListener('load',()=>{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Unbounded:wght@500;700&family=Golos+Text:wght@400;500;700&display=swap';document.head.append(l)});
/* старые браузеры не знают roundRect */
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r){let[a,b,c,d]=Array.isArray(r)?r:[r,r,r,r];const m=Math.max(0,Math.min(Math.abs(w),Math.abs(h))/2);[a,b,c,d]=[a,b,c,d].map(v=>Math.max(0,Math.min(v||0,m)));this.moveTo(x+a,y);this.arcTo(x+w,y,x+w,y+h,b);this.arcTo(x+w,y+h,x,y+h,c);this.arcTo(x,y+h,x,y,d);this.arcTo(x,y,x+w,y,a);this.closePath()};
/* ===== Ядро: сохранение, окна, звук, холст ===== */
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>[...e.querySelectorAll(s)];
const rngOf=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=(a,r=Math.random)=>a[Math.floor(r()*a.length)], ri=(a,b,r=Math.random)=>a+Math.floor(r()*(b-a+1));
const shuf=(a,r=Math.random)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const KEY='gorod8';
const S={night:1,seed:Math.floor(Math.random()*1e6),coins:0,lights:{},found:0,guess:0,up:{},fruit:0,sound:true,begun:false,ended:false};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const W={}, ORDER=['city','garden','train','courier','shop','island','light','dream'];
const COL={city:'#ff7a59',garden:'#8ed06b',train:'#ffc65c',courier:'#f78fb3',shop:'#5fd6c9',island:'#58b7f0',light:'#fff1a8',dream:'#c9a6ff'};
const lampSvg=(c,on)=>`<svg viewBox="0 0 20 27"><path d="M7 3a3 3 0 0 1 6 0" fill="none" stroke="#c98d78" stroke-width="2"/><path d="M4 5h12l2 15H2z" fill="${on?c:'#4b1f38'}"/>${on?'<path d="M10 9c4 5 3 9 0 9s-4-4 0-9" fill="#fff"/>':''}<path d="M3 4h14v3H3zM1 20h18v4H1z" fill="#c98d78"/></svg>`;
const nLights=()=>ORDER.filter(i=>S.lights[i]).length;
function hud(){ $('#lamps').innerHTML=ORDER.map(i=>lampSvg(COL[i],S.lights[i])).join('');$('#lamps').setAttribute('aria-label','Собрано огней: '+nLights()+' из 8');$('#cn').textContent=S.coins;$('#bSnd').innerHTML=svg(24,24,'<path d="M3 9h5l6-5v16l-6-5H3z" fill="currentColor"/>'+(S.sound?'<path d="M17 8q4 4 0 8M19.500 5q7 7 0 14" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>':'<path d="m17 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'));$('#bSnd').setAttribute('aria-pressed',S.sound);save()}
let AC;const beep=(f,d=.12,type='triangle',v=.12,slide=0)=>{if(!S.sound)return;try{AC=AC||new (window.AudioContext||webkitAudioContext)();const o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(AC.destination);o.start();o.stop(t+d)}catch(e){}};
const sfx={ok:()=>{beep(520);setTimeout(()=>beep(780,.18),90)},bad:()=>beep(180,.3,'sawtooth',.08,-90),tap:()=>beep(420,.06),jump:()=>beep(300,.16,'triangle',.1,300),flip:()=>beep(700,.2,'sine',.12,-400),win:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>beep(f,.3),i*120))};
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.style.opacity=1;clearTimeout(tt);tt=setTimeout(()=>t.style.opacity=0,2800)};
let dlgOpen=false,backFocus;
function dlg(title,html,btns=[['Понятно']]){dlgOpen=true;keys.clear();const b=$('#box');b.innerHTML=`<h2 id="dt"></h2><div class="wl">${html}</div><div class="row"></div>`;$('#dt').textContent=title;
 btns.forEach(([t,f,q],i)=>{const e=document.createElement('button');e.textContent=t;if(q||i)e.className='q';e.onclick=()=>{closeDlg();f&&f()};$('.row',b).append(e)});$('#dlg').hidden=false;b.scrollTop=0;$('.row button',b)?.focus()}
function closeDlg(){dlgOpen=false;$('#dlg').hidden=true}
/* мир: start(stage) возвращает {stop,key} */
let cur=null,curId='';
const keys=new Set();
function go(id){if(cur?.stop)cur.stop();stopLoop();keys.clear();cur=null;curId=id;const st=$('#stage');st.innerHTML='';st.scrollTop=0;st.style.setProperty('--w',W[id].bg||'#2a0f1f');st.style.setProperty('--wi',W[id].ink||'#ffeadd');
 $('#where').textContent=W[id].name;$('#bCity').hidden=id==='city';hud();cur=W[id].start(st)||{};}
function enter(id){dlg(W[id].name,`<p>${W[id].intro}</p><ul>${W[id].rules.map(r=>`<li>${r}</li>`).join('')}</ul>`,[['Войти',()=>go(id)],['Не сейчас']])}
function newNight(){S.night++;save()}
function win(id,coins,text){const first=!S.lights[id];S.lights[id]=1;S.coins+=coins;hud();sfx.win();if(id!=='city')newNight();
 dlg(first?'Огонь найден':'Получилось снова',`<p>${text}</p><p><b>Монет: +${coins}.</b> ${first?`Огней собрано: ${nLights()} из 8.`:''}</p>`,[['Вернуться в город',()=>go('city')],...(id==='city'?[]:[['Сыграть ещё',()=>go(id)]])])}
function lose(id,text){sfx.bad();dlg('Не вышло',`<p>${text}</p>`,[['Ещё раз',()=>go(id)],['В город',()=>{newNight();go('city')}]])}
/* холст */
let raf=0,cv,cx,VW=800,VH=540,SC=1;
function stopLoop(){cancelAnimationFrame(raf);raf=0}
function loop(st,step,draw){cv=document.createElement('canvas');st.prepend(cv);cx=cv.getContext('2d');let last=0;
 const fr=t=>{raf=requestAnimationFrame(fr);const w=st.clientWidth,h=st.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!w||!h)return;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 SC=Math.min(h/540,w/430);VW=w/SC;VH=h/SC;const dt=Math.min(.04,(t-last)/1000||0);last=t;if(!dlgOpen)step(dt);cx.setTransform(SC*d,0,0,SC*d,0,0);draw(t/1000)};raf=requestAnimationFrame(fr)}
const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/SC,(e.clientY-r.top)/SC]};
const R=(x,y,w,h,c,r)=>{cx.fillStyle=c;cx.beginPath();r?cx.roundRect(x,y,w,h,r):cx.rect(x,y,w,h);cx.fill()};
const C=(x,y,r,c,ry)=>{cx.fillStyle=c;cx.beginPath();cx.ellipse(x,y,r,ry||r,0,0,7);cx.fill()};
const P=(pts,c)=>{cx.fillStyle=c;cx.beginPath();pts.forEach((p,i)=>i?cx.lineTo(p[0],p[1]):cx.moveTo(p[0],p[1]));cx.closePath();cx.fill()};
const L=(x1,y1,x2,y2,c,w)=>{cx.strokeStyle=c;cx.lineWidth=w;cx.lineCap='round';cx.beginPath();cx.moveTo(x1,y1);cx.lineTo(x2,y2);cx.stroke()};
const T=(s,x,y,c,sz=15,al='center',f='700')=>{cx.fillStyle=c;cx.font=`${f} ${sz}px "Golos Text",sans-serif`;cx.textAlign=al;cx.fillText(s,x,y)};
const grad=(y0,y1,...c)=>{const g=cx.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>g.addColorStop(i/(c.length-1),k));return g};
/* герой-курьер, ноги в точке x,y */
function hero(x,y,ph,dir=1,air=false){cx.save();cx.translate(x,y);cx.scale(dir,1);const a=air?.7:Math.sin(ph)*.75;
 for(const s of[-1,1]){const k=a*s;L(0,-22,Math.sin(k)*15,-3+Math.abs(k)*-2,s<0?'#1c2b3f':'#2c405c',7);R(Math.sin(k)*15-4,-6+Math.abs(k)*-2,13,6,'#160c12',3)}
 cx.translate(0,air?0:-Math.abs(Math.cos(ph))*2);
 R(-22,-44,17,20,'#a4623a',4);R(-22,-44,17,7,'#7d4526',4);
 cx.fillStyle='#ff6240';cx.beginPath();cx.moveTo(-9,-54);cx.lineTo(9,-54);cx.lineTo(15,-18);cx.lineTo(-15,-18);cx.closePath();cx.fill();P([[2,-54],[9,-54],[15,-18],[5,-18]],'#d8432a');L(-10,-26,8,-53,'#7d4526',3);
 L(4,-46,12+a*7,-32,'#ff8a68',6);C(12+a*7,-31,4,'#ffd2b0');
 C(1,-64,11,'#ffd2b0');C(6,-65,1.7,'#2a0f1f');L(5,-59,9,-60,'#a34a35',1.6);
 cx.fillStyle='#1f8f86';cx.beginPath();cx.arc(0,-68,12,Math.PI,0);cx.closePath();cx.fill();R(2,-70,17,4,'#166a63',2);R(-9,-57,18,6,'#ffd15c',3);cx.restore()}
const svg=(w,h,s,c='')=>`<svg viewBox="0 0 ${w} ${h}" ${c} aria-hidden="true">${s}</svg>`;
const heroSvg=`<g transform="translate(30 56)"><ellipse rx="14" ry="4" fill="#0004"/><path d="M-9-34h18l5 28h-28z" fill="#ff6240"/><path d="M3-34h6l5 28H6z" fill="#d8432a"/><path d="M-7-8v7M6-8v7" stroke="#1c2b3f" stroke-width="6"/><circle cy="-42" r="9" fill="#ffd2b0"/><path d="M-10-44a10 10 0 0 1 20 0h5v3h-25z" fill="#1f8f86"/></g>`;
const lampBtns=(defs)=>{const d=document.createElement('div');d.id='ctl';defs.forEach(g=>{const s=document.createElement('div');s.className='row';g.forEach(([t,down,up])=>{const b=document.createElement('button');b.textContent=t;b.className='k';b.onpointerdown=e=>{e.preventDefault();down()};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>up&&up();b.onclick=e=>{if(!e.detail){down();up&&setTimeout(up,180)}};b.oncontextmenu=e=>e.preventDefault();s.append(b)});d.append(s)});return d};
