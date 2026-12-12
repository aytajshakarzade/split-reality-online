import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import maps from './textures'
import {grade} from './support'
export function surface(i,u,v,tint){
 if(HEADLESS)return new T.MeshLambertMaterial()
 let textures=maps[i].map((src,j)=>{let t=new T.TextureLoader().load(src);if(!j)t.colorSpace=T.SRGBColorSpace
 t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(u,v);return t})
 return new T.MeshStandardMaterial({color:tint,map:textures[0],normalMap:textures[1],roughnessMap:textures[2],normalScale:new T.Vector2(.53,.53),roughness:.95})
}
export function living(l,C,end,{scene,box,add,round,ball,solid,sign,shade,cyl}){
 let arch=new RoundedBoxGeometry(1,1,1,2,.075),figures=[],banners=[],lamps=[],leaves=new T.IcosahedronGeometry(.5,1)
 let rng=6329+l,r=()=>((rng=rng*48271%2147483647)/2147483647)
 let ink=0x20353b,cream=0xffe3b2,copper=0xb75333,ochre=0xcb8b3e
 const shop=['Çay evi','Qobustan','Şirniyyat','Körpü','Anbar','Tbilisi','Fırın'][l]
 function awning(x,z,s){
 let b=new T.Group();scene.add(b);b.position.set(x,2.93,-z)
 for(let j=-4;j<=4;j++){
 let m=add(arch,-s*.7,0,j*.42,2.08,.123,.44,j%2?cream:[0x2a695c,ochre,copper,ink,ink,0x28748a,0x8f2b28][l],0,true)
 m.rotation.z=s*.21;b.add(m)
 add(arch,x-s*1.7,2.57,z-j*.42,.12,.36,.43,j%2?cream:copper)}
 banners.push(b)
 sign(x-s*.35,3.68,z,shop,-s*Math.PI/2)
 box(x-s*.55,.53,z,1.18,1.03,3.6,0x683926);solid(x-s*.55,.56,z,1.22,1.12,3.63,'counter')
 for(let i=-1;i<=1;i++){
 box(x-s*.6,1.06,z+i*1.14,1.21,.16,1.08,ochre)
 for(let j=0;j<18;j++)add(ball,x-s*(.24+r()*.76),1.2+r()*.14,z+i*1.14+(r()-.5)*.91,.22,.23,.22,[0xb1231a,0xf5ac28,0x8ea247][i+1])}
 shade(x-s*.78,z,3.5,5)
 }
 for(let z=5;z<end;z+=12){
 let city=l===0||l===2||l===5&&z<30||l===6&&z>70
 let s=(z%24===5?-1:1)
 if(city&&!(l===0&&z>19&&z<45)){
 let x=C(z)+s*5.7
 awning(x,z,s)
 let xx=C(z)-s*5.65
 for(let a=0;a<3;a++){
 let y=1.9+r()*1.9
 cyl(xx,.8,z+a*.64,.14,1.6,.14,0x5a412d)
 for(let j=0;j<25;j++)add(leaves,xx+(r()-.5)*1.3,y+r()*1.5,z+a*.64+(r()-.5)*1.3,.62,.65,.58,[0x3f7042,0x729542,0x517945][j%3],j)}
 solid(xx,1,z+.65,.58,2,1.9,'hedge')
 }
 let signpost=C(z)-s*5.35
 if(!city&&l!==3){
 let pole=z+1.7
 cyl(signpost,2.5,pole,.085,5,.085,ink);solid(signpost,2.5,pole,.11,5,.11,'post')
 let wind=new T.Group();wind.position.set(signpost,4.66,-pole);scene.add(wind)
 for(let i=0;i<6;i++)wind.add(add(arch,.14+i*.29,0,0,.32,.51-i*.049,.12,i%2?cream:copper,0,true))
 banners.push(wind)
 }
 // Inset shopkeepers and road crews stand on the outer sidewalk.
 let xx=C(z+3)+s*5.28,zz=z+3
 if(l===0&&zz>=20&&zz<=44||l===3&&zz>30&&zz<71||l===5&&zz>38&&zz<69)continue
 let person=new T.Group();scene.add(person);person.position.set(xx,0,-zz)
 let part=(g,x,y,z,w,h,d,c)=>person.add(add(g,x,y,z,w,h,d,c,0,true))
 part(ball,0,1.54,0,.35,.42,.37,0xc78e69);part(ball,0,1.7,0,.42,.21,.43,city?ink:ochre)
 part(arch,0,1,0,.49,.72,.36,city?[ink,copper,0x537784][Math.floor(r()*3)]:0xe58725)
 for(let a of [-1,1]){part(arch,a*.13,.35,0,.18,.7,.22,ink);part(arch,a*.29,1,0,.14,.64,.19,city?0x614d48:ochre)}
 figures.push(person);solid(xx,.89,zz,.76,1.78,.73,'vendor');shade(xx,zz,1.65,1.2)
 }
 for(let i=0;i<10;i++){
 let z=end-7+i*1.6,x=C(z)+(i%2?1:-1)*4.8
 let lamp=new T.MeshBasicMaterial({color:0x54402d});lamps.push(lamp)
 cyl(x,1.4,z,.11,2.8,.11,ink);cyl(x,2.86,z,.49,.68,.49,lamp);solid(x,1.6,z,.26,3.2,.26,'beacon')
 }
 let pad=new T.Mesh(new T.RingGeometry(.86,1.09,44),new T.MeshBasicMaterial({color:0x64edda,side:T.DoubleSide}))
 pad.rotation.x=-Math.PI/2;pad.position.set(C(end-2.35),.047,2.35-end);scene.add(pad)
 let birds=Array.from({length:7},(_,i)=>{
 let b=new T.Group();scene.add(b)
 for(let s of [-1,1])b.add(add(ball,s*.33,0,0,.82,.063,.23,ink,0,true))
 return b})
 let sky=new T.Mesh(new T.SphereGeometry(110,24,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{warm:{value:scene.background},blue:{value:new T.Color(l===5?0x5d7785:0x5894b5)}},vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying float h;uniform vec3 warm,blue;void main(){gl_FragColor=vec4(mix(warm,blue,smoothstep(0.,.58,h)),1.);\n#include <colorspace_fragment>\n}'}));scene.add(sky)
 let freight=new T.Group();scene.add(freight);freight.visible=[1,3,4,6].includes(l)
 if(freight.visible){
 box(14,-.93,55,5,.35,150,0x756958)
 freight.add(add(arch,0,1.1,0,2,1.55,4,0xb44632,0,true),add(arch,0,1.2,2.81,1.98,1.8,1.52,cream,0,true),box(0,1.55,3.6,1.8,.59,.1,ink,0,true))
 for(let s of [-1,1])for(let j of [-1,1])freight.add(add(ball,s,.46,j*1.98,.31,.91,.91,ink,0,true))}
 let geo=new T.BufferGeometry(),points=new Float32Array(900*3)
 for(let i=0;i<points.length;i++)points[i]=r()
 geo.setAttribute('position',new T.BufferAttribute(points,3))
 let weather=new T.Points(geo,new T.PointsMaterial({transparent:true,opacity:.6,color:l===1?0xffce8a:0xfffaff,size:l===1?.12:.069,depthWrite:false}))
 weather.scale.set(28,13,38);scene.add(weather)
 let beacon=new T.PointLight(0xffb04e,0,16);scene.add(beacon)
 return function(g,t,opt,ending){
 let z=Math.min(...g.ps.map(p=>p.z)),q=opt.quality
 sky.position.z=-z;freight.position.set(14,-.7,14-(2.8*t)%140)
 figures.forEach((m,i)=>{m.visible=Math.abs(m.position.z+z)<[18,32,45][q];m.rotation.y=Math.sin(i+t*.63);m.children[4].rotation.x=-.6+.5*Math.sin(i+t*1.8)})
 banners.forEach((m,j)=>{m.rotation.z=.033*Math.sin(t*2+j);if(m.children.length===6)m.children.forEach((a,i)=>{a.position.z=.12*Math.sin(t*5-i*.6);a.position.y=-.028*i+.06*Math.sin(t*4-i)})})
 birds.forEach((m,i)=>{m.visible=i<3+q*2;m.position.set((t*2.5+i*4)%42-21,9+i*.68,-z-18-i);m.children.forEach((a,j)=>a.rotation.z=(j?1:-1)*.52*Math.sin(t*6+i))})
 weather.visible=(l===1||l===6||l===3)&&!opt.motion
 weather.position.set(-14+Math.sin(t*1.7)*(g.gust?7:2),l===6?-(t*.9%3):-5,-z-28)
 geo.setDrawRange(0,[155,440,900][q])
 lamps.forEach((m,i)=>m.color.set(ending>i*.19||g.cargo.docked&&l!==6?0xffed96:0x694638))
 beacon.position.set(C(end),2.8,-end);beacon.intensity=ending>0?70:0
 pad.material.color.set(g.cargo.docked?0xffd180:0x67e8e3)
 }
}
