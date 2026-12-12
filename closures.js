import * as T from 'three'
import {stops} from './routes'
export function closures(l,steps,C,W,{box,solid,cyl,add,scene,dynamic,rock,round,sign}){
 const brass=0xe5ad53,iron=0x253b47,wood=0x80442c,sand=0xffe4ad
 for(let {j,z,k} of stops(l,steps)){
 let x=C(z),w=Math.max(6,W(z))+.96,colour=[wood,0x945c37,0x2e6053,0x934333,0x235256,0x384b58,0x964733][l]
 let frame=new T.Group();scene.add(frame)
 let part=(u,y,v,a,b,d,c)=>{let m=box(u,y,v,a,b,d,c,0,true);frame.add(m);return m}
 let b=solid(x,1.23,z,w*2,2.46,.48,'closure')
 let lamp=new T.MeshBasicMaterial({color:0xff7340})
 for(let s of [-1,1]){
 let xx=x+s*(w-1.22)
 box(xx,1.52,z,.32,3.04,.72,iron);solid(xx,1.52,z,.32,3.04,.72,'winch')
 cyl(xx,3.18,z,.36,.32,.36,lamp)
 }
 if(l===1||l===3||l===6){
 for(let y of [.44,1.26,2.1])part(0,y,0,w*2,.34,.34,colour)
 for(let a=-w+.4;a<w;a+=1.25)part(a,1.24,0,.17,2.4,.4,iron)
 for(let a=-3;a<=3;a++)part(a*1.3,1.26,-.19,.48,.34,.045,sand).rotation.z=-.36
 }else{
 part(0,.75,0,w*2,l===0?.29:1.5,.44,colour)
 if(!l)for(let i=-12;i<=12;i++)part(i*.52,.77,0,.064,1.46,.14,iron)
 for(let a=-w+.28;a<w;a+=.48)part(a,1.84,0,.096,1.12,.15,iron)
 for(let y of [.21,1.3,2.35])part(0,y,0,w*2,.13,.52,l?brass:iron)
 for(let s of [-1,1])part(s*.48,.77,-.24,.19,1.09,.09,brass).rotation.z=s*.72
 }
 part(0,2.99,0,w*2,.15,.37,iron)
 for(let s of [-1,0,1])part(s*w*.72,2.65,0,.1,.78,.21,iron)
 let slide=0,last,stamp=0
 dynamic.push(g=>{
 let open=g.step>j
 if(last!==g){slide=open?1:0;last=g;stamp=g.time}
 else if(open)slide=Math.min(1,slide+(g.time-stamp)*1.65)
 stamp=g.time
 let y=-3.18*slide*slide*(3-2*slide)
 frame.position.set(x,y,-z);frame.visible=slide<1
 b.top=3.07+y;b.bottom=y;b.y=1.535+y;b.h=3.07
 lamp.color.set(open?0x62ffab:0xff7340)
 })
 }
 if(l===0){
 const z=25,x=C(z),cart=new T.Group(),wheels=[]
 scene.add(cart)
 function bar(u,y,v,w,h,d,c){let m=box(u,y,v,w,h,d,c,0,true);cart.add(m);return m}
 bar(0,2.59,0,8.36,.45,1.75,wood)
 bar(0,.61,0,8.32,.36,1.95,iron)
 for(let j=-3;j<=3;j++){
 bar(j*1.15,1.52,0,1.13,1.68,1.74,j%2?wood:0xa46038)
 for(let s of [-1,1])bar(j*1.15+s*.45,1.52,-.9,.09,1.68,.075,brass)
 bar(j*1.15,1.52,-.91,.11,1.91,.06,sand).rotation.z=.5}
 for(let u of [-3.35,-1.1,1.1,3.35]){
 let m=add(round,u,.48,-1,.96,.24,.96,iron,0,true);cart.add(m);m.rotation.x=Math.PI/2
 let spoke=bar(u,.48,-1.14,.68,.1,.07,brass);wheels.push(spoke)}
 let grip=bar(1.46,1.14,-1.22,1.05,.16,.19,0xff8a23)
 let b=solid(x,1.41,z,8.36,2.82,2.25,'cart')
 let panel=C(22)-2.5
 box(panel,1,22,.98,2,.72,iron);solid(panel,1,22,.98,2,.72,'release')
 let light=new T.MeshBasicMaterial({color:0xff6842})
 box(panel,1.51,21.61,.64,.58,.06,light)
 for(let s of [-1,1])box(x+5,.04,z+s*1.45,10,.065,.13,brass)
 box(x+7,-.16,z,8,.31,4,0x9d8968);sign(x+7,3.2,z+1.6,'P')
 // The safety grille behind the cargo stays down until the bogie latches.
 let grille=solid(C(27),1.3,27,10,2.6,.31,'grille'),bars=[]
 for(let i=-10;i<=10;i++)bars.push(box(C(27)+i*.47,1.3,27,.11,2.6,.22,iron,0,true))
 bars.push(box(C(27),1.05,27,9.8,.27,.28,brass,0,true))
 let j=steps.findIndex(a=>a.k==='push')
 dynamic.push(g=>{
 let f=g.step>j?1:g.step===j?g.held/steps[j].time:0
 cart.position.set(b.x=x+6.25*f,0,-z);wheels.forEach(m=>m.rotation.z=-f*13)
 grip.position.x=g.step<j?1.46:-1.7-2.2*f;grip.rotation.z=g.step>=j?-.45:0;light.color.set(g.step>=j-1?0x48ffff:0xff6842)
 let h=g.step>j?Math.min(1,(g.idle||0)*2):0
 if(g.step>j+1||g.ps.every(p=>p.z>=28))h=1
 grille.bottom=h*3.4;grille.top=2.6+h*3.4;grille.y=1.3+h*3.4
 bars.forEach((m,i)=>m.position.y=(i===21?1.05:1.3)+h*3.4)
 })
 }
 if(l===5){
 let j=steps.findIndex(a=>a.k==='clear'),z=27,x=C(z)
 for(let i=-4;i<=4;i++){
 let m=add(rock,x+i*1.52,1.1,z,2.7,3.5,2.63,0x765849,i,true),b=solid(x+i*1.52,1.35,z,1.77,2.7,2.4,'debris')
 dynamic.push(g=>{let f=g.step>j?1:g.step===j?g.held/steps[j].time:0
 m.position.y=1.1-3.3*f;m.rotation.z=f*(i+1);b.top=2.7-3.3*f;m.visible=f<1})}
 }
}
