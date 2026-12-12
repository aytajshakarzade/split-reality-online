import {defaults} from './simulation'
import {icon} from './icons'
import {music} from './sound'
export const base={distance:57,aa:true,smooth:true,texture:0,lang:'az',keys:defaults.slice(),diff:1,master:65,music:48,env:55,fx:65,voice:85,mute:false,regional:true,now:false,quality:0,res:720,fps:30,shadow:true,bright:100,shake:false,hints:true,sub:true,size:100,scale:100,motion:false}
export function read(){
 let data={}
 try{data=JSON.parse(localStorage.getItem('caucasusDefinitive'))||{}}catch{}
 let o=structuredClone(base)
 for(let k in base){
 let v=data.o?.[k]
 if(typeof v!==typeof o[k])continue
 if(k==='keys'){if(Array.isArray(v)&&v.length===14&&new Set(v).size===14&&v.every(s=>typeof s==='string'&&/^[a-z0-9]+$/i.test(s)))o.keys=v;continue}
 if(k==='lang'&&!['az','ru','en'].includes(v))continue
 if(k==='distance'&&!(v>=42&&v<=72))continue
 if(typeof v==='number'&&(!Number.isInteger(v)||!({texture:[0,1,2],diff:[0,1,2],quality:[0,1,2],fps:[20,30,60],res:[540,720,900,1080]}[k]?.includes(v)??(v>=(['scale','size','bright'].includes(k)?70:0)&&v<=(['scale','size','bright'].includes(k)?140:100)))))continue
 o[k]=v}
 return {o,save:data.save}
}
export const labels=['Səs|Audio|Звук','Qrafika|Graphics|Графика','İdarəetmə|Controls|Управление','Oyun|Gameplay|Игра','Yaddaş|Data|Данные','Musiqi|Music|Музыка']
export const blue='Mavi|Blue|Синий',orange='Narıncı|Orange|Оранжевый',back='Geri|Back|Назад'
export const keyName=s=>s.replace(/^Key/,'').replace('ArrowUp','↑').replace('ArrowDown','↓').replace('ArrowLeft','←').replace('ArrowRight','→').replace('Right',' R').replace('Control','Ctrl')
export function settings(tab,o,T,btn,sound,save){
 let html=btn('back',back,'go')+'<nav>'+labels.map((n,j)=>btn('tab'+j,n,['sound','screen','keys','energy','flag','music'][j],tab===j?'active':'')).join('')+'</nav>'
 const field=(k,label,values,min=0,max=100)=>{
 let v=o[k],input=values?'<select data-opt="'+k+'">'+values.map((s,j)=>{let key=typeof s==='string'&&s.includes('|')?j:s;return '<option value="'+key+'" '+(key===v?'selected':'')+'>'+T(String(s))+'</option>'}).join('')+'</select>':typeof v==='boolean'?'<input type="checkbox" data-opt="'+k+'" '+(v?'checked':'')+'>':'<span><input type="range" data-opt="'+k+'" min="'+min+'" max="'+max+'" value="'+v+'"> <output>'+v+'</output></span>'
 html+='<label>'+T(label)+input+'</label>'}
 if(tab===0){
 field('master','Ümumi|Master|Общая громкость');field('music',labels[5]);field('env','Mühit|Ambience|Окружение');field('fx','Effektlər|Effects|Эффекты');field('voice','Səsli mətn|Narration|Озвучка');field('mute','Səsi söndür|Mute|Без звука');field('regional','Bölgəyə görə musiqi|Regional soundtrack|Музыка по регионам');field('now','Mahnını göstər|Now playing|Показывать трек')}
 if(tab===1){field('quality','Keyfiyyət|Detail|Качество',['Aşağı|Low|Низкое','Orta|Medium|Среднее','Yüksək|High|Высокое']);field('res','Hündürlük (px)|Target height (px)|Высота (px)',[540,720,900,1080]);field('fps','FPS',[20,30,60]);field('bright','Parlaqlıq|Brightness|Яркость',null,70,130);field('shadow','Kölgələr|Shadows|Тени');field('aa','Hamarlama|Anti-aliasing|Сглаживание');field('texture','Tekstura süzgəci|Texture filtering|Фильтрация текстур',['1×|1×|1×','4×|4×|4×','8×|8×|8×']);field('shake','Kamera titrəyişi|Camera shake|Тряска камеры');html+=btn('full','Tam ekran|Fullscreen|Полный экран','screen')}
 if(tab===2){html+='<div class="line">H · '+T('İpucu|Hint|Подсказка')+'  /  Esc · '+T('Fasilə|Pause|Пауза')+'<span>'+T(blue)+'  /  '+T(orange)+'</span></div>'
 ;['İrəli|Forward|Вперёд','Geri|Back|Назад','Sola|Left|Влево','Sağa|Right|Вправо','Tullan|Jump|Прыжок','Əlaqə|Interact|Действие','Bacarıq|Ability|Способность'].forEach((n,j)=>html+='<div class="line">'+T(n)+'<span>'+btn('key'+j,keyName(o.keys[j]))+btn('key'+(j+7),keyName(o.keys[j+7]))+'</span></div>')
 field('distance','Kamera məsafəsi|Camera distance|Расстояние камеры',null,42,72);field('smooth','Hamar kamera|Camera smoothing|Плавная камера');html+=btn('keys','İlkin düymələr|Restore keys|Сбросить клавиши','retry')}
 if(tab===3){field('diff','Çətinlik|Difficulty|Сложность',['Rahat|Relaxed|Лёгкая','Normal|Normal|Обычная','Çətin|Challenge|Сложная']);field('lang','Dil|Language|Язык',['az','en','ru']);field('hints','İpucları|Hints|Подсказки');field('sub','Altyazı|Subtitles|Субтитры');field('size','Altyazı ölçüsü|Subtitle size|Размер субтитров',null,75,135);field('scale','İnterfeys|UI scale|Интерфейс',null,80,120);field('motion','Hərəkəti azalt|Reduce motion|Меньше движения')}
 if(tab===4)html+='<p>'+T('Fəsil|Chapter|Глава')+' '+(save?save.l+1+' / 7 · '+(save.step+1):'—')+'</p>'+btn('reset','Səyahəti sil|Reset progress|Удалить прогресс','retry')+btn('restore','İlkin ayarlar|Restore settings|Сбросить настройки','settings')
 if(tab===5){html+='<div class="row">'+btn('prev','◁')+btn('toggle',sound.paused?'Başlat|Play|Слушать':'Fasilə|Pause|Пауза')+btn('nextSong','▷')+'<input type="file" accept="audio/*"></div>'
 music.forEach((n,j)=>html+=btn('song'+j,(j+1)+' · '+sound.name(j)+' / '+T(sound.local(j)?'Yerli|Local|Локальная':[0,1,5].includes(j)?'İfa|Recording|Запись':'Sintez|Synthesized|Синтез'),'music',j===sound.id?'active':''))}
 return html
}


