'use strict'
const path=require('node:path')
const http=require('node:http')
const crypto=require('node:crypto')
const express=require('express')
const compression=require('compression')
const {Server}=require('socket.io')
if(!require('node:fs').existsSync(path.join(__dirname,'engine.cjs')))require('./build.cjs')
global.SR_PHYSICS=require('./public/physics')
const {run,defaults,levels,record}=require('./engine.cjs')
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const newCode=()=>Array.from({length:7},()=>alphabet[crypto.randomInt(alphabet.length)]).join('')
const secret=process.env.CHECKPOINT_SECRET||crypto.randomBytes(32)
function sign(payload){
 return crypto.createHmac('sha256',secret).update(payload).digest('base64url')
}
function encode(data){
 const payload=Buffer.from(JSON.stringify(data)).toString('base64url')
 return payload+'.'+sign(payload)
}
function decode(token){
 if(typeof token!=='string'||token.length>6000)return
 const [p,s]=token.split('.')
 if(!s||sign(p)!==s)return
 try {const obj=JSON.parse(Buffer.from(p,'base64url'))
 if(obj.version===1&&levels[obj.level]?.[obj.point?.step||0])return obj}catch{}
}
function createServer(){
 const app=express(),httpServer=http.createServer(app),rooms=new Map()
 const io=new Server(httpServer,{maxHttpBufferSize:8192,pingInterval:10000,pingTimeout:10000,
 allowRequest:(req,cb)=>{let origin=req.headers.origin
 try{cb(null,!origin||new URL(origin).host===req.headers.host)}catch{cb(null,false)}}})
 app.disable('x-powered-by')
 app.use(compression())
 app.get('/healthz',(_,res)=>res.json({ok:true,version:1}))
 app.use(express.static(path.join(__dirname,'public'),{setHeaders(res,file){
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('Cache-Control',file.endsWith('.ogg')||file.endsWith('.woff2')?'public,max-age=604800':'no-cache')
 }}))
 function clear(room){
 room.masks=[0,0];room.taps.clear();room.until=[0,0]
 }
 function phase(r,next){
 r.phase=next;r.since=Date.now();r.epoch++;clear(r)
 }
 function send(r,force=true){
 let data={phase:r.phase,epoch:r.epoch,connected:r.players.map(Boolean),diff:r.diff,
 elapsed:(Date.now()-r.since)/1000,level:r.level,game:r.game,history:r.history}
 if(force)io.to(r.id).emit('state',data)
 else io.to(r.id).volatile.emit('state',data)
 }
 function save(r,level=r.level,point=r.point){
 const token=encode({version:1,level,point,diff:r.diff,history:r.history})
 r.token=token;io.to(r.id).emit('checkpoint',token)
 }
 function start(r,l,point=null,intro=false){
 r.level=l;r.point=point;r.acc=0
 r.game=run(l,point,r.diff,k=>{
 const g=r.game
 io.to(r.id).emit('cue',k)
 if(k==='save'){
 const {step,time,stars,revives,damage,solvedHard,cargo}=g
 r.point={step,time,stars,revives,damage,solvedHard,cargo:{...cargo}}
 save(r)
 }else if(k==='fail'){phase(r,'fail')}
 else if(k==='win'){
 let entry=record(g,r.history)
 r.history=r.history.filter(x=>x.l!==l).concat(entry)
 save(r,Math.min(6,l+1),null);phase(r,'win')
 }
 })
 phase(r,intro?'intro':'play');save(r);send(r)
 }
 function end(r){
 io.to(r.id).emit('ended')
 for(let s of r.players)if(s){s.leave(r.id);s.data.room=null}
 rooms.delete(r.id)
 }
 function drop(s){
 const r=s.data.room,i=s.data.role
 if(!r||r.players[i]!==s)return
 r.players[i]=null;s.data.room=null;s.leave(r.id)
 r.missing=Date.now();clear(r)
 if(r.phase==='play'||r.phase==='intro'){r.returnTo=r.phase;phase(r,'pause')}
 send(r)
 }
 io.on('connection',s=>{
 let count=0,windowAt=Date.now(),lastCommand=0
 s.use((packet,next)=>{
 if(Date.now()-windowAt>1000){windowAt=Date.now();count=0}
 if(++count>100)return s.disconnect(true)
 next()
 })
 s.on('enter',(data,ack)=>{
 if(typeof ack!=='function'||!data||s.data.room)return
 const error=reason=>ack({error:reason})
 let r,i=0
 if(data.action==='create'){
 if(rooms.size>=16)return error('busy')
 let resume=data.resume&&decode(data.resume)
 if(data.resume&&!resume)return error('expired')
 let id
 do{id=newCode()}while(rooms.has(id))
 r={id,phase:'lobby',since:Date.now(),epoch:0,players:[null,null],tickets:[null,null],history:resume?.history||[],
 diff:resume?.diff??([0,1,2].includes(data.diff)?data.diff:1),level:resume?.level||0,point:resume?.point||null,
 taps:new Set(),last:Date.now(),missing:Date.now(),resume:!!resume}
 clear(r);rooms.set(id,r)
 }else{
 if(typeof data.code!=='string')return error('missing')
 r=rooms.get(data.code.toUpperCase())
 if(!r)return error('missing')
 if(data.action==='rejoin'){
 i=r.tickets.findIndex(t=>t&&t===data.ticket)
 if(i<0)return error('expired')
 if(r.players[i]){let old=r.players[i];old.data.room=null;old.leave(r.id);old.emit('ended')}
 }else{
 if(r.phase!=='lobby'||r.tickets[1])return error('full')
 i=1
 }
 }
 s.data.room=r;s.data.role=i;r.players[i]=s
 r.tickets[i]??=crypto.randomBytes(24).toString('hex')
 s.join(r.id)
 ack({code:r.id,role:i,ticket:r.tickets[i]})
 if(r.token)s.emit('checkpoint',r.token)
 if(r.players.every(Boolean)){
 r.missing=0
 if(r.phase==='lobby')start(r,r.level,r.point,!r.resume)
 else send(r)
 }else send(r)
 })
 s.on('input',(mask,epoch)=>{
 let r=s.data.room,i=s.data.role
 if(!r||epoch!==r.epoch||r.phase!=='play'||!Number.isInteger(mask)||mask<0||mask>127)return
 for(let j=0;j<7;j++)if((mask&~r.masks[i])&(1<<j))r.taps.add(defaults[i*7+j])
 r.masks[i]=mask;r.until[i]=Date.now()+1800;r.last=Date.now()
 })
 s.on('leave',ack=>{
 const r=s.data.room
 if(r){s.leave(r.id);end(r)}
 if(typeof ack==='function')ack()
 })
 s.on('command',(cmd,epoch)=>{
 let r=s.data.room
 if(!r||r.epoch!==epoch||typeof cmd!=='string')return
 if(cmd==='leave')return end(r)
 if(!r.players.every(Boolean)||Date.now()-lastCommand<100)return
 lastCommand=r.last=Date.now()
 if(cmd==='skip'&&r.phase==='intro')phase(r,'play')
 else if(cmd==='pause'&&r.phase==='play'){r.returnTo='play';phase(r,'pause')}
 else if(cmd==='resume'&&r.phase==='pause')phase(r,r.returnTo||'play')
 else if(cmd==='next'&&r.phase==='win'&&r.level<6)return start(r,r.level+1)
 else if(['pause','fail'].includes(r.phase)&&['retry','restart'].includes(cmd))return start(r,r.level,cmd==='retry'?r.point:null)
 else return
 send(r)
 })
 s.on('disconnect',()=>drop(s))
 })
 let previous=performance.now(),lastSend=0
 const timer=setInterval(()=>{
 const now=performance.now(),delta=Math.min(.17,(now-previous)/1000),push=now-lastSend>=31
 previous=now;if(push)lastSend=now
 const ms=Date.now()
 for(const r of rooms.values()){
 if((r.missing&&ms-r.missing>(r.phase==='lobby'?900000:180000))||ms-r.last>3600000){end(r);continue}
 if(r.phase==='intro'&&ms-r.since>=33000){phase(r,'play');send(r)}
 if(r.phase!=='play'||r.missing)continue
 let keys=new Set()
 r.masks.forEach((mask,i)=>{
 if(ms>r.until[i])r.masks[i]=0
 else for(let j=0;j<7;j++)if(mask&(1<<j))keys.add(defaults[7*i+j])})
 r.acc+=delta
 while(r.acc>=1/90&&r.phase==='play'){
 r.game.tick(1/90,keys,r.taps);r.taps.clear();r.acc-=1/90
 }
 if(r.phase!=='play')send(r)
 else if(push)send(r,false)
 }
 },11)
 timer.unref()
 return {httpServer,rooms,close:()=>{clearInterval(timer);return new Promise(resolve=>io.close(resolve))}}
}
module.exports={createServer}
if(require.main===module){
 let service=createServer()
 service.httpServer.listen(Number(process.env.PORT||3000),'0.0.0.0',()=>console.log('Split Reality listening on',service.httpServer.address().port))
 process.once('SIGTERM',()=>service.close())
}
