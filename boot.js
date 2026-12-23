/* ===== Запуск ===== */
W.city.line='Узнай Фонарщика три ночи';
function reset(){Object.assign(S,{night:1,seed:Math.floor(Math.random()*1e6),coins:0,lights:{},found:0,guess:0,up:{},fruit:0,begun:false,ended:false,pz:null,best:{},fit:0,fly:'',cut:0,v3:0,choice:0,sp:null,q:null,seen:0,chests:0,ph:{},code:0,ans:[],pn:0,pc:0,box:0,fr:0});save();go('city')}
const RU={ф:'a',в:'d',ц:'w',ы:'s'},key=e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;return RU[k]||k};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='Escape'&&dlgOpen&&$('#dt')?.textContent==='Восемь миров')return closeDlg();if(dlgOpen||e.ctrlKey||e.metaKey||e.altKey)return;const k=key(e);
 if(k.startsWith('Arrow')||k===' '){if(!(k===' '&&e.target.tagName==='BUTTON'&&curId!=='courier'))e.preventDefault()}
 keys.add(k);if(!e.repeat&&!(k==='Enter'&&e.target.tagName==='BUTTON'))cur?.key?.(k)});
addEventListener('keyup',e=>keys.delete(key(e)));
addEventListener('blur',()=>keys.clear());
const leave=f=>{if(curId==='city'||dlgOpen)return f();dlg('Уйти отсюда?','<p>Прогресс этого мира не сохранится.</p>',[['Уйти',f],['Остаться']])};
$('#bCity').onclick=()=>leave(()=>{newNight();go('city')});
$('#bSnd').onclick=()=>{S.sound=!S.sound;hud()};
$('#bMap').onclick=()=>{if(dlgOpen||!cur||shooting)return;dlg('Восемь миров',ORDER.map(i=>`<button data-go="${i}">${lampSvg(COL[i],S.lights[i])}<span>${W[i].name}<small>${W[i].line}</small></span><b>${S.lights[i]?st3(S.best[i]||1):''}</b></button>`).join(''),[['Закрыть']]);
 $$('[data-go]').forEach(b=>b.onclick=()=>{closeDlg();S.begun=true;const i=b.dataset.go;if(i==='city'){if(curId!=='city'||$('#title'))go('city');dlg(W.city.name,`<ul>${W.city.rules.map(x=>`<li>${x}</li>`).join('')}</ul>`)}else{if(i==='island'&&!isleOpen())return dlg('Причал',`<p class="hand">${MARKS.island}</p><p>Эту отметку дедушка обвёл дважды: сюда последним. Сначала зажги остальные семь огней.</p>`,[['Хорошо']]);if(curId==='city'&&$('#title'))go('city');enter(i)}})};
window.claude?.hot?.snapshot?.(()=>({S}));
window.game={S,W,go,get cur(){return cur},tick:(n,dt=.04)=>{for(let i=0;i<n;i++)tick3(dt,false)},draw:()=>tick3(0),get V(){return V}};
hud();
/* библиотека 3D: сначала один адрес, потом запасной */
const LIB=['https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js','https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js','https://unpkg.com/three@0.128.0/build/three.min.js'];
const fail=t=>{$('#stage').innerHTML=`<div class="pad"><h2>${t[0]}</h2><p>${t[1]}</p><button onclick="location.reload()">Попробовать снова</button></div>`};
(function lib(i){if(window.THREE)return boot();if(i>=LIB.length)return fail(['Не загрузилось','Не удалось скачать 3D-движок. Проверь интернет.']);const s=document.createElement('script');let ok=false;const nx=()=>{if(!ok){ok=true;lib(i+1)}};s.src=LIB[i];s.onload=()=>{if(!ok){ok=true;window.THREE?boot():lib(i+1)}};s.onerror=nx;setTimeout(nx,15000);document.head.append(s)})(0);
let booted=false;function boot(){if(booted)return;booted=true;S.begun=false;real0();try{go('city')}catch(e){console.error(e);fail(['3D не запустилось','Этот браузер не смог включить трёхмерную графику. Обнови браузер или открой игру в Chrome или Safari.'])}}
/* шрифты грузятся после игры и не задерживают её */
{const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Caveat:wght@500;700&family=Unbounded:wght@500;700&family=Golos+Text:wght@400;500;700&display=swap';document.head.append(l)}
