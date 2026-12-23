/* ===== 3D-движок: сцена, свет, фигуры, касания ===== */
let ren=null,V=null,raf3=0;
const TAU=Math.PI*2,GEO={},gg=(k,f)=>GEO[k]||(GEO[k]=f());
const ease=(a,b,dt,k=8)=>a+(b-a)*(1-Math.exp(-k*dt)),angd=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const M=(c,o)=>{const k=c+JSON.stringify(o||0);return V.mats[k]||(V.mats[k]=new THREE.MeshPhongMaterial({color:c,flatShading:true,shininess:6,specular:0x111111,...o}))};
const glow=(c,o)=>{const k='b'+c+JSON.stringify(o||0);return V.mats[k]||(V.mats[k]=new THREE.MeshBasicMaterial({color:c,...o}))};
const mat=c=>typeof c==='string'?M(c):c;
function put(geo,m,x,y,z,p,sx=1,sy=1,sz=1){const e=new THREE.Mesh(geo,mat(m));e.position.set(x,y,z);e.scale.set(sx,sy,sz);const s=!e.material.transparent&&e.material.type!=='MeshBasicMaterial';e.castShadow=s;e.receiveShadow=s;(p||V.scene).add(e);return e}
/* у коробок, цилиндров и конусов y это низ фигуры */
const box=(w,h,d,c,x,y,z,p)=>put(gg('b',()=>new THREE.BoxGeometry(1,1,1)),c,x,y+h/2,z,p,w,h,d);
const cyl=(rt,rb,h,c,x,y,z,p,s=10)=>{const q=(rt/rb).toFixed(2);return put(gg('c'+q+s,()=>new THREE.CylinderGeometry(+q,1,1,s)),c,x,y+h/2,z,p,rb,h,rb)};
const cone=(r,h,c,x,y,z,p,s=8)=>put(gg('k'+s,()=>new THREE.ConeGeometry(1,1,s)),c,x,y+h/2,z,p,r,h,r);
const sph=(r,c,x,y,z,p,sy=1,sz=1)=>put(gg('s',()=>new THREE.SphereGeometry(1,14,10)),c,x,y,z,p,r,r*sy,r*sz);
const rock=(r,c,x,y,z,p,sy=1)=>put(gg('i',()=>new THREE.IcosahedronGeometry(1,0)),c,x,y,z,p,r,r*sy,r);
const dome=(r,c,x,y,z,p,sy=1)=>put(gg('d',()=>new THREE.SphereGeometry(1,16,8,0,TAU,0,Math.PI/2)),c,x,y,z,p,r,r*sy,r);
const ring=(r,t,c,x,y,z,p,arc=TAU)=>put(gg('t'+(t/r).toFixed(2)+arc.toFixed(1),()=>new THREE.TorusGeometry(1,+(t/r).toFixed(2),8,22,arc)),c,x,y,z,p,r,r,r);
const disc=(r,c,x,y,z,p,o=.4,sz=1)=>{const e=put(gg('o',()=>new THREE.CircleGeometry(1,20)),glow(c,{transparent:true,opacity:o,depthWrite:false}),x,y,z,p,r,r*sz,1);e.rotation.x=-Math.PI/2;return e};
const grp=(x=0,y=0,z=0,p)=>{const g=new THREE.Group();g.position.set(x,y,z);(p||V.scene).add(g);return g};
const pickable=(o,fn)=>{o.userData.fn=fn;V.picks.push(o);return o};
const limb=(x,y,z,r,l,c,p,foot)=>{const g=grp(x,y,z,p);cyl(r,r,l,c,0,-l,0,g,7);if(foot)box(r*2.3,r*1.3,r*3.6,foot,0,-l,r*.7,g);return g};
const tube=(a,b,r,c,p)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),e=cyl(r,r,A.distanceTo(B),c,0,0,0,p,7);e.position.copy(A).add(B).multiplyScalar(.5);e.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.sub(A).normalize());return e};
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;t.generateMipmaps=false;V.tex.push(t);return t}
/* табличка с текстом; ширина в метрах */
function sign(lines,w,bg,fg,p,x,y,z,round){const H=round?84:54*lines.length+26,CW=round?84:340,t=tex(CW,H,(g)=>{if(bg){g.fillStyle=bg;g.beginPath();round?g.arc(42,42,42,0,7):g.rect(0,0,CW,H);g.fill()}g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let s=round?58:44;g.font=`700 ${s}px "Golos Text",Arial,sans-serif`;while(lines.some(l=>g.measureText(l).width>316)&&s>18){s-=2;g.font=`700 ${s}px "Golos Text",Arial,sans-serif`}lines.forEach((l,i)=>g.fillText(l,CW/2,round?45:40+i*54))});
 const e=new THREE.Mesh(gg('p',()=>new THREE.PlaneGeometry(1,1)),new THREE.MeshBasicMaterial({map:t,transparent:!bg||!!round,side:THREE.DoubleSide}));V.own.push(e.material);e.scale.set(w,w*H/CW,1);e.position.set(x,y,z);p.add(e);return e}
