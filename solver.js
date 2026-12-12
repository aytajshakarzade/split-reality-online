import {operate} from './puzzles'
export function solve(b){
 let queue=[[b.value,b.used,[]]],seen=new Set()
 for(let [v,u,path] of queue){
 if(v===b.goal&&u===3)return path
 if(seen.has(v*4+u))continue;seen.add(v*4+u)
 for(let i of [0,1])for(let c=0;c<(b.type==='grid'?b.n:1);c++){
 let next=operate(b,v,i,c)
 queue.push([next,u|(1<<i),[...path,[i,c]]])}}
 throw Error('unsolvable board')
}
export function advise(b){
 let [i,c]=solve(b)[0]
 return [i,b.type==='grid'&&b.cursor[i]!==c?3:5]
}
