import {network} from './online'
import {picture,capture,record,mission,together,journalTitle,journal,badges} from './story'
import {restoreCargo} from './cargo'
import {renderer} from './render'
import {simulation,defaults} from './simulation'
import {levels,cities,intro} from './chapters'
import {settings,labels,read,base,back} from './settings'
import {icon} from './icons'
import {sound} from './sound'
import {hud,route} from './hud'
import {valid,ledger} from './routes'
let {o,save}=read()
if(!valid(save,levels))save=null
if(!save||![save.l,save.step,save.max].every(Number.isInteger)||!levels[save.l]?.[save.step]||save.max<save.l||save.max>6)save=null
let history=Array.isArray(save?.history)?save.history.filter(x=>x&&Number.isFinite(x.seconds)&&Number.isInteger(x.l)&&levels[x.l]).slice(-7):[]
const ui=document.querySelector('main'),r=renderer(document.querySelector('#view'),o),audio=sound(o),keys=new Set(),taps=new Set()
let page=0,spoke=false,snapped=false,montage=-1,mode='home',g,tab=0,parent='home',binding=-1,elapsed=0,last=0,acc=0,t=0,lastHUD=0,frames=[]
const T=s=>s.split('|')[['az','en','ru'].indexOf(o.lang)]||s.split('|')[0],btn=(id,label,img,cls='',lock=false)=>'<button '+(lock?'disabled':'')+' data-id="'+id+'" class="'+cls+'">'+(img?icon(img):'')+T(label)+'</button>'
const home='Əsas menyu|Main menu|Главное меню',again='Fəsli yenidən başla|Restart chapter|Начать главу заново',retry='Son məntəqədən başla|Retry checkpoint|С контрольной точки',map='Marşrut|Route map|Маршрут',prefs='Ayarlar|Settings|Настройки',credits='Müəlliflər|Credits|Авторы',next='Davam et|Continue|Продолжить'
const localHistory=()=>save?.history||[]
let onlineOptions,localHint=0
const net=network({T,btn,o,show,audio,receive(s,changed){
 if(!s.game)return
 if(changed){
 onlineOptions={...o,diff:s.diff}
 g=simulation(s.level,r.load(s.level),onlineOptions,()=>{})
 elapsed=s.elapsed;spoke=elapsed>28;snapped=false;montage=-1;page=s.level
 history=s.history
 if(s.phase==='win'){try{localStorage.setItem('onlineJournal',JSON.stringify(history))}catch{}}
 }
 // Preserve the closures around the simulation's player array while replacing snapshot fields.
 let {ps,...fields}=s.game
 Object.assign(g,fields)
 g.ps.splice(0,2,...ps)
 if(localHint>performance.now())g.hint=5
 if(changed)show(s.phase)
}})
function persist(){try{localStorage.setItem('caucasusDefinitive',JSON.stringify({o,save}))}catch{}}
function checkpoint(l=g.l,step=g.step){
 save={rev:3,cargo:step?{...g.cargo}:null,hard:step?!!g.solvedHard:false,damage:step?g.damage:0,done:ledger(l,levels[l],step),l,step,max:Math.max(save?.max||0,l),history,seconds:l===g.l?g.time:0,stars:l===g.l?g.stars:0,revives:l===g.l?g.revives:0};persist()}
function event(k){
 audio.cue(k)
 if(k==='save')checkpoint()
 if(k==='win'){
 elapsed=0;snapped=false;montage=-1;page=g.l;let h=record(g,history);history=history.filter(x=>x.l!==g.l);history.push(h)
 checkpoint(Math.min(6,g.l+1),0);show('win')}
 if(k==='fail')show('fail')
}
function load(l,step=0){
 g=simulation(l,r.load(l),o,event,step)
 if(step&&save?.l===l&&step===save.step){restoreCargo(g,save.cargo,r.load(l));g.damage=Number(save.damage)||0;g.solvedHard=!!save.hard;for(let k of ['seconds','stars','revives'])if(Number.isFinite(save[k])&&save[k]>=0)g[k==='seconds'?'time':k]=save[k]}
}
function start(l,step=0,film=false){
 load(l,step);acc=0;checkpoint();elapsed=0;show(film?'intro':'play')
 spoke=false}
