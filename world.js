import * as T from 'three'
import {living,surface} from './life'
import {grade} from './support'
import {closures} from './closures'
export const center=(z,l)=>Math.sin(z*.092)* (l===0?3.1:4)+Math.sin(z*.19)*.68
export const width=(z,l)=>l===0&&z>21&&z<44?4:l===3&&z>34&&z<67?4.3:6
function texture(draw,n=512,h=n){
 if(HEADLESS)return new T.Texture()
 let a=document.createElement('canvas');a.width=n;a.height=h;draw(a.getContext('2d'),n,h)
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
export function world(l,steps){
 let scene=new T.Scene(),boxes=[],groups=new Map(),materials=new Map(),sway=[],dynamic=[],seed=35+l,random=()=>((seed=seed*16807%2147483647)/2147483647)
 let sky=['#ffe2ae','#ffd492','#ffbf97','#c7e3de','#f29e74','#bbcdd7','#f6d6ba'][l]
 scene.background=new T.Color(sky);scene.fog=new T.FogExp2(sky,.024)
 let sun=new T.DirectionalLight(0xffdfad,2.25);sun.position.set(8,13,6);scene.add(sun,new T.HemisphereLight(0xfff6e6,0x997e85,1.88))
 let cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,20),peak=new T.ConeGeometry(.5,1,9),rock=new T.DodecahedronGeometry(.5),ball=new T.SphereGeometry(.5,16,12)
 function mat(c){if(c.isMaterial)return c;if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));return materials.get(c)}
 function add(g,x,y,z,w,h,d,c,angle=0,live=false){
 let m=mat(c)
 if([0x234e46,0x41724c,0x66863d,0x8a983f,0x668949,0x3f7042,0x729542,0x517945].includes(c)){
 // In perspective gl_FragCoord.w is inverse eye depth. Cut back canopy on each boom independently.
 m.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\\nif (gl_FragCoord.w > 0.225) discard;'.replace('\\n','\n'))}
 }
 let o=live?new T.Mesh(g,m):new T.Object3D()
 o.position.set(x,y,-z);o.rotation.y=angle;o.scale.set(w,h,d)
 if(live){scene.add(o);return o}
 let key=g.id+'/'+m.id;if(!groups.has(key))groups.set(key,[g,m,[]]);groups.get(key)[2].push(o);return o}
 const box=(...a)=>add(cube,...a),cyl=(...a)=>add(round,...a),solid=(x,y,z,w,h,d,id='world')=>{let b=SR_PHYSICS.box(x,y,z,w,h,d,0,id);boxes.push(b);return b}
 let cream=0xffdfa5,wood=0x613329,iron=0x26383d,teal=0x28635e,gold=0xffb64a,green=0x587044,glass=new T.MeshBasicMaterial({color:0xffd481})
 function masonry(base,rows,cols){
 let map=texture((a,n)=>{a.fillStyle='#65594c';a.fillRect(0,0,n,n)
 let w=n/cols,h=n/rows
 for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){
 let x=(i+j%2*.5)*w,y=j*h;a.fillStyle=base;a.beginPath();a.roundRect(x+1,y+1,w-2,h-2,4);a.fill()
 a.fillStyle='rgba(40,24,21,'+random()*.24+')';a.fill()
 a.fillStyle='#fff4';a.fillRect(x+4,y+1,w-8,2)}
 for(let k=0;k<15000;k++){a.fillStyle=random()<.5?'#fff2':'#160d061c';a.fillRect(random()*n,random()*n,2,2)}})
 return new T.MeshLambertMaterial({map})}
 let wall=surface(l===2?2:1,1.65,1.75,l===2?0xffb19c:0xffdfba),road=surface(0,3,.25,l===2?0xffc5a0:0xffe6c2)
 let shadow=new T.MeshBasicMaterial({map:texture((a,n)=>{let g=a.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'#2c1526aa');g.addColorStop(1,'#2c152600');a.fillStyle=g;a.fillRect(0,0,n,n)},128),transparent:true,depthWrite:false})
 function shade(x,z,w,d,live=false){return box(x,.022,z,w,.008,d,shadow,0,live)}
 function sign(x,y,z,label,angle=0){
 let map=texture((a,w,h)=>{a.fillStyle='#17464a';a.fillRect(0,0,w,h);a.strokeStyle=a.fillStyle='#ffe9b9';a.lineWidth=6;a.strokeRect(8,8,w-16,h-16);a.font='bold '+Math.min(70,790/label.length)+'px Segoe UI';a.textAlign='center';a.fillText(label,w/2,86)},512,128)
 let m=new T.Mesh(new T.PlaneGeometry(3.4,.85),new T.MeshBasicMaterial({map}));m.position.set(x,y,-z);m.rotation.y=angle;scene.add(m);return m}
 function tree(x,z,size=1,pine=false){
 solid(x,1.5,z,.55,3,.55);shade(x,z,4,4);cyl(x,1.6*size,z,.4,3.2*size,.4,wood)
 for(let i=0;i<5;i++){
 let r=(pine?3.9-i*.55:2+random())*size
 let o=add(pine?peak:rock,x+(pine?0:Math.sin(i)),(pine?2+i*.8:3.6+random()*1.7)*size,z+(pine?0:Math.cos(i)),r,2.9*size,r,[0x234e46,0x41724c,0x66863d,0x8a983f,0x668949][i],i,z<16)
 if(z<16)sway.push(o)}}
 function lamp(x,z){
 solid(x,1.8,z,.38,3.6,.38);cyl(x,1.6,z,.105,3.2,.105,iron);cyl(x,.35,z,.33,.7,.33,iron)
 cyl(x,3.25,z,.58,.16,.58,iron);cyl(x,3.65,z,.45,.7,.45,glass);add(peak,x,4.15,z,.88,.42,.88,iron)
 for(let i of [-1,1])box(x+i*.21,3.65,z,.046,.8,.046,iron);shade(x,z,1.5,1)}
 function arch(x,z,r,y,depth,c){
 for(let i=0;i<=16;i++){let a=i*Math.PI/16;box(x+r*Math.cos(a),y+r*Math.sin(a),z,r*.215,i===8?.56:.39,depth,c).rotation.z=a-Math.PI/2}}
 function tower(x,z,h,r){
 cyl(x,h/2,z,r,h,r,wall);solid(x,h/2,z,r*.84,h,r*.84)
 for(let j=0;j<6;j++)cyl(x,h*(1-j*.055),z,r+.22,.14,r+.22,cream)
 for(let j=0;j<16;j++){let a=j*Math.PI/8;box(x+r*.46*Math.cos(a),h+.42,z+r*.46*Math.sin(a),.65,.9,.65,wall,a)
 if(j%3===0)box(x+r*.5*Math.cos(a),h*.73,z+r*.5*Math.sin(a),.18,1,.18,iron)}}
 function house(x,z,s,j){
 let h=7.4+random()*4,c=l===5?[0xe7a179,0xbecaba,0xfbd6a2][j%3]:l===6?0xd2af99:wall,b=l===5?[teal,cream,0x863a32][j%3]:j%3?wood:teal
 let part=(u,y,v,w,h,d,c)=>box(x-s*u,y,z+v,w,h,d,c)
 part(-3,h/2,0,6,h,7.76,c);solid(x+s*3,h/2,z,6,h,7.76)
 for(let y of [.36,3.68,h-.37,h])part(.08,y,0,.36,.19,7.9,cream)
 part(-2.8,h+.28,0,6.8,.46,8,0x963e2c)
 for(let v of [-2.55,0,2.55]){
 for(let y of [1.91,5.42,...(h>9.5?[8.32]:[])]){
 let door=v===0&&y<3
 part(.04,y,v,.18,door?3.76:2.43,1.65,cream)
 part(.15,y,v,.1,door?3.65:2.18,1.4,wood)
 part(.21,y+.09,v,.05,door?3.34:1.94,1.19,door?b:random()<.42?glass:iron)
 part(.27,y,v,.08,door?3.6:2.1,.09,wood);part(.27,y+.22,v,.08,.09,1.32,wood)
 part(.24,y+1.21,v,.55,.16,1.86,cream)
 if(door){for(let k=0;k<9;k++){let a=k*Math.PI/8;part(.26,2.66+.81*Math.sin(a),v+.81*Math.cos(a),.31,.34,.32,cream).rotation.x=a}
 part(.32,1.37,.22,.13,.16,.16,gold)}
 else part(.22,y-1.16,v,.51,.17,1.74,cream)
 }}
 if(j%3!==2||l===5){
 solid(x-s*.95,5.1,z,2.12,3.88,6.5,'balcony')
 for(let y of [3.83,6.97])part(.83,y,0,1.93,.21,6.35,b)
 for(let v=-3;v<=3;v+=.3){part(1.71,4.44,v,.105,1.11,.1,b)
 if(Math.round(v*10)%15===0){part(1.71,5.47,v,.16,3,.16,b);part(.83,3.4,v,1.68,.16,.17,b).rotation.z=-s*.52}
 part(1.72,6.67,v,.1,.43,.18,b).rotation.x=.7}
 part(1.72,5,0,.18,.15,6.32,b);part(1.72,4.17,0,.14,.15,6.32,b)
 }
 shade(x,z,4,10)
 if(j%2===0){let xx=x-s*.95;solid(xx,.45,z+1.9,.75,.9,.75);cyl(xx,.4,z+1.9,.71,.8,.71,0xb65836)
 for(let k=0;k<6;k++)add(rock,xx+Math.sin(k)*.32,1+random()*.48,z+1.9+Math.cos(k)*.32,.54,.72,.51,k===2?0xff7162:green)}
 }
 let end=steps.at(-1).z
 // Distant silhouettes, stepping down towards the pass.
 for(let i=0;i<14;i++){
 let x=(i-7)*6,h=12+10*Math.sin(i*3.7)+(l>4?19:0)
 add(peak,x,h*.42,end+23+Math.cos(i)*3,35,h,33,l===1?0x9a6347:0x485963,i)
 if(l>4)add(peak,x,h*.79,end+23+Math.cos(i)*3,10,h*.27,10,0xfff5e5,i)
 }
 for(let i=0;i<16;i++){
 let x=Math.sin(i*5)*13,z=i*8,h=13+Math.cos(i*3)*3
 for(let j=-2;j<=2;j++)add(ball,x+j*1.7,h+Math.cos(j),z+j,6,1.6,4,0xfff2dc)
 }
 if(l===0){
 for(let i=0;i<6;i++){
 let z=21+i*.48,x=center(z,l)-4.9
 box(x,.11+i*.14,z,2.2,.22+i*.28,.5,cream)}
 for(let j=0;j<3;j++){let x=-19-j*5;add(ball,x,7,34,5,5,5,teal);cyl(x,4,34,5,6,5,wall)}
 }
 if(l===2){
 let panel=new T.MeshBasicMaterial({color:0x238982})
 for(let i=-3;i<=3;i++)box(center(40,l),.032,40+i*.4,11,.05,.21,panel)
 dynamic.push(g=>panel.color.set(g.time%4>2.5?0xf83e22:g.time%4>1.6?0xffc348:0x217065))
 for(let s of [-1,1])for(let z of [14,30,46,62]){
 let x=center(z,l)+4.7*s
 for(let j=-2;j<=2;j++)box(x,3.5,z+j*.43,2,.13,.45,j%2===0?cream:0xaa3824).rotation.z=.24*s
 box(x,3,z,2,.32,2.12,wood)
 }}
 if(l===3){
 for(let side of [-1,1]){
 let last
 for(let j=0;j<=32;j++){
 let z=34+j,x=center(z,l)+side*4.4,y=1.8+4.5*((j-16)/16)**2
 if(last){let [u,v]=last;let line=box((x+u)/2,(y+v)/2,z-.5,.14,.14,Math.hypot(1,x-u,y-v),0x733d30)
 line.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(x-u,y-v,-1).normalize())}
 if(j%3===0)cyl(x,y/2,z,.094,y,.094,iron)
 last=[x,y]
 }}
 }
 if(l===4){
 for(let z of [23,53,72]){
 let x=center(z,l)
 for(let s of [-1,1])box(x+s*6,3.6,z,.5,7.2,.5,iron)
 box(x,7.2,z,13,.6,4,teal);for(let j=-1;j<=1;j++)box(x+j*3,6.83,z,1.6,.12,2,glass)
 }}
 if(l===6||l===5){
 for(let j=0;j<3;j++){let x=center(end,l)+(j-1)*6
 tower(x,end+9,8+(j===1?3:0),5);add(peak,x,j===1?13:10,end+9,6,4,6,0x7d3931)}
 }
 let urban=z=>l===0||l===2||l===5&&z<35||l===6&&z>end*.62
 box(0,-3.1,55,340,.1,350,l===3||l===4?0x438087:l===1?0xbc8449:0x64754d)
 for(let z=-12;z<end+16;z++){
 let x=center(z,l),w=width(z,l),city=urban(z),bridge=l===3&&z>32&&z<69
 let relay=steps.findIndex(a=>a.k==='relay'),deck=relay>=0&&z>steps[relay].z+3&&z<steps[relay].z+8
 if((l===1&&z>=41&&z<=45)||(l===5&&z>=72&&z<=76)){
 let mid=l===1?43:74,m=box(x,-.21,z,4.55,.42,1.025,0xcd8d3c,0,true)
 let rails=[-1,1].map(s=>box(x,.055,z,.16,.11,1,cream,0,true))
 dynamic.push(g=>{
 let xx=center(mid,l)+2.65*Math.sin(g.time*(l===1?.94:1.3))
 g.platform={x:xx,z:mid,v:2.65*(l===1?.94:1.3)*Math.cos(g.time*(l===1?.94:1.3))};m.position.x=xx;rails.forEach((r,i)=>r.position.x=xx+(i?2.1:-2.1))})
 }else if(deck){
 let plank=box(x,-.21,z,2*w,.42,1.02,0xb7854c,0,true)
 dynamic.push(g=>{plank.position.y=g.step<relay||g.step===relay&&!g.bridge?-2.45:-.21})
 }else box(x,-.21,z,2*w,.42,1.02,city?road:bridge?0x957659:0x676364)
 if(!city&&!deck&&z%4===0&&!(l===1&&Math.abs(z-43)<4||l===5&&Math.abs(z-74)<4))box(x,.01,z,.125,.018,2.3,cream)
 for(let s of [-1,1]){
 if(city||bridge){
 box(x+s*w,.11,z,.48,.24,1.03,cream)
 if(bridge){box(x+s*w,1,z,.19,.17,1.05,iron);if(z%2===0)box(x+s*w,.59,z,.2,1,.2,iron)}
 solid(x+s*(w+.24),bridge?.54:1,z,.66,bridge?1.1:2,1.04,'curb')
 }else if(z%2===0){box(x+s*(w-.4),.28,z,.21,.62,.25,cream);box(x+s*(w-.4),.46,z,.24,.15,.27,iron);solid(x+s*(w-.4),.3,z,.21,.6,.25)}
 if(z%8===0){
 let j=(z+16)/8
 if(l===0&&z===24&&s===1){house(x+12,z,s,j);continue}
 if(city){if((j+(s===1?2:0))%6===0){tree(x+s*(w-.85),z);house(x+s*(w+4.6),z,s,j)}
 else house(x+s*(w+1.38),z,s,j)
 if(j%2===(s+1)/2)lamp(x+s*(w-.69),z+1)}
 else if(!bridge){
 if(l===4){for(let a=0;a<2;a++){box(x+s*10,1.4+a*2.8,z,4,2.76,7.8,[teal,0xa4412d,0xcd823e][(j+a)%3]);for(let k=-3;k<4;k++)box(x+s*7.97,1.4+a*2.8,z+k,.16,2.6,.14,iron)}}
 else if(l!==1)tree(x+s*9,z,1+random(),l>4)
 if(l!==4)add(rock,x+s*13,0,z,10,l===1?5+random()*7:4,10,l===1?0xbb8552:0x806d5f,j)
 }
 let h=l>=5?26+random()*30:10+random()*15
 add(peak,s*(33+random()*20),h*.29,z+12,48,h,40,l===1?0xb78057:0x546660,j)
 if(l>=5)add(peak,s*39,h*.69,z+12,14,h*.25,15,0xfbf0df,j)
 }}}
 if(l===1)for(let z of [10,30,50,70]){
 let x=center(z,l)
 for(let s of [-1,1]){add(rock,x+s*5,1.55,z,3.1,4.2,5.6,0xb4845c,z);solid(x+s*5,1.55,z,2.85,3.8,4.6)}
 box(x,.019,z,6,.025,5,0x557b71)
 }
 if(l===3){
 for(let z of [39,44,49,54,59]){
 let x=center(z,l)
 for(let s of [-1,1]){cyl(x+s*3.5,-1.65,z,1,3.4,1,iron);box(x+s*3.4,.04,z,.3,.08,4.6,gold)}
 }
 }
 if(l===0||l===2||l===4||l===6){
 let z=[35,0,54,0,41,0,88][l],x=center(z,l)+width(z,l)-1.55
 solid(x,1,z,2.1,2,4.2,'van')
 box(x,.95,z,2.1,1,4.2,teal);box(x,1.74,z-.3,2,1,3.4,cream);box(x,1.77,z-2.02,1.75,.66,.06,iron)
 for(let s of [-1,1]){
 box(x+s*.74,.99,z-2.12,.38,.23,.12,glass)
 box(x+s*1.01,1.77,z-1.23,.09,.65,1.15,iron)
 for(let j of [-1,1]){add(round,x+s, .47,z+j*1.36,.88,.34,.88,iron).rotation.z=1.57;add(round,x+s*1.18,.47,z+j*1.36,.44,.04,.44,cream).rotation.z=1.57}}
 shade(x,z,3.7,6)
 }
 if(!l){
 tower(10,18,16,8);box(10,5,13,3,10,6,wall)
 for(let s of [-1,1])tower(center(49,l)+s*6.6,49,9,4.8)
 }
 if(l===2){for(let s of [-1,1]){cyl(s*9,8,34,2.5,16,2.5,wall);add(peak,s*9,18,34,3.5,5,3.5,teal)}}
 if(l===3||l===4)for(let z of [34,65])for(let s of [-1,1]){box(center(z,l)+s*5,3,z,.68,6,.8,0x9f4935);box(center(z,l),6,z,11,.58,.8,0x9f4935)}
 if(l===5)for(let z=46;z<64;z+=2){let x=center(z,l);arch(x,z,5,2.7,2.1,0x454444);for(let s of [-1,1]){box(x+s*5,1.4,z,.5,3,2.1,iron);solid(x+s*5,1.4,z,.5,3,2.1)}box(x,7.4,z,1,.13,1,glass)}
 if(l===6){tower(10,end-11,11,6);tower(-11,end-9,14,6)}
 sign(center(10,l)+3.6,3.75,10,['Böyük Qala','Ələt   •   M-2','Cavad xan','Qazax','Qırmızı Körpü','Tbilisi','Türkgözü   •   Posof'][l])
 cyl(center(10,l)+5,1.88,10,.12,3.76,.12,iron);solid(center(10,l)+5,1.6,10,.15,3.2,.15)
 for(let [j,a] of steps.entries()){
 let {z,k}=a,x=center(z,l)
 if(k==='relay'){
 let xx=center(z+10,l)+2
 box(xx,.51,z+10,.88,1.02,.72,iron);cyl(xx,1.1,z+10,.65,.2,.65,gold);solid(xx,.6,z+10,.88,1.2,.72)
 }
 if(k==='gate'||k==='sync'||k==='finish'){
 let w=width(z,l);if(!l){arch(x,z+2,w-.6,2.75,1.5,cream);for(let s of [-1,1]){box(x+s*(w-.6),1.4,z+2,.61,2.8,1.52,wall);solid(x+s*(w-.6),1.4,z+2,.61,2.8,1.52)}}
 sign(x,4.6,z+2,k==='finish'?['Bakı','Qobustan','Gəncə','Qazax','Red Bridge','Akhaltsikhe','Ardahan'][l]:'◆    ◆    ◆')
 if(k!=='finish'){
 let m=box(x,1.1,z+2,w*2+3.3,2.2,.42,!l?wood:0xb14a30,0,true),b=solid(x,1.1,z+2,w*2+3.3,2.2,.42,'gate')
 let details=[box(x,2.96,z+2,w*2+1.5,.25,.38,iron,0,true)]
 for(let u=-5;u<=5;u++)details.push(box(x+u,2.55,z+2,.14,.86,.25,iron,0,true))
 for(let i=-5;i<=5;i++){
 let post=box(x+i*w/6,1.1,z+1.74,!l?.095:.35,!l?2.12:1.9,.11,!l?iron:cream,0,true)
 if(l)post.rotation.z=-.42;details.push(post)}
 for(let y of [.35,1.87])details.push(box(x,y,z+1.68,w*2,.14,.13,iron,0,true))
 dynamic.push(g=>{m.visible=g.step<=j;b.top=m.visible?3.1:-5;details.forEach(o=>o.visible=m.visible)})}}
 if(['alley','handle','push','clear','rescue'].includes(k)||!l&&k==='power')continue
 
 if(['meet','finish','carry','run','clear','push'].includes(k))continue
 for(let u of k==='code'?[-3,0,3]:k==='relay'?[-2.5]:[-2.5,2.5]){
 let xx=x+u
 box(xx,.57,z,.89,1.14,.73,iron);box(xx,1.16,z,1,.13,.82,cream)
 box(xx,.81,z-.38,.64,.39,.045,k==='code'?gold:u<0?0x38dcff:0xff8f14)
 solid(xx,.6,z,.94,1.2,.8,'panel');shade(xx,z,2,1.8)
 if(k==='code')sign(xx,2.1,z,''+(2+u/3)).scale.setScalar(.55)
 else if(u>0){
 let wheel=new T.Mesh(new T.TorusGeometry(.37,.068,7,20),mat(gold));wheel.position.set(xx,1.51,-z+.15);scene.add(wheel)
 for(let a of [0,1.57])box(xx,1.51,z-.15,.71,.075,.075,gold).rotation.z=a
 }else{
 box(xx,1.64,z,.8,.94,.48,teal);for(let i=-1;i<=1;i++)box(xx+i*.18,1.64,z-.25,.075,.58,.05,glass)
 solid(xx,1.62,z,.8,.95,.48)
 }
 }}
 closures(l,steps,z=>center(z,l),z=>width(z,l),{box,solid,cyl,add,scene,dynamic,rock,round,sign})
 let animate=living(l,z=>center(z,l),end,{scene,box,add,round,ball,solid,sign,shade,cyl})
 if(HEADLESS)return {boxes,dynamic}
 for(let [g,m,os] of groups.values()){let mesh=new T.InstancedMesh(g,m,os.length);os.forEach((o,j)=>{o.position.y+=grade(-o.position.z,l);if(l===5&&-o.position.z>0&&-o.position.z<40&&o.scale.x>=10&&o.scale.y<.6)o.rotation.x=.083;o.updateMatrix();mesh.setMatrixAt(j,o.matrix)});scene.add(mesh)}
 return {animate,scene,boxes,sway,dynamic,shade,add,box,ball,cube,solid,sun}
}

