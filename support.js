// Surface height is relative to the local grade. A missing deck has no floor.
export function support(g,p,steps){
 let j=steps.findIndex(s=>s.k==='relay')
 if(j>=0&&g.step<=j&&!(g.step===j&&g.bridge)&&p.z>=steps[j].z+3.5&&p.z<steps[j].z+8.5)return -8
 if(g.platform&&Math.abs(p.z-g.platform.z)<2.5&&Math.abs(p.x-g.platform.x)>2.25)return -8
 return 0
}
export const grade=(z,l)=>l===5?Math.min(40,Math.max(0,z))*.083:0
