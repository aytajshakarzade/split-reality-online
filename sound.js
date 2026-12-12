import {foley} from './foley'
export const music=['Tac · Keçəçioğlu Məhəmməd (1909)','Heytarı · Əbdülqədir Cabbarov (1902)','Lanterns','Ashiq road','Across the river','Shen Khar Venakhi · Bichebi','Mountain song','Ridge dance','The last road']
export function sound(o){
 let ctx,amb,filter,playing,id=-1,files={},fade,duck=false,lastStep=0,paused=false
 function gain(k){return o.mute?0:o.master*o[k]/10000}
 const effects=foley(gain)
 function init(){if(ctx)return;ctx=true;effects.init();track(0)}
 const cue=effects.cue
 function volume(){if(playing)playing.volume=gain('music')*(duck?.17:.7)}
 function track(n){
 if(id===n&&playing){if(!paused)playing.play().catch(()=>{});return}
 let old=playing;id=n;playing=new Audio(files[n]?.url||'audio/'+([0,1,5].includes(n)?'record':'music_')+n+'.ogg')
 playing.loop=true;playing.volume=0;if(!paused)playing.play().catch(()=>{})
 let now=playing,k=0,v=old?.volume||0
 let f=setInterval(()=>{k++;if(old)old.volume=v*Math.max(0,1-k/20)
 if(now===playing)now.volume=gain('music')*(duck?.17:.7)*k/20
 if(k===20){old?.pause();clearInterval(f)}},60)}
 function update(g,play){
 if(!ctx)return
 if(playing&&playing.currentTime>1.5){let rate=play&&(g.warning||g.left>0)?1.065:1;if(playing.playbackRate!==rate)playing.playbackRate=rate}
 let l=g.l,n=l>=5&&Math.min(...g.ps.map(p=>p.z))>50?l+2:l
 if(o.regional&&id!==n)track(n)
 effects.update(g,play)

 }
 function stop(){window.speechSynthesis?.cancel();duck=false;volume()}
 function speak(text){
 stop();if(!window.speechSynthesis||!gain('voice'))return
 let voice=speechSynthesis.getVoices().find(v=>v.localService&&v.lang.toLowerCase().startsWith(o.lang))
 if(!voice)return
 let u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.volume=gain('voice');duck=true;volume()
 u.onend=u.onerror=()=>{duck=false;volume()};speechSynthesis.speak(u)}
 window.speechSynthesis?.getVoices()
 return {init,track,update,cue,volume,stop,speak,get id(){return Math.max(0,id)},get paused(){return paused},toggle(){paused=!paused;if(paused)playing?.pause();else track(this.id)},name(n){return files[n]?.name||music[n]},local(n){return !!files[n]},replace(n,file){if(!file)return;files[n]={url:URL.createObjectURL(file),name:file.name.replace(/[<>&]/g,'')};id=-1;track(n)}}
}