function setSky(a,b,c){const g=V.sky.geometry,n=g.attributes.position.count,col=[],A=new THREE.Color(a),B=new THREE.Color(b),C=new THREE.Color(c),t=new THREE.Color();for(let i=0;i<n;i++){const y=g.attributes.position.getY(i)/380;y>.0?t.copy(C).lerp(B,Math.min(1,y/.28)).lerp(A,clamp((y-.28)/.6,0,1)):t.copy(C);col.push(t.r,t.g,t.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3))}
/* открыть сцену */
function open3(st,o={}){
 if(!ren){ren=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio||1,1.75));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;wire(ren.domElement)}
 V={scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(o.fov||50,1,.1,700),mats:{},tex:[],own:[],picks:[],w:0,h:0,t:0};
 const vb=document.createElement('div');vb.className='v3';vb.append(ren.domElement);st.append(vb);V.box=vb;if(o.panel){st.className='sp';V.side=document.createElement('div');V.side.className='side';st.append(V.side)}
 V.sky=new THREE.Mesh(new THREE.SphereGeometry(380,18,24),new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false}));V.own.push(V.sky.geometry,V.sky.material);V.scene.add(V.sky);const s=o.sky||['#20304a','#40607a','#90b0c0'];setSky(...s);
 if(o.fog)V.scene.fog=new THREE.Fog(o.fog[0],o.fog[1],o.fog[2]);
 V.hemi=new THREE.HemisphereLight(o.hs||'#ffffff',o.hg||'#554455',o.hi??.75);V.scene.add(V.hemi);
 const L=V.sun=new THREE.DirectionalLight(o.sc||'#fff0d8',o.si??.75);V.sd=o.sd||[18,30,14];const r=o.sr||20;L.castShadow=true;L.shadow.mapSize.set(1024,1024);Object.assign(L.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:1,far:110});L.shadow.bias=-.0012;L.shadow.normalBias=.03;V.scene.add(L,L.target);sunAt(0,0,0);return V}
