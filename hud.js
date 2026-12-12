import {center} from './world'
import {panel} from './puzzles'
import {advise} from './solver'
import {levels,cities} from './chapters'
import {icon} from './icons'
import {blue,orange,keyName} from './settings'
export function route(l){
 let pts=[[18,94],[100,103],[222,71],[288,47],[331,40],[376,22],[483,49],[525,68],[568,81],[618,99]]
 return '<svg class="route" viewBox="0 0 650 128"><path d="M'+pts.join(' L')+'" fill="none" stroke="#ffcb83" stroke-width="2"/>'+pts.map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="'+([0,1,2,3,4,5,9][l]===j?7:3)+'" fill="ivory"/><text font-size="12" text-anchor="middle" fill="ivory" x="'+(x+4)+'" y="'+(y+(j%2?19:-11))+'">'+['Bakı','Ələt','Gəncə','Qazax','Red Bridge','Tbilisi','Akhaltsikhe','Vale','Posof','Ardahan'][j]+'</text>').join('')+'</svg>'}
function mini(g){
 let x=z=>38+center(z,g.l)*3,y=z=>108-(z-g.action().z)*1.35
 const dot=(p,c,r)=>'<circle cx="'+(38+p.x*3)+'" cy="'+y(p.z)+'" r="'+r+'" fill="'+c+'" stroke="#102735"/>'
 let path=Array.from({length:levels[g.l].at(-1).z+1},(_,z)=>x(z)+','+y(z)).join(' ')
 return '<svg viewBox="0 0 76 150" class="mini"><polyline points="'+path+'" fill="none" stroke="#ffefd155" stroke-width="25"/>'+g.hazards.map(h=>dot({x:center(h.z,g.l),z:h.z},'#ff7044',4)).join('')+dot(g.cargo,'#86ffcd',5)+dot({z:g.action().z-6,x:center(g.action().z-6,g.l)},'#96ffaf',3)+g.ps.map((p,i)=>(g.action().k==='code'?'':dot(g.target(i),'ivory',4))+dot(p,i?'orange':'cyan',6)).join('')+'</svg>'
}
export function hud(g,o,T,sound){
 let a=g.action(),k=a.k
 if(g.choose){
 let key=n=>'<kbd>'+keyName(o.keys[n])+'</kbd>'
 return '<div class="caption" style="bottom:30%">'+T('Narıncı, yük yolunu seç|Orange, choose the freight lane|Оранжевый, выбери полосу')+'<br>'+key(9)+' '+(g.lane<0?'✓ ':'')+T('Nüvə|Core|Ядро')+' +25　 /　'+key(10)+' '+(g.lane>0?'✓ ':'')+T('Komanda|Team|Команда')+' +20<br>'+T('Birlikdə təsdiqləyin|Confirm together|Подтвердите вместе')+' '+key(5)+' + '+key(12)+'</div>'}
 if(g.board){
 let key=(i,n)=>'<kbd>'+keyName(o.keys[i*7+n])+'</kbd>',hint=g.hint>0||o.hints&&g.idle>[12,30,50][o.diff],tip=''
 if(hint){let [i,n]=advise(g.board);tip='<div class="caption">'+T(i?orange:blue)+' '+key(i,n)+'</div>'}
 return panel(g.board,T,key)+tip}
 return g.ps.map((p,i)=>{
 let b=g.target(i),dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz),near=d<(b.key===null?3:2.15)
 let task=!p.hp?'Tərəfdaşını gözlə|Wait for rescue|Жди помощи':b.revive?'Tərəfdaşını canlandır|Revive your partner|Помоги напарнику':b.key===-1?'Tərəfdaşına yol ver|Give your partner room|Пропусти напарника':k==='relay'&&i?'Qarşı tərəfdə yolu aç|Unlock the far side|Открой путь с той стороны':a.text
 let hint=g.hint>0||o.hints&&g.idle>[5,13,19][o.diff]
 let key=n=>'<kbd>'+keyName(o.keys[i*7+n])+'</kbd>'
 if(!b.revive&&p.hp){
 if(!i&&['push','handle','gear','deck','anchor','fan','lock','align','clear'].includes(k))task='Enerjini saxla|Keep the power on|Удерживай питание'
 if(i&&['power','lift','stabilize','scan'].includes(k)&&g.l)task='Mexanizmi sabit saxla|Brace the mechanism|Удерживай механизм'
 if(i&&k==='gear'&&!g.part)task='Dişli çarxı götür|Pick up the gear|Возьми шестерню'
 if(k==='code'&&i===g.phase%2)task='Nömrəni soruş|Ask for the next number|Спроси следующий номер'
 if(k==='code'&&i!==g.phase%2)task='Nömrəni söylə|Call out the number|Назови номер'
 if(i&&k==='push')task='Dəstəyi sağa apar|Follow the handle right|Веди ручку вправо'
 }
 if(b.ready)task='Hazır olduqda birlikdə basın|Hold together when ready|Удерживайте вместе для старта'
 if(b.dock)task=g.cargo.docked?'Nüvəni birlikdə qoşun|Dock the core together|Вместе подключите ядро':'Yük üçün yol açın|Clear the way for cargo|Освободите путь для груза'
 let text=!p.hp?'—':b.key===-1?T(i?blue:orange)+' · '+T(a.text):!near?((Math.abs(dx)>Math.abs(dz)?dx>0?'→':'←':dz>0?'↑':'↓')+' '+Math.ceil(d)+' m')+(hint||!g.step?'  '+[0,2,1,3].map(key).join(' '):''):b.key===null?T('Birlikdə|Together|Вместе'):(k==='code'&&!b.revive?'':T('Basılı saxla|Hold|Удерживай')+' ')+key(b.key)
 if(k==='code'&&p.hp&&!b.revive&&i!==g.phase%2)text+='  '+g.order().map((j,n)=>n===g.phase?'<b>['+(j+1)+']</b>':j+1).join(' · ')
 if(k==='code'&&!b.revive&&i===g.phase%2)text=key(5)+' · 1 / 2 / 3'
 if(hint&&b.key>=0&&near&&a.role===2&&k!=='code'&&!b.revive)text+=' · '+T('Eyni vaxtda|At the same time|Одновременно')
 let color=i?'var(--amber)':'var(--blue)'
 return '<div class="hud" style="left:'+50*i+'%;color:'+color+';font-size:clamp(12px,'+1.35*o.scale/100+'vw,26px)">'+icon('energy')+' '+T(i?orange:blue)+'  '+p.hp+' <meter style="color:'+color+'" max="100" value="'+p.hp+'"></meter><div class="task">'+T(task)+'<br><span>'+text+'</span><div style="height:3px;background:currentColor;width:'+Math.min(100,100*(g.rescue||(b.ready?g.prepare/.52:g.held/a.time)))+'%"></div></div></div>'
 }).join('')+'<div class="shared" style="font-size:1.15vw">'+cities[g.l]+'<br>'+icon('flag')+' '+(g.step+1)+' / '+levels[g.l].length+' · ◈ '+g.cargo.integrity+'%'+mini(g)+(o.now?sound.name(sound.id):'')+'</div>'+
 (g.warning||g.flash>0||g.ready?'<div class="alert" style="top:28vh;'+(k==='sync'&&g.green?'background:#167554':'')+'">'+(g.flash>0?T('Səhv qoşulma|Circuit tripped|Сбой цепи'):g.warning)+(k==='sync'?(g.green?' ✓ ':' × '):'')+(g.ready?Math.ceil(g.left||0)+' s':'')+'</div>':'')
}
