// Short cues use local samples. Reuse a limited pool of voices.
export function foley(gain){
 let pool=new Map(),beds=[],foot=0,last=0,step=0,active=false,beat=0
 function play(name,volume=.36,rate=1,bus='fx'){
 if(!active||!gain(bus)||document.hidden)return
 if(!pool.has(name))pool.set(name,new Audio('audio/'+name+'.ogg'))
 let a=pool.get(name)
 if(!a.paused)a.currentTime=0
 a.volume=Math.min(1,volume*gain(bus));a.playbackRate=rate;a.preservesPitch=false
 a.play().catch(()=>{})
 }
 function init(){
 if(active)return
 active=true
 for(let file of ['park_ambience_birds','park_ambience_wind','park_ambience_river','loop_generator_1']){
 let a=new Audio('audio/'+file+'.ogg');a.loop=true;a.volume=0;beds.push(a);a.play().catch(()=>{})}
 }
 function cue(k){
 const sounds={page:'bookFlip1',roll:'rattle1',hit:'lightclunk1',fail:'error_001',save:'metalLatch',pickup:'glass_001',warn:'glitch_001',jump:'beltHandle1',revive:'open_001',win:'confirmation_001'}
 if(sounds[k])play(sounds[k],k==='roll'?.23:.43,k==='hit'?.7:1)
 if(k==='save')setTimeout(()=>play('mechanical1',.26,.8),110)
 if(k==='revive'||k==='win'||k==='save'){
 let notes=k==='win'?[1,1.25,1.5,1.875,2]:[1,1.5]
 notes.forEach((n,j)=>setTimeout(()=>play('pluck_001',.34,n),j*165))}
 }
 function update(g,playMode){
 if(!active)return
 let l=g.l,p=g.ps,wind=g.gust,river=l===3||l===4,urban=l===0||l===2||l===5&&p[0].z<35
 let mix=[urban?.26:.02,wind?.55:urban?.07:.24,river?.49:l===5?.24:0,g.moving?.28:g.held>0?.12:l===4?.07:0]
 beds.forEach((a,i)=>{let target=document.hidden?0:gain('env')*mix[i];a.volume+=(target-a.volume)*.09})
 if(g.time<last)last=step=beat=0
 last=g.time
 if(!playMode)return
 if(last-step>.309&&p.some(x=>x.hp&&x.y===0&&Math.hypot(x.vx,x.vz)>1)){
 let pair=[0,2,0,4,6,8,2][l]
 play('footstep0'+(pair+foot%2),.35,.94+.06*(foot%3));foot++;step=last
 if(foot%3===0)play('metalClick',.12,1.32)}
 if(last-beat>(g.warning?.48:.85)){
 if(g.board||g.warning||g.left>0)play(g.warning?'bong_001':'tick_001',.11,g.warning?.69:1,'music')
 if(g.cargo.moving)play('creak1',.065,.84)
 beat=last}
 }
 return {cue,init,update}
}
