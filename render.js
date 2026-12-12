import * as T from 'three'
import {filmRobots,sceneCamera} from './story'
import {grade} from './support'
import {world,center} from './world'
import {robot} from './robot'
import {levels} from './chapters'
export function renderer(canvas,opt){
 let R,env,actors,shadows,flags,cells,danger,cart,rain,level=-1
 let cameras=[0,1].map(()=>new T.PerspectiveCamera(51,1,.08,145))
 let aa=opt.aa
 function reset(){if(R){R.dispose();let fresh=canvas.cloneNode();canvas.replaceWith(fresh);canvas=fresh}
 R=new T.WebGLRenderer({canvas,antialias:opt.aa,powerPreference:'low-power'});R.setScissorTest(true);R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.needsUpdate=true}
 reset()
 function load(l){
 if(level===l)return env
 if(env){let mats=new Set();env.scene.traverse(m=>{m.geometry?.dispose();if(m.material)mats.add(m.material)});mats.forEach(m=>{m.map?.dispose();m.normalMap?.dispose();m.roughnessMap?.dispose();m.dispose()})}
 level=l;env=world(l,levels[l])
 R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.shadowMap.autoUpdate=false
 let sun=env.sun;sun.castShadow=true;sun.position.set(14,34,-4);sun.target.position.set(0,0,-18);env.scene.add(sun.target)
 Object.assign(sun.shadow.camera,{left:-23,right:23,bottom:-23,top:23,near:1,far:80});sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.045;sun.shadow.bias=-.00045
 env.scene.traverse(m=>{if(m.isInstancedMesh&&!m.material.transparent){m.castShadow=true;m.receiveShadow=true}})
 R.shadowMap.needsUpdate=true
 let {scene,box,add,ball,cube,shade}=env
 actors=[robot(0),robot(1)];scene.add(...actors)
 let gear=new T.Group();scene.add(gear);env.gear=gear
 let metal=new T.MeshStandardMaterial({color:0xffb449,metalness:.32})
 gear.add(new T.Mesh(new T.TorusGeometry(.35,.11,8,16),metal))
 for(let i=0;i<8;i++){let m=new T.Mesh(new T.BoxGeometry(.14,.19,.18),metal),a=i*Math.PI/4;m.position.set(.45*Math.cos(a),.45*Math.sin(a),0);m.rotation.z=a;gear.add(m)}
 let sparks=new T.Group();scene.add(sparks);env.sparks=sparks
 for(let i=0;i<24;i++){let m=new T.Mesh(new T.OctahedronGeometry(.057),new T.MeshBasicMaterial({color:i%2?0xffffb5:0x90fff9}));sparks.add(m)}
 shadows=actors.map(()=>shade(0,0,2.9,1.76,true))
 flags=[0x65f5ff,0xffb040].map(color=>{let m=new T.Mesh(new T.OctahedronGeometry(.33),new T.MeshBasicMaterial({color}));scene.add(m);return m})
 cells=Array.from({length:5},()=>add(cube,0,0,0,.46,.46,.46,new T.MeshBasicMaterial({color:0x61ffad}),0,true))
 danger=cells.map(()=>[add(l===5||l===1?new T.DodecahedronGeometry(.5):cube,0,.48,0,1.8,.96,1.1,l===5?0x704b39:0xd6411e,0,true),box(0,.04,0,11,.03,1.6,new T.MeshBasicMaterial({color:0xff5634,transparent:true,opacity:.55}),0,true)])
 if([2,3,4,6].includes(l))for(let [m] of danger){
 for(let s of [-1,1]){
 let tire=add(ball,s*.31,-.28,.49,.26,.54,.22,0x1c2f36,0,true);m.add(tire)
 let bar=box(s*.25,.03,.51,.14,.67,.025,0xffd278,0,true);bar.rotation.z=-.4;m.add(bar)}
 m.add(box(0,.57,0,.22,.18,.3,0xffb72b,0,true))}
 cart=new T.Group();scene.add(cart)
 function part(g,x,y,z,w,h,d,c){cart.add(add(g,x,y,z,w,h,d,c,0,true))}
 part(cube,0,.42,0,1.75,.34,1.45,0x265051)
 for(let s of [-1,1])for(let j of [-1,1])part(ball,s*.79,.29,j*.54,.4,.58,.58,0x222834)
 part(ball,0,1,0,.83,.83,.83,new T.MeshBasicMaterial({color:0x89ffea}))
 for(let i=0;i<3;i++){let ring=new T.Mesh(new T.TorusGeometry(.58,.053,8,32),new T.MeshStandardMaterial({color:0xe99738}));ring.position.y=1;ring.rotation.y=i*1.05;cart.add(ring)}
 rain=new T.Group();scene.add(rain)
 if(l===5){let geo=new T.BufferGeometry(),pos=Array.from({length:1500},(_,i)=>i%3===0?Math.random()*20-10:i%3===1?Math.random()*15:-Math.random()*40);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));rain.add(new T.Points(geo,new T.PointsMaterial({color:0xc0dcef,size:.07})))}
 return env}
 function draw(g,mode,t,intro){
 let l=g.l,play=['play','pause','fail'].includes(mode),win=mode==='win',menu=!play&&!win&&mode!=='intro',a=g.action()
 if(aa!==opt.aa){aa=opt.aa;reset()}
 let H=opt.res,W=Math.round(H*innerWidth/innerHeight/2)*2
 if(env.texture!==opt.texture){
 env.texture=opt.texture;env.scene.traverse(m=>{let t=m.material?.map;if(t){t.anisotropy=[1,4,8][opt.texture];t.needsUpdate=true}})}
 if(canvas.width!==W||canvas.height!==H)R.setSize(W,H,false)
 canvas.style.filter=opt.bright===100?'none':'brightness('+opt.bright+'%)'
 env.scene.fog.density=[.024,.019,.015][opt.quality];env.sun.intensity=l===5&&g.action()?.k==='rescue'?.05:2.15+(l===2&&g.step>3?1.2:0)
 env.scene.children.find(m=>m.isHemisphereLight).intensity=l===5&&g.action()?.k==='rescue'?.41:1.88
 env.animate(g,opt.motion?1:t,opt,win?intro:0)
 if(l===5)env.scene.fog.density*=1.16+.11*Math.sin(t*.23)
 let segment=Math.floor(Math.max(0,g.ps[0].z-20)/26)
 if(env.segment!==segment||env.sun.castShadow!==!!opt.shadow){env.segment=segment;env.sun.castShadow=!!opt.shadow;env.sun.position.z=-4-segment*26;env.sun.target.position.z=-18-segment*26;R.shadowMap.needsUpdate=true}
 env.sway.forEach((m,j)=>m.rotation.z=opt.motion?0:.045*Math.sin(t+j))
 env.dynamic.forEach(f=>f(g))
 let z=Math.min(...g.ps.map(p=>p.z))
 env.gear.visible=a?.k==='gear'&&play
 if(env.gear.visible){let p=g.ps[1];env.gear.position.set(g.part?p.x:center(a.z-4,l)+2.65,g.part?p.y+1.1:1.15,g.part?-p.z+.5:4-a.z);env.gear.rotation.z=t}
 env.sparks.visible=g.reward>0&&play&&!opt.motion
 if(env.sparks.visible)env.sparks.children.forEach((m,i)=>{let p=g.ps[i%2],r=1-g.reward;m.position.set(p.x+Math.sin(i*5)*r*1.8,1+r*(1+i%4)-r*r,-p.z+Math.cos(i)*r);m.scale.setScalar(g.reward)})
 rain.visible=z>29;rain.position.set(0,2-(t*5)%3,7-z)
 cart.position.set(g.cargo.x,a?.k==='carry'&&g.ready?.42:0,-g.cargo.z)
 cart.scale.setScalar(play?.82:1)
 if(menu)cart.position.set(center(8,l),0,-8)
 if(mode==='intro')cart.position.set(2.55,0,-3.6)
 cart.children[5].material.color.set(g.cargo.hit>1.35?0xff583d:0x89ffea)
 if(mode==='intro'&&intro<20)cart.children[5].material.color.set(0x284359)
 cart.children.slice(6).forEach((m,j)=>m.rotation.y=j*1.05+t*(mode==='intro'&&intro<20?.05:.8))
 cart.rotation.y=.06*Math.sin(t)
 cells.forEach((m,j)=>{let c=g.cells[j];m.visible=!!c&&!c.used&&play;if(c){m.position.set(c.x,.9+.1*Math.sin(t*3),-c.z);m.rotation.set(.7,t,.7)}})
 danger.forEach(([m,b],j)=>{let h=g.hazards[j];m.visible=!!h?.active&&play;b.visible=!!h?.warn&&play;if(h){m.position.set(h.x,.52,-h.z);b.position.set(center(h.z,l),.04,-h.z);b.material.opacity=.35+.2*Math.sin(t*12)}})
 actors.forEach((m,i)=>{
 let p=g.ps[i],s=i?1:-1
 m.position.set(p.x,p.y,-p.z)
 if(menu)m.position.set(.9+s*1.08,0,-1+s*.24)
 if(win)m.position.set(center(g.cargo.z,l)+s*1.42,0,-g.cargo.z+.2)
 if(menu||win||mode==='intro')m.rotation.y=-s*.28-.13
 else m.rotation.y+=Math.atan2(Math.sin(p.angle-m.rotation.y),Math.cos(p.angle-m.rotation.y))*.45
 m.animate(p,t,win||g.reward>.44?'win':p.pose||g.warning&&'fear')
 if(mode==='intro')filmRobots(m,i,intro,p)
 shadows[i].visible=!!opt.shadow;shadows[i].position.set(m.position.x,.035,m.position.z)
 flags[i].visible=play&&!!a
 if(play&&a){let b=g.target(i);flags[i].visible=b.key!==-1&&(a.k!=='code'||b.revive);flags[i].position.set(b.x,2.7+.16*Math.sin(t*3),-b.z);flags[i].rotation.y=t}
 })
 let lifted=[]
 if(l===5)for(let m of env.scene.children)if(!m.isInstancedMesh&&!m.isLight){
 let h=grade(-m.position.z,l);m.position.y+=h;lifted.push([m,h])}
 for(let i=0;i<(play?2:1);i++){
 let cam=cameras[i],p=g.ps[i],w=play?W/2:W
 cam.aspect=w/H;cam.fov=play?59:44;cam.updateProjectionMatrix()
 if(play){
 let eye=SR_PHYSICS.camera([p.x,p.y+1.38+opt.distance*.046,p.z-opt.distance*.1],[p.x,p.y+1.38,p.z],SR_PHYSICS.nearby(env.boxes,p,7))
 let shake=opt.shake&&!opt.motion&&p.hit>.95?.05*Math.sin(t*100):0
 let distance=p.z-eye[2]
 if(distance<1.7){eye=SR_PHYSICS.camera([p.x,p.y+3.7,p.z-1.1],[p.x,p.y+1.38,p.z],SR_PHYSICS.nearby(env.boxes,p,5))}
 let desired=new T.Vector3(eye[0]+shake,eye[1],-eye[2])
 if(opt.smooth&&distance>5&&cam.position.distanceTo(desired)<1.3){
 let next=cam.position.clone().lerp(desired,.55)
 let safe=SR_PHYSICS.camera([next.x,next.y,-next.z],[p.x,p.y+1.38,p.z],SR_PHYSICS.nearby(env.boxes,p,7))
 cam.position.set(safe[0],safe[1],-safe[2])
 }else cam.position.copy(desired)
 cam.lookAt(p.x,.95+p.y,-p.z-Math.min(2,distance*.32))
 }else if(win){let x=g.cargo.x,n=g.cargo.z;cam.position.set(x+(opt.motion?0:1.25*Math.sin(intro*.43)),2.2,6.9-n);cam.lookAt(x,1.1,-n)}
 else if(mode==='intro')sceneCamera(cam,intro,opt.motion)
 else{cam.position.set(-.65+(opt.motion?0:.17*Math.sin(t*.3)),1.51,Math.max(5.1,9/cam.aspect));cam.lookAt(-.68,1.56,-1)}
 if(l===5)cam.position.y+=grade(p.z,l)
 R.setScissor(i*w,0,w,H);R.setViewport(i*w,0,w,H);R.render(env.scene,cam)
 }
 for(let [m,h] of lifted)m.position.y-=h
 if(win&&l===6){env.sun.color.set(intro>1.6?0xffcb89:0xd7e4f5);env.scene.fog.color.set(intro>1.6?0xffdd9c:0xb9cdda)}
 }
 return {load,draw}
}
