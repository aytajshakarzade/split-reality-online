const test=require('node:test')
const assert=require('node:assert/strict')
require('../server')
const {run,levels}=require('../engine.cjs')
for(const diff of [0,1,2]){
 const chapters=require('./replays/defdrive'+diff+'.json')
 for(const [l,sequence] of chapters.entries()){
 test('server replay, chapter '+(l+1)+' / difficulty '+diff,()=>{
 const events=[]
 const g=run(l,null,diff,k=>events.push(k))
 for(const item of sequence){
 const held=new Set(item.code.split(',').filter(Boolean))
 for(let n=0;n<item.count*4&&!g.over;n++)g.tick(1/90,held,n===0?held:new Set())
 }
 assert.equal(g.step,levels[l].length)
 assert.ok(g.cargo.docked)
 assert.equal(events.at(-1),'win')
 assert.equal(events.filter(k=>k==='save').length,levels[l].length-1)
 })
 }
}
