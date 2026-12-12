/* Original split-screen capsule / oriented-box collision and support solver. */
'use strict';
const SR_PHYSICS=(()=>{
 const R=.57,H=2.22,EPS=.015;
 function box(x,y,z,w,h,d,angle=0,id='world'){return{x,y,z,w,h,d,angle,id,bottom:y-h/2,top:y+h/2};}
 function overlap(x,z,b,r=R){const dx=x-b.x,dz=z-b.z,c=Math.cos(b.angle),s=Math.sin(b.angle),u=dx*c-dz*s,v=dx*s+dz*c;let a=Math.max(Math.abs(u)-b.w/2,0),d=Math.max(Math.abs(v)-b.d/2,0);return a*a+d*d<r*r-EPS*.1;}
 function hits(x,y,z,b){return y+H>b.bottom+EPS && y<b.top-EPS&&overlap(x,z,b);}
 function blocked(x,y,z,boxes){return boxes.some(b=>hits(x,y,z,b));}
 function nearby(boxes,p,range=4){return boxes.filter(b=>Math.abs(b.z-p.z)<range+b.d/2+b.w/2&&Math.abs(b.x-p.x)<range+b.w/2+b.d/2);}
 function move(p,dx,dz,boxes){let n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.16)),bx=false,bz=false;for(let i=0;i<n;i++){let x=p.x+dx/n,z=p.z+dz/n;if(!blocked(x,p.y,p.z,boxes))p.x=x;else bx=true;if(!blocked(p.x,p.y,z,boxes))p.z=z;else bz=true;}if(bx)p.vx=0;if(bz)p.vz=0;return {bx,bz};}
 function floor(p,boxes,ground=0){let h=ground;for(const b of boxes)if(b.top<=p.y+.045&&overlap(p.x,p.z,b,R))h=Math.max(h,b.top);return h;}
 function vertical(p,dt,boxes,ground=0){let old=p.y,ny=old+p.vy*dt;const down=p.vy<=0;let landing=ground;if(down){for(const b of boxes)if(b.top<=old+.05&&b.top>=ny-.015&&overlap(p.x,p.z,b,R))landing=Math.max(landing,b.top);if(ny<=landing){p.y=landing;p.vy=0;return true;}}else{let head=ny+H;for(const b of boxes)if(old+H<=b.bottom+.04&&head>=b.bottom&&overlap(p.x,p.z,b)){ny=Math.min(ny,b.bottom-H-.02);p.vy=0;}}p.y=ny;return false;}
 // Camera boom never goes through a wall. Uses a point test on collision volumes.
 function camera(eye,look,boxes){let dx=eye[0]-look[0],dy=eye[1]-look[1],dz=eye[2]-look[2];for(let t=.15;t<=1.001;t+=.055){let x=look[0]+dx*t,y=look[1]+dy*t,z=look[2]+dz*t;if(boxes.some(b=>y>b.bottom-.18&&y<b.top+.18&&overlap(x,z,b,.22))){let a=Math.max(.10,t-.10);return [look[0]+dx*a,look[1]+dy*a,look[2]+dz*a];}}return eye;}
 return {box,overlap,hits,blocked,nearby,move,floor,vertical,camera,R,H};
})();
if(typeof module!=='undefined')module.exports=SR_PHYSICS;
