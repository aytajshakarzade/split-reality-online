import {icon} from './icons'
import {keyName} from './settings'
const labels={
 online:'Onlayn oyna|Play online|Играть онлайн',
 create:'Otaq yarat|Create room|Создать комнату',
 join:'Qoşul|Join room|Войти',
 code:'Dəvət kodu|Invitation code|Код приглашения',
 copy:'Dəvəti köçür|Copy invitation|Скопировать приглашение',
 copied:'Köçürüldü|Copied|Скопировано',
 host:'Mavi · Otaq sahibi|Blue · Host|Синий · Хозяин',
 guest:'Narıncı · Qonaq|Orange · Guest|Оранжевый · Гость',
 resume:'Onlayn səfərə davam et|Host from last checkpoint|Создать из сохранения',
 back:'Geri|Back|Назад',
 leave:'Otaqdan çıx|Leave room|Покинуть комнату',
 share:'Dostuna bu keçidi göndər. Qoşulanda oyun başlayacaq.|Send this link to your friend. The journey starts when they join.|Отправьте ссылку другу. Игра начнётся, когда он войдёт.',
 reconnect:'Yenidən qoşulur…|Reconnecting…|Восстанавливаем связь…',
 missing:'Otaq tapılmadı. Kodu yoxlayın.|Room unavailable. Check the code.|Комната не найдена. Проверьте код.',
 expired:'Saxlanmış sessiya bitib. Yeni otaq yaradın.|Session expired. Create a new room.|Сессия истекла. Создайте комнату.',
 busy:'Server məşğuldur. Yenidən cəhd edin.|Server busy. Try again shortly.|Сервер занят. Повторите позже.',
 full:'Otaq doludur.|This room is full.|Комната заполнена.',
 ended:'Otaq bağlandı.|The room has closed.|Комната закрыта.',
 waiting:'Tərəfdaşla əlaqə kəsildi. 3 dəqiqə gözləyirik.|Partner disconnected. Their seat is reserved for three minutes.|Связь с напарником потеряна. Ждём три минуты.',
 connecting:'Qoşulur…|Connecting…|Подключение…',
 intro:'Bir otaq, iki kompüter. Otaq sahibi çətinliyi seçir.|Two computers, one journey. The host chooses difficulty in Settings.|Два компьютера, одно путешествие. Сложность выбирает хозяин в настройках.'
}
const clean=v=>String(v||'').toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,7)
export function network({T,btn,o,show,receive,audio}){
 const socket=io({autoConnect:false}),key='splitSeat',save='splitCheckpoint'
 let leaving=false,seat,pending,phase,epoch=-1,notice='',away=false,mask=0,invite=clean(location.hash.slice(1)),recent
 try{recent=JSON.parse(sessionStorage.getItem(key))}catch{}
 const say=k=>T(labels[k]||labels.missing)
 const checkpoint=()=>{try{return localStorage.getItem(save)}catch{}}
 function clear(){
 leaving=false;seat=pending=null;phase=null;epoch=-1;away=false;mask=0;recent=null
 try{sessionStorage.removeItem(key)}catch{}
 socket.disconnect()
 }
 function error(k){clear();notice=k;show('online')}
 function enter(){
 if(!pending&&!seat)return
 const data=seat?{action:'rejoin',...seat}:pending
 socket.timeout(15000).emit('enter',data,(err,reply)=>{
 if(err){if(socket.connected)error('busy');return}
 if(reply?.error)return error(reply.error)
 seat=reply;pending=null;epoch=-1;phase=null;notice=''
 try{sessionStorage.setItem(key,JSON.stringify(seat))}catch{}
 })
 }
 socket.on('connect',enter)
 socket.on('disconnect',()=>{if(!leaving&&(seat||pending)){notice='reconnect';show('online')}})
 socket.on('connect_error',()=>{if(pending){notice='reconnect';show('online')}})
 socket.on('ended',()=>error('ended'))
 socket.on('cue',k=>audio.cue(k))
 socket.on('checkpoint',value=>{try{localStorage.setItem(save,value)}catch{}})
 socket.on('state',s=>{
 if(leaving||!seat||s.epoch<epoch)return
 let wait=s.phase!=='lobby'&&!s.connected.every(Boolean)
 let change=s.epoch!==epoch||phase!==s.phase||wait!==away
 phase=s.phase;epoch=s.epoch;away=wait
 if(change)mask=0
 if(phase==='lobby'||away){notice=away?'waiting':'';show('online');return}
 receive(s,change)
 })
 const input=()=>{if(seat&&socket.connected&&phase==='play')socket.emit('input',mask,epoch)}
 setInterval(()=>{if(mask)input()},500)
 function commands(id){
 if(id==='online'){notice='';show('online');return true}
 if(id==='leave'&&!seat){clear();show('home');return true}
 if(id==='closeNet'){clear();show('home');return true}
 if(id==='create'||id==='joinRoom'||id==='hostSave'||id==='rejoin'){
 let code=clean(document.querySelector('#invite')?.value)
 if(id==='joinRoom'&&code.length!==7){invite=code;notice='missing';show('online');return true}
 pending=id==='rejoin'?{action:'rejoin',...recent}:id==='joinRoom'?{action:'join',code}:{action:'create',diff:o.diff,resume:id==='hostSave'?checkpoint():null}
 notice='connecting';show('online');socket.connect();return true
 }
 if(id==='copy'){
 const el=document.querySelector('#share');el.select()
 navigator.clipboard?.writeText(el.value).then(()=>document.querySelector('[data-id=copy]').textContent=say('copied')).catch(()=>{})
 return true}
 if(!seat)return false
 if(['home','leave','journal'].includes(id)){
 if(leaving)return true
 leaving=true
 const finish=()=>{if(!leaving)return;clear();show(id==='journal'?'journal':'home')}
 if(socket.connected)socket.timeout(4000).emit('leave',finish)
 else finish()
 return true}
 if(['skip','pause','resume','next','retry','restart'].includes(id)){socket.emit('command',id,epoch);return true}
 return false
 }
 function controls(i){return o.keys.slice(i*7,i*7+7).map(keyName).join('  ')}
 function html(){
 if(seat&&phase==='lobby'&&!notice){
 let link=location.origin+location.pathname+'#'+seat.code
 return '<small>'+say('host')+'</small><h2>'+say('code')+'</h2><strong class="roomcode">'+seat.code+'</strong><p>'+say('share')+'</p><input id="share" readonly value="'+link+'"><div class="row">'+btn('copy',say('copy'),'go','primary')+btn('leave',say('leave'),'quit')+'</div>'}
 if(pending||seat)return '<h2>'+say(notice||'connecting')+'</h2>'+btn('leave',say('leave'),'quit')
 return btn('closeNet',say('back'),'go')+'<div class="lang">'+['az','en','ru'].map(v=>btn(v,v.toUpperCase(),null,v===o.lang?'active':'')).join('')+'</div><h2>'+say('online')+'</h2><p>'+say('intro')+'</p><div class="row">'+btn('create',say('create'),'flag','primary')+(checkpoint()?btn('hostSave',say('resume'),'retry'):'')+(recent?btn('rejoin',say('reconnect'),'go'):'')+'</div><label>'+say('code')+'<input id="invite" autocomplete="off" maxlength="7" value="'+invite+'"></label>'+btn('joinRoom',say('join'),'go')+'<p role="status">'+(notice?say(notice):'')+'</p><small>'+say('host')+'　'+controls(0)+'</small><small>'+say('guest')+'　'+controls(1)+'</small>'
 }
 return {html,commands,title:say('online'),get active(){return !!seat},get invite(){return invite},get role(){return seat?.role},
 tag:()=>seat?'<small class="seat" style="color:var(--'+(seat.role?'amber':'blue')+')">'+say(seat.role?'guest':'host')+' · '+seat.code+'</small>':'',
 reset(){mask=0;input()},
 key(c,down){let j=o.keys.indexOf(c)-seat.role*7;if(j>=0&&j<7){mask=down?mask|(1<<j):mask&~(1<<j);input()}}
 }
}
