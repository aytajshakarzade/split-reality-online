import {timed,staging,createCargo,updateCargo} from './cargo'
import {support} from './support'
import {ledger,confirmRoute,spawnZ,combined,onApproach} from './routes'
import {center,width} from './world'
import {levels} from './chapters'
import {board,command} from './puzzles'
export const defaults=['KeyW','KeyS','KeyA','KeyD','Space','KeyF','KeyQ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ControlRight','Enter','ShiftRight']
export function simulation(l,env,opt,event,step=0){
 const steps=levels[l],P=SR_PHYSICS,C=z=>center(z,l)
 let g={l,step,cargo:createCargo(l),ready:false,damage:0,falls:0,done:ledger(l,steps,step),delta:0,time:0,held:0,idle:0,phase:0,revives:0,stars:0,hint:0,timer:0,warning:'',flash:0,tries:0}
 const spawn=()=>spawnZ(l,steps,g.step)
 let z0=spawn()
 let ps=g.ps=[-1,1].map(s=>({x:C(z0)+s*1.3,z:z0,y:0,vx:0,vy:0,vz:0,hit:0,hp:100,jump:0,land:0,angle:Math.PI,safe:z0}))
 env.dynamic.forEach(f=>f(g))
 for(let p of ps)for(let j=0;j<80&&P.blocked(p.x,0,p.z,env.boxes);j++){p.z+=.2;p.x=C(p.z)+(p===ps[0]?-1.3:1.3);p.safe=p.z}
 let hazards=g.hazards=l?Array.from({length:l>4?5:3},(_,i)=>({z:[[0],[16,28,45],[16,30,53],[16,26,55],[16,28,52],[19,32,44,72,80],[17,28,47,66,92]][l][i],x:0,active:false})):[]
 let cells=g.cells=[12,31,55,73,91].filter((z,i)=>z<steps.at(-1).z&&i%(opt.diff+1)===0).map(z=>({z,x:C(z)-3.45}))
 g.action=()=>steps[g.step]
 g.order=()=>[[2,0,1,2,1],[1,2,0,2,0],[0,2,1,0,1]][l===2?0:l===4?1:2].slice(0,3+opt.diff)
 g.target=i=>{
 let a=g.action(),{z,k}=a,u=i?2.5:-2.5,p=ps[1-i]
 if(!p.hp)return {x:p.x,z:p.z,key:5,revive:true}
 if(timed(k)&&!g.ready){let n=staging(steps,g.step);return {x:C(n)+(i?1.52:-1.52),z:n,key:5,ready:true}}
 if(k==='finish')return {x:C(z)+(i?1.64:-1.64),z,key:5,dock:true}
 if(k==='gear'&&i&&!g.part)return {x:C(z-4)+2.65,z:z-4,key:5}
 if(k==='handle')return {x:i?C(25)+1.46:C(22)-2.5,z:i?23.15:22,key:i?5:6}
 if(k==='push')return {x:i?C(25)-1.7+4.05*g.held/a.time:C(22)-2.5,z:i?23.15:22,key:6}
 if(k==='rescue')return {x:C(z)+(i?1:-1),z,key:null}
 if(k==='code'){let j=g.order()[g.phase];return {x:C(z)+(j-1)*3,z,key:i===g.phase%2?5:-1}}
 if(k==='relay'&&i)return {x:C(z+10)+2,z:z+10,key:5}
 if(['meet','alley','finish','wind','run','carry'].includes(k))return {x:C(z)+u*.54,z,key:null}
 if(k==='clear')return {x:C(z)+u*.67,z:z-.5,key:6}
 if(combined.includes(k)&&!(l===0&&k==='power'))return {x:C(z)+u,z,key:6}
 return {x:C(z)+u,z,key:a.role===2||a.role===i?(['inspect','recover','balance'].includes(k)?5:6):-1}
 }
 function hit(p,n){if(p.hp&&p.hit<=0){g.damage++;p.hp=Math.max(0,p.hp-Math.round(n*[.55,1,1.4][opt.diff]));p.hit=1.25;event('hit')}}
 function fail(){g.over=true;event('fail')}
 function advance(){
 if(!confirmRoute(g,steps)||!onApproach(g))return
 let task=g.action()
 if(task.k==='finish'&&(!g.cargo.docked||!g.ps.every(p=>Math.abs(p.z-task.z)<2.2&&Math.abs(p.x-C(task.z))<4)||g.l===6&&!steps.slice(0,g.step).some(a=>a.k==='carry')))return
 g.done.push([l,g.step,task.k,task.z].join('/'))
 g.ready=false;g.prepare=0;g.armed=[false,false]
 ps.forEach(p=>{p.paid=false;p.hp=Math.min(100,p.hp+3)})
 g.part=false;g.crossed=false;g.bridge=false;g.reward=1;g.green=false;g.left=0
 if(++g.step===steps.length){g.over=true;event('win');return}
 g.held=g.phase=g.idle=g.timer=g.hint=g.flash=0;event('save')}
 function wrong(p){hit(p,15);g.phase=g.held=0;g.flash=2;g.tries++}
 g.tick=(dt,keys,taps)=>{
 if(g.over||!confirmRoute(g,steps))return
 g.delta=dt;g.reward=Math.max(0,(g.reward||0)-dt)
 g.moving=false
 let a=g.action(),{z,k}=a,t=g.time+=dt,d=opt.diff
 g.idle+=dt;g.hint-=dt;g.flash-=dt;g.warning=''
 env.dynamic.forEach(f=>f(g))
 if(g.choose){
 if(taps.has(opt.keys[9]))g.lane=-1
 if(taps.has(opt.keys[10]))g.lane=1
 if(g.lane&&keys.has(opt.keys[5])&&keys.has(opt.keys[12])){
 g.cargo.side=g.lane;g.choose=false
 if(g.lane<0)g.cargo.integrity=Math.min(100,g.cargo.integrity+25)
 else ps.forEach(p=>p.hp=Math.min(100,p.hp+20))
 advance()}
 return}
 if(k==='rescue'&&!g.blackout){
 g.blackout=true;ps[1].hp=0;ps[1].vy=0;ps[1].y=0;event('hit')}
 if(g.board){
 let b=g.board
 for(let i of [0,1]){
 let press=j=>taps.has(opt.keys[7*i+j])
 if(press(5)){command(b,i,0);event('pickup')}
 if(b.type==='grid'&&(press(2)||press(3)))command(b,i,press(2)?-1:1)
 }
 if(b.value===b.goal&&b.used===3){if(d===2&&b.type==='grid')g.solvedHard=true;g.board=null;if(l===4&&k==='scan')g.choose=true;else advance()}
 return}
 let wind=l===1||l===6&&g.step<3,cycle=t%7,dir=Math.sin(Math.floor(t/7)*4+1)>0?1:-1
 g.gust=wind&&cycle>4
 if(k==='relay'&&!g.bridge)g.warning='⚠  ↓'
 if(wind&&cycle>2.5)g.warning=dir>0?'→ → →':'← ← ←'
 for(let [j,h] of hazards.entries()){
 let f=(t+j*1.9)%5;h.active=f>3;h.warn=f>1.6;h.x=C(h.z)+(f-4)*5.8
 if(h.warn&&ps.some(p=>Math.abs(p.z-h.z)<5))g.warning='⚠  '+(h.active?'→':'…')
 }
 if(l===2&&t%4>1.6&&ps.some(p=>Math.abs(p.z-40)<5))g.warning='⚠  ϟ'
 if(g.platform&&ps.some(p=>Math.abs(p.z-g.platform.z)<6))g.warning=g.platform.x>C(g.platform.z)?'↔  →':'←  ↔'
 if(timed(k)&&g.ready){
 g.timer+=dt;g.left=(k==='sync'?19:k==='run'?14:21)*[1.6,1,.76][d]-g.timer
 if(g.left<=0)return fail()}
 updateCargo(g,env,steps,dt,d,event)
 if(!g.cargo.integrity)return fail()
 if(g.warning&&!g.was)event('warn');g.was=g.warning
 for(let [i,p] of ps.entries()){
 p.hit-=dt;p.land-=dt;p.jump-=dt;p.pose=''
 if(p.falling){
 p.vy-=17*dt;p.y+=p.vy*dt
 if(p.y< -3.2){
 let n=g.platform?g.platform.z-3.9:steps.find(t=>t.k==='relay').z+1
 p.z=n;p.x=C(n)+(i?1.36:-1.36);p.y=p.vy=p.vz=p.vx=0;p.falling=false;g.falls++;hit(p,32)}
 continue}
 if(!p.hp)continue
 let q=ps[1-i],held=n=>+keys.has(opt.keys[i*7+n]),dx=held(3)-held(2),dz=held(0)-held(1),v=(k==='carry'&&g.ready?4:5.6)/Math.max(1,Math.hypot(dx,dz))
 if(dx||dz)p.angle=Math.atan2(dx,-dz)
 if(taps.has(opt.keys[i*7+4]))p.jump=.17
 if(p.jump>0&&p.y===0){p.vy=6.8;p.jump=0;event('jump')}
 let sheltered=l===1&&[10,30,50,70].some(b=>Math.abs(p.z-b)<3)
 p.vx+=(dx*v+(g.gust&&!sheltered?(g.step>2?1.5:4.7)*[.65,1,1.16][d]*dir:0)-p.vx)*dt*14
 p.vz+=(dz*v-p.vz)*dt*14
 let boxes=P.nearby(env.boxes,p,3)
 if(!g.cargo.moving&&Math.hypot(p.x-g.cargo.x,p.z-g.cargo.z)>1.29)
 boxes.push(P.box(g.cargo.x,.73,g.cargo.z,1.42,1.46,1.25))
 boxes.push(P.box(q.x,q.y+1,q.z,.98,2,.98))
 let prev=[p.x,p.z]
 let ride=g.platform&&Math.abs(p.z-g.platform.z)<2.5&&p.y===0?g.platform.v:0
 P.move(p,(p.vx+ride)*dt,p.vz*dt,boxes)
 p.z=Math.max(-2,Math.min(steps.at(-1).z+3,p.z))
 if(k==='carry'&&g.ready&&Math.hypot(p.z-q.z,p.x-q.x)>5){
 let r=Math.hypot(p.z-q.z,p.x-q.x),stretch=Math.min(.08,r-4.98)
 P.move(p,(q.x-p.x)*stretch/r,(q.z-p.z)*stretch/r,boxes)
 if(Math.hypot(p.z-q.z,p.x-q.x)>5.5&&r>Math.hypot(prev[1]-q.z,prev[0]-q.x))[p.x,p.z]=prev
 g.warning='↔  ≤ 5 m'}
 p.vy-=17*dt;let y=p.y
 let floor=support(g,p,steps)
 if(P.vertical(p,dt,boxes,floor)&&y>0)p.land=.2
 if(floor<0&&p.y<-.035){p.falling=true;event('warn');continue}
 let offset=p.x-C(p.z),edge=width(p.z,l)
 if(k==='relay'&&i===1&&p.z>z+3&&p.z<z+8&&g.bridge)g.crossed=true
 
 if(l===2&&Math.abs(p.z-40)<1.4&&p.y<.65&&t%4>2.5)hit(p,24)
 if(Math.abs(offset)>edge+.3){
 hit(p,43);p.z=p.safe;p.x=C(p.z)+(i?1.3:-1.3);p.y=p.vy=p.vx=p.vz=0
 if(P.blocked(p.x,0,p.z,env.boxes)){p.z=1;p.x=C(1)+(i?1.3:-1.3)}
 }else if((!g.platform||Math.abs(p.z-g.platform.z)>3)&&Math.abs(offset)<2&&p.y===0&&!P.blocked(C(p.z)+(i?1.3:-1.3),0,p.z,boxes))p.safe=p.z
 for(let h of hazards)if(h.active&&Math.abs(p.z-h.z)<1.05&&Math.abs(p.x-h.x)<1.4&&p.y<.86)hit(p,36)
 for(let c of cells)if(!c.used&&Math.hypot(p.z-c.z,p.x-c.x)<1.15){p.hp=Math.min(100,p.hp+35);c.used=true;g.stars++;event('pickup')}
 }
 if(ps.some(p=>p.falling))return
 if(ps.every(p=>!p.hp))return fail()
 let targets=ps.map((p,i)=>g.target(i)),near=(p,b,r=2.15)=>Math.hypot(p.x-b.x,p.z-b.z)<r
 let good=ps.map((p,i)=>{let b=targets[i];if(!p.hp||b.key===-1)return false
 let ok=near(p,b,b.key===null?3:2.15)&&(b.key===null||keys.has(opt.keys[i*7+b.key]))
 if(ok&&b.key!==null)p.pose=b.revive?'help':k==='push'&&i?'push':'act'
 if(ok&&b.key===6&&!p.paid){p.paid=true;p.hp=Math.max(1,p.hp-[2,4,6][d])}
 return ok})
 let down=ps.findIndex(p=>!p.hp)
 if(down>=0){
 g.bridge=false
 let p=ps[down],safe=!hazards.some(h=>h.active&&Math.abs(p.z-h.z)<1.2&&Math.abs(p.x-h.x)<2)
 g.rescue=good[1-down]&&safe?(g.rescue||0)+dt:0
 if(g.rescue>[.48,1,1.4][d]){p.hp=[70,48,32][d];p.hit=2;g.rescue=0;g.revives++;event('revive');if(k==='rescue')advance()}
 return}
 if(!onApproach(g))return
 if(timed(k)&&!g.ready){
 g.prepare=good.every(Boolean)?(g.prepare||0)+dt:0
 if(g.prepare>.52&&(k!=='carry'||g.cargo.z>=staging(steps,g.step)-4.2)){g.ready=true;g.timer=0;event('pickup')}
 return}
 if(k==='code'){
 let i=g.phase%2,p=ps[i]
 if(taps.has(opt.keys[7*i+5])&&Math.abs(p.z-z)<2.2){
 let choice=Math.round((p.x-C(z))/3)+1
 if(choice===g.order()[g.phase]&&good[i]){event('pickup');if(++g.phase===g.order().length)advance()}
 else wrong(p)}
 return}
 if(k==='gear'&&!g.part){
 if(good[1]){g.part=true;event('pickup')}
 return}
 if(k==='gear'&&g.part)ps[1].pose='carry'
 if(k==='carry'&&g.ready)ps.forEach(p=>p.pose='carry')
 if(k==='relay'){
 g.bridge=good[0]&&ps[0].z<z+1.5
 if(!g.bridge&&g.crossed){g.crossed=false;if(ps[1].z>=z+8.5){ps[1].z=z+1;ps[1].x=C(z+1)+1.45}event('warn')}
 
 }
 
 if(k==='sync'){
 g.green=t%3>[1,1.6,2.1][d]
 if(!g.green){if(good.every(Boolean)&&(taps.has(opt.keys[6])||taps.has(opt.keys[13])))wrong(ps[1]);g.armed=[false,false];g.held=0;return}
 g.armed??=[false,false];for(let i of [0,1])if(good[i]&&taps.has(opt.keys[i*7+6]))g.armed[i]=true
 if(!g.armed.every(Boolean))return}
 let ok=a.role===2||combined.includes(k)&&!(l===0&&k==='power')||k==='handle'?good.every(Boolean):good[a.role]
 if(k==='relay')ok=ok&&g.bridge&&g.crossed&&ps[1].z>z+8
 if(k==='carry')ok=ok&&g.cargo.z>=z-4.8
 if(k==='finish')ok=ok&&g.cargo.docked&&ps.every(p=>Math.abs(p.z-z)<2.2)
 if(k==='push'&&ok){
 let next=C(25)+6.25*Math.min(1,(g.held+dt)/a.time)
 let moving=P.box(next,1.2,25,8.36,2.4,2.25)
 if(ps.some(p=>P.overlap(p.x,p.z,moving)))ok=false
 else {g.moving=true;if(Math.floor(g.held*5)!==Math.floor((g.held+dt)*5))event('roll')}
 }
 if(k==='balance'&&Math.abs(ps[0].z-ps[1].z)>4&&ps.some(p=>near(p,{x:C(z),z},4))) {g.warning='↔  ≤ 4 m';for(let p of ps)if(Math.abs(p.z-z)<2)hit(p,12)}
 if(ok){g.held+=dt;if(g.held>=(targets[0].key===null?.05:a.time)){
 g.board=board(a,l,d);if(!g.board)advance();else{g.idle=g.held=0;event('pickup')}}}
 else if(k!=='push')g.held=Math.max(0,g.held-dt*2)
 }
 return g
}