const sunAt=(x,y,z)=>{V.sun.position.set(x+V.sd[0],y+V.sd[1],z+V.sd[2]);V.sun.target.position.set(x,y,z)};
function stars(n=300,c='#ffffff'){const a=[];for(let i=0;i<n;i++){const u=Math.random()*TAU,v=.12+Math.random()*1.3;a.push(Math.cos(u)*Math.cos(v)*340,Math.sin(v)*340,Math.sin(u)*Math.cos(v)*340)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.PointsMaterial({color:c,size:2,sizeAttenuation:false,fog:false,transparent:true,opacity:.8}));V.own.push(g,p.material);V.scene.add(p);return p}
/* облако частиц: f(массив,i,dt) двигает точку */
function dust(n,c,size,R,H){const a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=(Math.random()-.5)*R;a[i*3+1]=Math.random()*H;a[i*3+2]=(Math.random()-.5)*R}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));const p=new THREE.Points(g,new THREE.PointsMaterial({color:c,size,transparent:true,opacity:.85}));p.frustumCulled=false;V.own.push(g,p.material);V.scene.add(p);p.userData.mv=(vx,vy,vz)=>{for(let i=0;i<n;i++){a[i*3]=wrap(a[i*3]+vx,R);a[i*3+1]=(a[i*3+1]+vy+H)%H;a[i*3+2]=wrap(a[i*3+2]+vz,R)}g.attributes.position.needsUpdate=true};return p}
const wrap=(v,R)=>v>R/2?v-R:v<-R/2?v+R:v;
/* камера смотрит с направления dir так, чтобы все точки влезли */
function frame(pts,dir,tg,mx=.93,my=.9){const c=V.cam,d=new THREE.Vector3(...dir).normalize(),t=new THREE.Vector3(...tg),v=new THREE.Vector3();for(let r=3;r<200;r*=1.035){c.position.copy(t).addScaledVector(d,r);c.lookAt(t);c.updateMatrixWorld();if(pts.every(p=>{v.set(...p).project(c);return v.z<1&&Math.abs(v.x)<mx&&Math.abs(v.y)<my}))break}}
function stopLoop(){cancelAnimationFrame(raf3);raf3=0;if(!V)return;Object.values(V.mats).forEach(m=>m.dispose());V.tex.forEach(t=>t.dispose());V.own.forEach(t=>t.dispose());V.sun.shadow.map?.dispose();V=null}
function size3(){const w=V.box.clientWidth,h=V.box.clientHeight;if(!w||!h)return false;if(w!==V.w||h!==V.h){V.w=w;V.h=h;ren.setSize(w,h);V.cam.aspect=w/h;V.cam.updateProjectionMatrix();V.fit?.()}return true}
function run3(step){V.step=step;let last=0;const me=V,fr=t=>{if(V!==me)return;raf3=requestAnimationFrame(fr);if(window.game?.still)return;const dt=Math.min(.05,(t-last)/1000||0);last=t;tick3(dt)};size3();raf3=requestAnimationFrame(fr)}
function tick3(dt,draw=true){if(!V||!size3())return;const me=V;if(!dlgOpen){V.t+=dt;V.step(dt,V.t)}if(V!==me)return;const s=camIn(dlgOpen?0:dt);V.sky.position.copy(V.cam.position);if(draw)ren.render(V.scene,V.cam);if(s){V.cam.position.copy(s.p);V.cam.quaternion.copy(s.q)}}
/* касания */
const ray=()=>gg('ray',()=>new THREE.Raycaster());
function hit(x,y,list){const r=ren.domElement.getBoundingClientRect(),q=ray();q.setFromCamera({x:(x-r.left)/r.width*2-1,y:1-(y-r.top)/r.height*2},V.cam);return q.intersectObjects(list,true)}
function wire(c){const P=new Map();c.addEventListener('pointerdown',e=>{if(dlgOpen||!V)return;try{c.setPointerCapture(e.pointerId)}catch(_){}const p={x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY,id:e.pointerId,m:0};P.set(e.pointerId,p);V.down?.(p)});
 c.addEventListener('pointermove',e=>{if(!V)return;const p=P.get(e.pointerId);if(!p)return V.hover?.(e.clientX,e.clientY);const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;p.m=Math.max(p.m,Math.hypot(p.x-p.x0,p.y-p.y0));V.drag?.(p,dx,dy)});
 const up=e=>{const p=P.get(e.pointerId);if(!p)return;P.delete(e.pointerId);if(!V)return;V.up?.(p);if(e.type==='pointerup'&&p.m<10&&!dlgOpen){const h=hit(p.x,p.y,V.picks)[0];if(h){let o=h.object;while(o&&!o.userData.fn)o=o.parent;o?.userData.fn(h)}}};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);c.addEventListener('contextmenu',e=>e.preventDefault())}
/* курьер, лицом к +z, рост 1.75 м */
function hero3(x,y,z,p){const g=grp(x,y,z,p),b=grp(0,0,0,g);const la=limb(-.13,.62,0,.085,.58,'#26384f',g,'#1a0f16'),lb=limb(.13,.62,0,.085,.58,'#26384f',g,'#1a0f16');
 cyl(.19,.34,.74,FITS[S.fit][2],0,.52,0,b,9);box(.09,.5,.03,'#7d4526',.02,.66,.29,b).rotation.z=.5;box(.36,.34,.18,'#a4623a',-.02,.66,-.36,b);box(.37,.13,.2,'#7d4526',-.02,.88,-.36,b);
 const aa=limb(-.27,1.16,0,.07,.46,'#ff8a68',b),ab=limb(.27,1.16,0,.07,.46,'#ff8a68',b);sph(.08,'#ffd2b0',0,-.5,0,aa);sph(.08,'#ffd2b0',0,-.5,0,ab);aa.rotation.z=-.16;ab.rotation.z=.16;
 ring(.17,.065,'#ffd15c',0,1.24,0,b).rotation.x=Math.PI/2;sph(.225,'#ffd2b0',0,1.46,0,b);sph(.032,'#2a0f1f',-.08,1.48,.21,b);sph(.032,'#2a0f1f',.08,1.48,.21,b);sph(.035,'#f2b48e',0,1.42,.225,b);dome(.25,FITS[S.fit][3],0,1.52,0,b);if(!S.fit)cyl(.2,.2,.035,'#166a63',0,1.53,.17,b,12);dress(b);
 g.userData={la,lb,aa,ab,b};return g}
