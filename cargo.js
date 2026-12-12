import {center} from './world'
export const timed=k=>['run','sync','carry'].includes(k)
export function staging(steps,j){
 let p=steps[j-1];return p.z+(p.k==='sync'?4.6:4.2)
}
export function createCargo(l){
 let z=l?-.9:8
 return {x:center(z,l),z,integrity:100,hit:0,stuck:0,side:1,docked:false}
}
export function updateCargo(g,env,steps,dt,d,event){
 let c=g.cargo,l=g.l,a=g.action(),z=a.z,k=a.k,P=SR_PHYSICS,C=n=>center(n,l)
 c.hit-=dt
 let lead=Math.min(...g.ps.map(p=>p.z))
 let goal=Math.min(lead-2.4,z-2.4)
 if(k==='finish'&&lead>z-3)goal=z-2.35
 if(k==='carry'&&g.ready)goal=Math.min(z-2,lead-1.68)
 let code=steps.find(t=>t.k==='code')
 let lane=n=>{
 let offset=code?1.52*c.side*Math.max(0,Math.min(1,(4.7-Math.abs(n-code.z))/2.6)):0
 if(!l&&Math.abs(n-25)<4)offset=-.6
 return C(n)+offset}
 let prev=c.z,next=Math.min(goal,c.z+dt*(k==='carry'?4.85:6.8))
 if(next>c.z){
 let nx=lane(next),stop=false
 if(g.platform&&Math.abs(next-g.platform.z)<2.95){
 // The powered sled takes the deck only when the rails line up.
 let delta=g.platform.x-C(g.platform.z)
 stop=Math.abs(delta)>1.25&&Math.abs(c.z-g.platform.z)>=2.95
 nx=g.platform.x}
 let relay=steps.findIndex(t=>t.k==='relay')
 if(relay>=0&&g.step<=relay&&next>steps[relay].z+2.32)stop=true
 let x=c.x+Math.max(-dt*5.5,Math.min(dt*5.5,nx-c.x))
 const clear=(x,n)=>!env.boxes.some(b=>b.top>.06&&b.bottom<1.63&&P.overlap(x,n,b,.68))
 // Lateral corrections are also swept, so the module cannot cut across a door.
 if(!stop&&clear(x,next)&&Math.abs(nx-x)<1.25){c.z=next;c.x=x}
 else if(clear(x,c.z))c.x=x
 else if(!stop){
 for(let side of [c.side,-c.side]){
 let u=c.x+side*dt*3
 if(Math.abs(u-C(c.z))<1.72&&clear(u,c.z)&&clear(u,next)){c.x=u;break}
 }}
 }
 c.moving=c.z>prev
 c.stuck=goal-c.z>1&&!c.moving?c.stuck+dt:0
 if(c.stuck>2&&c.z>0&&c.z<z-3){
 let nz=c.z-dt*2
 if(!env.boxes.some(b=>b.top>.06&&b.bottom<1.63&&P.overlap(c.x,nz,b,.68)))c.z=nz
 if(c.stuck>2.8)c.stuck=0
 }
 if(c.hit<=0&&c.moving&&g.hazards.some(h=>h.active&&Math.abs(h.z-c.z)<1&&Math.abs(h.x-c.x)<1.25)){
 c.integrity=Math.max(0,c.integrity-[9,16,22][d]);c.hit=2;event('hit')
 }
 c.docked=k==='finish'&&c.z>=z-2.48&&c.integrity>0
}
export function restoreCargo(g,snapshot,env){
 let a=g.action()
 if(!snapshot||!Number.isFinite(snapshot.z)||!Number.isFinite(snapshot.x)||snapshot.z< -1||snapshot.z>a.z||Math.abs(snapshot.x-center(snapshot.z,g.l))>4||![1,-1].includes(snapshot.side))return
 if(env.boxes.some(b=>b.top>.06&&b.bottom<1.63&&SR_PHYSICS.overlap(snapshot.x,snapshot.z,b,.68)))return
 Object.assign(g.cargo,{x:snapshot.x,z:snapshot.z,side:snapshot.side,integrity:Math.min(100,Math.max(40,Number(snapshot.integrity)||100))})
}