function show(m){
 if(mode==='intro'&&m!=='intro'){audio.stop();ui.animate([{opacity:0},{opacity:1}],{duration:o.motion?0:510})}
 mode=m;binding=-1;keys.clear();taps.clear();ui.style.fontSize=o.scale+'%';document.documentElement.lang=o.lang
 let html='',sheet=true
 if(m==='home'){
 history=localHistory();if(!g||g.l||g.step||g.time)load(0)
 sheet=false
 html='<section class="home"><h1>SPLIT<br>REALITY</h1><div class="tag">The Caucasus Journey</div>'+btn('online',T('Onlayn oyna|Play online|Играть онлайн'),'go','primary')+btn('new','Yerli oyun|Local journey|Локальная игра','keys')+(save?btn('continue',next+'','flag'):'')+btn('map',map,'map')+btn('journal',journalTitle,'flag')+btn('prefs',prefs,'settings')+btn('controls',labels[2],'keys')+btn('credits',credits,'success')+btn('quit','Çıxış|Quit|Выход','quit')+'<div class="lang">'+['az','en','ru'].map(lang=>btn(lang,lang.toUpperCase(),null,o.lang===lang?'active':'')).join('')+'</div><small class="foot">'+icon('flag')+' '+cities[save?.max||0]+'</small></section>'
 }else if(m==='online')html=net.html()
 else if(m==='intro'){sheet=false;html='<div class="opening"><h2>SPLIT REALITY</h2><small>The Caucasus Journey</small><p style="font-size:'+o.size+'%">'+(o.sub?T(mission):'')+'</p></div><div class="skip">'+btn('skip','Keç|Skip|Пропустить','go')+'</div>'}
 else if(m==='play'){sheet=false;html=hud(g,net.active?onlineOptions:o,T,audio)+net.tag()}
 else if(m==='prefs')html=settings(tab,o,T,btn,audio,save)
 else if(m==='journal'){
 let log=history.slice()
 try{for(let item of JSON.parse(localStorage.getItem('onlineJournal')||'[]'))if(!log.some(x=>x.l===item.l)&&Number.isInteger(item.l)&&levels[item.l]&&Number.isFinite(item.seconds)&&Number.isInteger(item.integrity)&&Number.isInteger(item.revives))log.push(item)}catch{}
 html=btn('back',back,'go')+journal(log,page,T,btn,audio)}
 else if(m==='map')html=btn('back',back,'go')+route(save?.max||0)+cities.map((n,j)=>btn('level'+j,'0'+(j+1)+'  '+n,j>(save?.max||0)?'lock':history.some(x=>x.l===j)?'done':'flag','',j>(save?.max||0))).join('')
 else if(m==='credits')html=btn('back',back,'go')+'<h2>'+T(credits)+'</h2><p>Split Reality · Heritage Journey 8.0 / Three.js · MIT / Noto · OFL</p><p>Tac · Keçəçioğlu Məhəmməd (1909)<br>Heytarı · Əbdülqədir Cabbarov (1902)<br>Shen Khar Venakhi · Bichebi / Sosomk<br>Wikimedia Commons · Public domain</p><p>'+T('Digər musiqilər sintez olunub.|Other cues are synthesized Heritage compositions.|Остальная музыка синтезирована в Heritage.')+'</p>'+btn('library',labels[5],'music')
 else if(m==='pause'||m==='fail'){
 html='<h2>'+T(m==='pause'?'Fasilə|Paused|Пауза':'Səyahət dayandı|Mission failed|Задание провалено')+'</h2>'+(m==='pause'?btn('resume',next,'go','primary'):'')+btn('retry',retry,'retry')+btn('restart',again,'flag')+btn('prefs',prefs,'settings')+btn('home',home,'map')}
 else if(m==='win'){
 sheet=false;let end=g.l===6
 html=(end?'<div id="memories"></div>':'')+'<section class="journal" '+(end?'style="opacity:0;pointer-events:none"':'')+'><h2>'+T(end?together:'Məntəqəyə çatdınız|Destination reached|Вы прибыли')+' · '+cities[g.l]+'</h2>'+route(g.l)+'<div>'+icon('flag')+' '+levels[g.l].length+'　'+icon('energy')+' '+g.stars+'　'+icon('rescue')+' '+g.revives+'　'+Math.round(g.time)+' s '+(end?' · '+history.length+'/7 · '+Math.round(history.reduce((n,x)=>n+x.seconds,0))+' s':'')+'</div><div class="awards">'+badges(history.find(h=>h.l===g.l),T)+'</div>'+(end?btn('journal',journalTitle,'flag'):btn('next',cities[g.l+1],'go','primary'))+btn('home',home,'map')+'</section>'}
 ui.innerHTML=sheet?'<section class="sheet">'+html+'</section>':html
}
function click(id){
 audio.init()
 if(net.commands(id))return
 if(['az','ru','en'].includes(id)){o.lang=id;persist();show(mode);return}
 if(id==='new'){if(save&&!confirm(T('Yenidən başlayaq?|Start over and clear progress?|Сбросить прогресс?')))return;history=[];save=null;start(0,0,true)}
 else if(id==='continue'||id==='retry')start(save.l,save.step)
 else if(id==='next')start(g.l+1)
 else if(id==='restart')start(g.l)
 else if(id.startsWith('level'))start(+id.slice(5))
 else if(id.startsWith('page')){audio.cue('page');page=+id.slice(4);show('journal')}
 else if(id.startsWith('entry')){o.regional=false;audio.track(+id.slice(5));persist()}
 else if(['journal','map','credits','prefs','controls','library'].includes(id)){parent=mode==='win'?'home':mode;tab=id==='controls'?2:id==='library'?5:0;show(['journal','map','credits'].includes(id)?id:'prefs')}
 else if(id==='back'){if(parent==='credits'){parent='home';show('credits')}else show(parent)}
 else if(id==='skip'||id==='resume')show('play')
 else if(id==='quit'){window.close();if(!window.closed)ui.innerHTML='<section class="sheet">'+T('Pəncərəni bağlayın|Close this window|Закройте окно')+'</section>'}
 else if(id==='home')show('home')
 else if(id.startsWith('tab')){tab=+id.slice(3);show('prefs')}
 else if(id==='full'){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}
 else if(id==='keys'){o.keys=defaults.slice();persist();show(mode)}
 else if(id.startsWith('key')){binding=+id.slice(3);ui.querySelector('[data-id='+id+']').textContent='…'}
 else if(id==='restore'){Object.assign(o,structuredClone(base));audio.volume();persist();show(mode)}
 else if(id==='reset'){if(confirm(T('Səyahət silinsin?|Erase progress?|Удалить прогресс?'))){save=null;history=[];try{localStorage.removeItem('onlineJournal');localStorage.removeItem('splitCheckpoint')}catch{} persist();show('home')}}
 else if(id==='toggle'){audio.toggle();show(mode)}
 else if(id==='prev'||id==='nextSong'||id.startsWith('song')){o.regional=false;audio.track(id.startsWith('song')?+id.slice(4):(audio.id+(id==='prev'?8:1))%9);persist();show(mode)}
}
ui.onclick=e=>{let b=e.target.closest('button');if(b&&!b.disabled)click(b.dataset.id)}
ui.oninput=e=>{let el=e.target,k=el.dataset.opt
 if(el.type==='file'){audio.replace(audio.id,el.files[0]);o.regional=false;show(mode);return}
 if(!k)return
 o[k]=el.type==='checkbox'?el.checked:k==='lang'?el.value:+el.value
 if(el.type==='range')el.nextElementSibling.value=el.value
 ui.style.fontSize=o.scale+'%';audio.volume();persist();if(k==='lang')show(mode)}
