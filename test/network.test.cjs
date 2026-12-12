const test=require('node:test'),assert=require('node:assert/strict')
const {io}=require('socket.io-client'),{once}=require('node:events')
const {createServer}=require('../server')
const sleep=ms=>new Promise(done=>setTimeout(done,ms))
async function wait(fn){for(let i=0;i<100;i++){if(fn())return;await sleep(30)}throw Error('event timeout')}
test('two players, isolation, authority, damage, failure, checkpoint, resume',async t=>{
 const srv=createServer(),clients=[]
 t.after(async()=>{clients.forEach(s=>s.close());await srv.close()})
 srv.httpServer.listen(0,'127.0.0.1');await once(srv.httpServer,'listening')
 async function connect(){
 let s=io('http://127.0.0.1:'+srv.httpServer.address().port,{forceNew:true})
 clients.push(s)
 s.on('state',v=>s.last=v);s.on('checkpoint',v=>s.save=v)
 await once(s,'connect');return s}
 async function enter(s,v){return s.timeout(2000).emitWithAck('enter',v)}
 let a=await connect(),b=await connect(),c=await connect()
 let {code}=await enter(a,{action:'create',diff:2})
 assert.equal((await enter(b,{action:'join',code})).role,1)
 assert.equal((await enter(c,{action:'join',code})).error,'full')
 let other=await enter(c,{action:'create'})
 assert.notEqual(other.code,code)
 await wait(()=>a.last?.phase==='intro')
 a.emit('command','skip',a.last.epoch)
 await wait(()=>b.last?.phase==='play')
 let r=srv.rooms.get(code),epoch=b.last.epoch
 a.emit('input',128,epoch);b.emit('state',{step:7})
 a.emit('command','next',epoch)
 await sleep(150)
 assert.equal(r.game.step,0);assert.equal(r.game.ps[1].z,1)
 a.emit('input',1,epoch);b.emit('input',1,epoch)
 await wait(()=>a.last.game.step===1&&b.last.game.step===1)
 a.emit('input',0,epoch);b.emit('input',0,epoch)
 assert.equal(a.save,b.save);assert.equal(c.last.phase,'lobby')
 // Dedicated failure fixture after the real movement check.
 r.game.ps[0].hp=27
 await wait(()=>b.last.game.ps[0].hp===27&&a.last.game.ps[0].hp===27)
 r.game.ps.forEach(p=>p.hp=0)
 await wait(()=>a.last.phase==='fail'&&b.last.phase==='fail')
 b.emit('command','retry',b.last.epoch)
 await wait(()=>a.last.phase==='play'&&a.last.game.ps[0].hp===100)
 assert.equal(a.last.game.step,1)
 const d=await connect()
 assert.equal((await enter(d,{action:'create',resume:a.save+'X'})).error,'expired')
 const e=await enter(d,{action:'create',resume:a.save})
 const f=await connect();await enter(f,{action:'join',code:e.code})
 await wait(()=>d.last?.phase==='play')
 assert.equal(d.last.game.step,1);assert.equal(d.last.diff,2)
 // Use a focused test fixture to isolate dual holds and the transition to the next scene.
 const {run}=require('../engine.cjs')
 const room=srv.rooms.get(e.code)
 const game=room.game
 function position(){
   game.ps.forEach((p,i)=>{let target=game.target(i);Object.assign(p,{x:target.x,z:target.z-1.32,vx:0,vy:0,vz:0})})
 }
 function advanceTo(step){
  const fixture=run(0,{step,time:9,stars:0,revives:0,damage:0},2,()=>{})
  game.step=step;game.done=fixture.done;game.held=0;position()
 }
 advanceTo(5)
 d.emit('input',64,d.last.epoch)
 await sleep(340);assert.equal(game.held,0)
 f.emit('input',64,f.last.epoch)
 d.emit('input',64,d.last.epoch)
 await wait(()=>d.last.game.step===6&&f.last.game.step===6)
 assert.equal(d.save,f.save)
 position()
 const {center}=require('../engine.cjs')
 Object.assign(game.cargo,{z:56.65,x:center(56.65,0)})
 d.emit('input',32,d.last.epoch);f.emit('input',32,f.last.epoch)
 await wait(()=>d.last.phase==='win'&&f.last.phase==='win')
 d.emit('command','next',d.last.epoch)
 await wait(()=>d.last.level===1&&f.last.level===1)
 assert.equal(d.last.game.step,0);assert.equal(f.last.history[0].l,0)
})
