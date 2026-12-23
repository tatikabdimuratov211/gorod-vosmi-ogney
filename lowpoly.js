/* ===== Персонажи в стиле low poly: крупные грани, чистый цвет, без текстур ===== */
const LP={};
/* каждая грань получает свой оттенок, поэтому форма читается даже в тени */
function lpFin(g,v=.075){const q=g.index?g.toNonIndexed():g;q.computeVertexNormals();const p=q.attributes.position,c=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i+=3){const h=Math.sin((i/3+1)*127.1+p.getX(i)*311.7+p.getY(i)*74.7)*43758.55,k=1-v+(h-Math.floor(h))*v*2;c.fill(k,i*3,i*3+9)}
 q.setAttribute('color',new THREE.BufferAttribute(c,3));return q}
const lpGet=(k,f,v)=>LP[k]||(LP[k]=lpFin(f(),v));
function lpGeo(e){const g=e.geometry,a=g.parameters||{},t=g.type,s=e.scale;
 if(g===GEO.coat)return lpGet('coat',()=>new THREE.LatheGeometry([[.35,.35],[.29,.5],[.215,.8],[.24,1.03],[.15,1.22]].map(p=>new THREE.Vector2(...p)),8).scale(1.06,1,.9));
 if(g===GEO.cape)return lpGet('cape',()=>new THREE.LatheGeometry([[.315,.92],[.24,1.1],[.12,1.24]].map(p=>new THREE.Vector2(...p)),8));
 if(t==='SphereGeometry'){if(a.thetaLength<3)return lpGet('dome',()=>new THREE.SphereGeometry(1.07,8,3,0,TAU,0,Math.PI/2));const d=s.x<.03?0:1;return lpGet('s'+d,()=>new THREE.IcosahedronGeometry(1.05,d))}
 if(t==='CylinderGeometry'||t==='ConeGeometry'){const n=a.radialSegments;if(n<=6)return lpGet('n'+g.uuid,()=>g.clone());const thin=s.y<s.x*.6,m=thin?10:s.x>.5?9:7;return t==='ConeGeometry'?lpGet('k'+m,()=>new THREE.ConeGeometry(1.04,1,m)):lpGet('c'+a.radiusTop+'_'+m,()=>new THREE.CylinderGeometry(a.radiusTop*1.04,1.04,1,m))}
 if(t==='TorusGeometry')return lpGet('t'+a.tube+'_'+a.arc,()=>new THREE.TorusGeometry(1,a.tube*1.08,5,Math.max(5,Math.round(a.arc/TAU*10)),a.arc));
 if(t==='BoxGeometry')return lpGet('b'+[a.width,a.height,a.depth].map(q=>q.toFixed(3)),()=>new THREE.BoxGeometry(a.width,a.height,a.depth),.045);
 if(t==='PlaneGeometry'||t==='CircleGeometry')return g;
 return lpGet('n'+g.uuid,()=>g.clone())}
function lpMat(m){if(m.type==='MeshBasicMaterial'||m.userData.lp)return m;const k='lp'+m.uuid;if(V.mats[k])return V.mats[k];
 const cl=m.color.clone(),mx=Math.max(cl.r,cl.g,cl.b);if(mx>.72)cl.multiplyScalar(.72/mx);/* белое не выгорает, грани видны */
 const q=new THREE.MeshStandardMaterial({color:cl,emissive:m.emissive,emissiveIntensity:m.emissiveIntensity,transparent:m.transparent,opacity:m.opacity,side:m.side,roughness:.88,metalness:0,envMapIntensity:.55,vertexColors:true});q.userData.lp=1;return V.mats[k]=q}
function lowpoly(g){g.traverse(e=>{if(!e.isMesh||e.isInstancedMesh||e.userData.lp)return;const b=e.material.type==='MeshBasicMaterial';if(b&&e.material.map)return;e.geometry=lpGeo(e);e.material=lpMat(e.material);e.userData.lp=1});return g}
hero3=(f=>(...a)=>lowpoly(f(...a)))(hero3);person3=(f=>(q,...a)=>{const g=f(q,...a),c={cat:'#3b3038',fish:'#f08a5d',man:'#f0c09c'}[q.h]||'#fff3e0';for(const l of g.userData.b.children)if(l.type==='Group'&&Math.abs(l.position.x)>.2){const s=sph(.09,c,0,-.64,.02,l);if(q.lamp)s.castShadow=false}return lowpoly(g)})(person3);shade3=(f=>(...a)=>lowpoly(f(...a)))(shade3);pass3=(f=>(...a)=>lowpoly(f(...a)))(pass3);robot3=(f=>(...a)=>lowpoly(f(...a)))(robot3);dreamer=(f=>(...a)=>lowpoly(f(...a)))(dreamer);
for(const m of MON){const f=m[2];m[2]=g=>{f(g);lowpoly(g)}}
for(const o of ODD){const f=o.m;o.m=g=>{f(g);lowpoly(g)}}
