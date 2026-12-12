import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
export function robot(i){
 let root=new T.Group(),body=new T.Group(),head=new T.Group(),arms=[],legs=[],eyes=[]
 root.add(body);body.add(head);head.position.y=1.62
 let paint=i?0xff791a:0x168cec,light=i?0xffcc4a:0x56faff,dark=0x132738,white=0xffeed0
 function piece(parent,x,y,z,w,h,d,c,r=.08,lit=false){
 let m=new T.Mesh(r===0?new T.SphereGeometry(.5,20,14):new RoundedBoxGeometry(w,h,d,3,r),lit?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.32,metalness:.16}))
 if(!r)m.scale.set(w,h,d)
 parent.add(m);m.position.set(x,y,z);return m}
 piece(body,0,.91,0,i?.98:.81,.78,.66,paint,.23)
 piece(body,0,.72,0,.8,.17,.69,dark)
 piece(body,0,1,.33,.46,.46,.16,white,0)
 piece(body,0,1,.41,.35,.35,.1,dark,0)
 piece(body,0,1,.46,.24,.24,.06,light,0,true)
 piece(body,0,.96,-.36,.65,.55,.29,dark)
 for(let j=-1;j<=1;j++)piece(body,j*.15,1,-.51,.09,.25,.035,light,.015,true)
 piece(head,0,0,0,1.32,.94,.96,white,.36)
 piece(head,0,0,.19,1.28,.87,.75,paint,.31)
 piece(head,0,-.02,.36,1.17,.7,.5,dark,.24)
 piece(head,0,-.155,.617,.15,.036,.02,light,.01,true)
 piece(head,-.38,.53,0,.05,.32,.05,dark)
 piece(head,-.38,.72,0,.15,.15,.15,light,0,true)
 for(let s of [-1,1]){
 let eye=piece(head,s*.247,.025,.618,.123,.235,.04,light,.06,true);eyes.push(eye)
 piece(head,s*.64,0,0,.24,.48,.48,paint,0)
 piece(head,s*.72,0,0,.12,.29,.29,dark,0)
 let a=new T.Group(),l=new T.Group();body.add(a);root.add(l);arms.push(a);legs.push(l)
 a.position.set(s*(i?.62:.55),1.14,0);l.position.set(.228*s,.56,0)
 piece(a,0,0,0,.32,.35,.36,white,0);piece(a,0,-.23,0,.19,.41,.2,dark)
 piece(a,0,-.44,.04,i?.39:.3,.38,.39,paint,.105)
 for(let f of [-1,1])piece(a,f*.1,-.69,.1,.09,.21,i?.27:.16,i?dark:light,.04).rotation.z=f*.24
 piece(l,0,-.19,0,.25,.44,.27,dark);piece(l,0,-.39,.065,.42,.32,.61,paint,.13);piece(l,0,-.51,.06,.43,.11,.6,dark)
 }
 root.animate=(p,t,pose)=>{
 let v=Math.min(1,Math.hypot(p.vx,p.vz)/5),walk=Math.sin(t*12)*v
 body.position.y=.025*Math.sin(t*3+i)+Math.abs(walk)*.06-Math.max(0,p.land||0)*.4
 head.rotation.y=(i?.14:.27)*Math.sin(t*(i?1.27:1.86)+i);head.rotation.z=(i?.055:.12)*Math.sin(t*2+i)
 head.rotation.x=pose==='help'||pose==='push'?.27:pose==='fear'?-.18:p.hp<32?.24:0
 if(pose==='win')body.position.y+=Math.max(0,Math.sin(t*7))*.23
 body.rotation.x=!p.hp?.49:pose==='push'?.32:pose==='help'?.51:pose==='fear'?-.17:p.hit>.63?-.36:p.hp<35?.27:v*.13
 eyes.forEach(e=>e.scale.y=!p.hp||((t+i)%3.7<.13)?.09:pose==='win'?.55:pose==='fear'?1.45:p.hp<32?.56:1)
 arms.forEach((a,j)=>{a.rotation.x=pose==='push'?-1.94+.09*Math.sin(t*8):pose==='help'?-1.62+.22*Math.sin(t*6):pose==='fear'?-.88:pose==='win'?-2.65+.3*Math.sin(8*t):pose==='carry'?-1.44:pose==='act'?-1.23+.2*Math.sin(12*t):p.y>.1?-.9:(j?walk:-walk)+.09*Math.sin(3*t);legs[j].rotation.x=p.y>.1?(j?-.7:.6):(j?-walk:walk)})
 }
 return root
}