function walk(g,ph,air){const u=g.userData,s=air?.8:Math.sin(ph)*.8;u.la.rotation.x=s;u.lb.rotation.x=-s;u.aa.rotation.x=air?-2.4:-s*.8;u.ab.rotation.x=air?-2.4:s*.8;u.b.position.y=air?0:Math.abs(Math.cos(ph))*.05*(ph?1:0)}
const eye=(x,y,z,r,p,iris='#160a10',k=.5)=>{sph(r,'#ffffff',x,y,z,p);sph(r*k,iris,x,y,z+r*.72,p);if(iris!=='#160a10')sph(r*k*.5,'#160a10',x,y,z+r*1.02,p)};
const smile=(x,y,z,r,c,p)=>{const e=ring(r,r*.13,c,x,y,z,p,Math.PI);e.rotation.z=Math.PI;return e};
/* жители города */
function person3(q,x,z,lit){const g=grp(x,0,z),b=grp(0,0,0,g);if(!q.lamp)disc(.62,'#000000',0,.05,0,g,.55);box(.16,.2,.28,'#160a10',-.14,0,.03,g);box(.16,.2,.28,'#160a10',.14,0,.03,g);cyl(.2,.44,1.1,q.c,0,.16,0,b,9);for(let i=0;i<3;i++)sph(.035,'#fff6e8',0,.5+i*.25,.4-i*.075,b);const a1=limb(-.27,1.16,0,.075,.6,q.c,b),a2=limb(.27,1.16,0,.075,.6,q.c,b);a1.rotation.z=-.25;a2.rotation.z=.25;const h=grp(0,1.55,0,b);
 if(q.h==='cat'){sph(.29,'#3b3038',0,0,0,h,.88);cone(.11,.24,'#3b3038',-.17,.17,0,h,4);cone(.11,.24,'#3b3038',.17,.17,0,h,4);for(const s of[-1,1]){sph(.065,glow('#ffe27a'),s*.11,.03,.24,h);sph(.025,'#160a10',s*.11,.03,.3,h,1.8)}sph(.035,'#f78fb3',0,-.05,.28,h)}
 else if(q.h==='lamp'){cyl(.04,.04,.2,'#160a10',0,-.28,0,h);cyl(.18,.38,.46,glow(lit),0,-.1,0,h,12);cyl(.19,.19,.03,'#160a10',0,.36,0,h,12)}
 else if(q.h==='fish'){sph(.34,'#f08a5d',0,0,.05,h,.85,1.1);const t=cone(.24,.34,'#f7b267',0,-.17,-.48,h,4);t.rotation.x=-Math.PI/2;t.position.y=0;eye(-.24,.07,.22,.09,h);eye(.24,.07,.22,.09,h);sph(.09,'#c65a3a',0,-.08,.42,h,.6)}
 else if(q.h==='clock'){const f=cyl(.34,.34,.16,'#c98d3a',0,-.08,0,h,20);f.rotation.x=Math.PI/2;f.position.set(0,.05,0);const w=cyl(.28,.28,.18,'#ffffff',0,0,0,h,20);w.rotation.x=Math.PI/2;w.position.set(0,.05,0);box(.035,.2,.02,'#160a10',0,.05,.1,h);const m=box(.035,.14,.02,'#160a10',.05,.02,.1,h);m.rotation.z=-1.2}
 else if(q.h==='cup'){cyl(.3,.24,.46,'#ffeadd',0,-.2,0,h,14);cyl(.26,.26,.02,'#6b3a22',0,.25,0,h,14);ring(.13,.035,'#ffeadd',.33,.03,0,h);sph(.035,'#160a10',-.1,.05,.27,h);sph(.035,'#160a10',.1,.05,.27,h);smile(0,-.02,.265,.08,'#160a10',h)}
 else if(q.h==='moon'){const r=ring(.25,.12,'#fff1a8',0,.05,0,h,4.2);r.rotation.z=1.1;sph(.035,'#160a10',-.18,.14,.12,h)}
 else{sph(.25,'#f0c09c',0,0,0,h);cyl(.4,.4,.04,'#160a10',0,.15,0,h,14);cyl(.23,.23,.36,'#160a10',0,.17,0,h,14);cyl(.235,.235,.07,q.c,0,.2,0,h,14);box(.26,.05,.06,'#5a3420',0,-.09,.24,h);sph(.03,'#160a10',-.09,.03,.23,h);sph(.03,'#160a10',.09,.03,.23,h)}
 if(q.lamp)g.traverse(e=>e.castShadow=false);g.userData={b,h,q};return g}