window.onkeydown=e=>{
 let c=e.code
 if(binding>=0){
 e.preventDefault()
 if(c!=='Escape'){
 if(c==='KeyH'||o.keys.some((v,i)=>i!==binding&&c===v)){alert(T('Düymə istifadədədir|Already assigned|Клавиша занята'));return}
 o.keys[binding]=c;persist()}
 show(mode);return}
 if(mode==='online'&&c==='Escape'){click(net.active?'leave':'closeNet');return}
 if(mode==='online'&&c==='Enter'&&e.target.id==='invite'){e.preventDefault();click('joinRoom');return}
 if(c==='Escape'&&!e.repeat&&net.active){if(mode==='play')click('pause');else if(mode==='pause')click('resume');else if(mode==='intro')click('skip');else if(mode==='prefs')click('back');return}
 if(c==='Escape'&&!e.repeat){if(mode==='play')show('pause');else if(mode==='pause')show('play');else if(mode==='intro')click('skip');else if(['prefs','journal','map','credits'].includes(mode))click('back');return}
 if(mode==='play'){
 if(o.keys.includes(c)||c==='KeyH')e.preventDefault()
 if(net.active){if(!e.repeat)net.key(c,true);if(c==='KeyH')localHint=performance.now()+6000;return}
 if(!e.repeat)taps.add(c);keys.add(c);if(c==='KeyH')g.hint=6;return}
 if(e.target.matches('input,select'))return
 if(c==='ArrowUp'||c==='ArrowDown'){e.preventDefault();let bs=[...ui.querySelectorAll('button:enabled')],j=bs.indexOf(document.activeElement);bs[(j+(c==='ArrowDown'?1:-1)+bs.length)%bs.length]?.focus()}
 if(c==='Enter'&&!e.repeat&&!e.target.closest('button'))ui.querySelector('button:enabled')?.click()
}
window.onkeyup=e=>{if(net.active)net.key(e.code,false);keys.delete(e.code)}
window.onblur=()=>{keys.clear();taps.clear();if(net.active)net.reset();else if(mode==='play')show('pause')}
load(0)
show(net.invite?'online':'home')
window.addEventListener('hashchange',()=>{if(!net.active&&mode==='home'&&location.hash.length===8)location.reload()})
function frame(now){
 requestAnimationFrame(frame)
 let ms=now-last;if(ms<1000/(['play','intro','win'].includes(mode)?o.fps:mode==='home'?20:10)-1.4)return
 last=now;let dt=Math.min(ms/1000,.2);t+=dt
 if(document.hidden)return
 if(mode==='play'){
 frames.push(ms);if(frames.length>180)frames.shift()
 if(!net.active)acc+=dt;while(!net.active&&acc>=1/90&&mode==='play'){g.tick(1/90,keys,taps);taps.clear();acc-=1/90}
 if(mode==='play'&&now-lastHUD>90){lastHUD=now;ui.innerHTML=hud(g,net.active?onlineOptions:o,T,audio)+net.tag()}
 }
 if(mode==='intro'){
 let prev=elapsed;elapsed+=dt
 for(let at of [9,15,20,24])if(prev<at&&elapsed>=at)audio.cue(at===24?'warn':at===20?'revive':'pickup')
 if(elapsed>28&&!spoke){audio.speak(T(mission));spoke=true}
 document.querySelector('#view').style.opacity=Math.min(1,elapsed/2.4,(33-elapsed)/.75)
 ui.querySelector('.opening').style.opacity=Math.min(1,Math.max(0,elapsed-26.8))
 if(elapsed>=33&&!net.active)show('play')
 }
 if(mode!=='intro')document.querySelector('#view').style.opacity=1
 if(mode==='win'){
 elapsed+=dt
 if(g.l===6){
 let n=elapsed<4?-1:elapsed>=12?7:Math.floor((elapsed-4)*7/8)
 if(n!==montage){montage=n;ui.querySelector('#memories').innerHTML=n<7?picture(n)+'<h2>'+cities[n]+'</h2>':''}
 if(n===7)ui.querySelector('.journal').style.cssText=''
 }
 }
 audio.update(g,mode==='play')
 r.draw(g,mode,t,elapsed)
 if(mode==='win'&&elapsed>=0&&!snapped){capture(document.querySelector('#view'),g.l);snapped=true}
}
requestAnimationFrame(frame)
import {center} from './world'
import {advise} from './solver'
if(TESTING&&location.hash==='#qa')window.qa={advise,center,start,show,click,keys,taps,o,r,audio,frames,get g(){return g},get mode(){return mode},get save(){return save}}

