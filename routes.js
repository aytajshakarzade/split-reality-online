// Each route section has a physical closure at its far end. Several operations can share one closure.
export function stops(l,steps){
 return steps.flatMap(({k,z},j)=>{
 if(['finish','alley','handle','push','clear','gate','sync'].includes(k)||!l&&k==='power')return []
 if(k==='relay')return [{j,z:z+12,k}]
 return [{j,z:z+2.65,k}]
 })
}
export function ledger(l,steps,n){
 return steps.slice(0,n).map((s,i)=>[l,i,s.k,s.z].join('/'))
}
export function valid(s,levels){
 if(!s||s.rev!==3||![s.l,s.step,s.max].every(Number.isInteger)||!levels[s.l]?.[s.step]||s.max<s.l||s.max>6)return false
 if(JSON.stringify(s.done)!==JSON.stringify(ledger(s.l,levels[s.l],s.step)))return false
 return Array.isArray(s.history)&&Array.from({length:s.max},(_,i)=>i).every(i=>s.history.some(h=>h?.l===i&&Number.isFinite(h.seconds)&&h.seconds>0))
}
export function spawnZ(l,steps,j){
 if(!j)return 1
 let prev=steps[j-1]
 if(!l&&['power','handle','push'].includes(steps[j].k))return 19.5
 if(prev.k==='relay')return prev.z+13.5
 if(prev.k==='push')return 29
 return prev.z+4
}
export const combined=['gear','anchor','deck','align','lock','fan','clear','push','stabilize','lift','scan','power']
export function confirmRoute(g,steps){
 return g.done.length===g.step&&g.done.every((v,i)=>v===[g.l,i,steps[i].k,steps[i].z].join('/'))
}
export function onApproach(g){
 const a=g.action()
 return g.ps.every(p=>p.hp>0&&p.z<=a.z+(a.k==='relay'?11.85:2.18))
}
