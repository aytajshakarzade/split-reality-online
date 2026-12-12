import {cities} from './chapters'
import {icon} from './icons'
import {route} from './hud'
export const mission='Enerji nüvəsini birlikdə Türkiyəyə çatdırın.|Deliver the energy core to Turkey together.|Вместе доставьте энергетическое ядро в Турцию.'
export const together='Birlikdə bacardıq.|We made it together.|Мы справились вместе.'
export const journalTitle='Yol gündəliyi|Travel journal|Дневник путешествия'
const notes=[
'Qız qalası və Şirvanşahlar sarayı İçərişəhərdədir.|The Maiden Tower and the Palace of the Shirvanshahs stand in Baku’s Old City.|Девичья башня и дворец Ширваншахов находятся в Старом городе Баку.',
'Qobustan qədim qayaüstü təsvirləri ilə tanınır.|Gobustan’s rock engravings preserve scenes of prehistoric life.|Наскальные рисунки Гобустана сохранили сцены доисторической жизни.',
'Qırmızı kərpic Gəncə memarlığının səciyyəvi cəhətidir.|Red brickwork is a hallmark of Ganja’s architecture.|Красный кирпич характерен для архитектуры Гянджи.',
'Damcılı mağarası Avey dağındadır.|Damjili Cave lies on Mount Avey in the Qazax region.|Пещера Дамджылы расположена на горе Авей в Газахском районе.',
'Qırmızı körpü qədim karvan yolunda, Xram çayı üzərində tikilib.|The Red Bridge carried an old caravan route across the Khrami River.|Красный мост пересекал реку Храми на старом караванном пути.',
'Sololakidə taxta eyvanlı Tbilisi evlərinə rast gəlmək olar.|In Tbilisi’s Sololaki district, wooden balconies overlook the streets.|В тбилисском районе Сололаки сохранились дома с деревянными балконами.',
'Ərdahanda Kür vadisində qayalarda mağara məskənləri var.|The Kura valley in Ardahan contains settlements carved into rock.|В долине Куры в Ардахане сохранились скальные поселения.']
const awards=['İlk addım|First journey|Первый шаг','Əsl dostluq|True friendship|Настоящая дружба','Zərərsiz keçid|Perfect crossing|Безупречная переправа','Ehtiyatlı çatdırılma|Careful delivery|Бережная доставка','Usta mühəndislər|Master engineers|Мастера-инженеры','Üç ölkə|Three countries|Три страны']
export function record(g,history){
 const previous=history.find(h=>h.l===g.l)
 let earned=[g.l===0,g.revives>0,g.l===3&&!g.damage,g.cargo.integrity===100,g.solvedHard,g.l===6&&new Set(history.map(h=>h.l)).size>=6]
 let badges=awards.map((_,i)=>i).filter(i=>earned[i]||previous?.badges?.includes(i))
 return {l:g.l,seconds:g.time,revives:g.revives,stars:g.stars,integrity:g.cargo.integrity,badges}
}
export function picture(l){
 try{let img=localStorage.getItem('postcard_'+l);return img?.startsWith('data:image/jpeg;base64,')&&/^[a-zA-Z0-9+/=]+$/.test(img.slice(23))?'<img src="'+img+'" alt="'+cities[l]+'">':''}catch{return ''}
}
export function capture(canvas,l){
 let card=document.createElement('canvas');card.width=680;card.height=383
 let ctx=card.getContext('2d');let w=Math.min(canvas.width,canvas.height*1.78)
 ctx.drawImage(canvas,(canvas.width-w)/2,0,w,canvas.height,0,0,680,383)
 try{localStorage.setItem('postcard_'+l,card.toDataURL('image/jpeg',.86))}catch{}
}
export function badges(h,T){return (h?.badges||[]).filter(i=>awards[i]).map(i=>icon('success')+' '+T(awards[i])).join('　')}
export function journal(history,l,T,btn,audio){
 let h=history.find(h=>h.l===l)
 return '<h2>'+T(journalTitle)+'</h2><div class="book"><div>'+cities.map((s,i)=>btn('page'+i,s,history.some(x=>x.l===i)?'done':'lock',i===l?'active':'')).join('')+'</div><article>'+ (h?picture(l):route(l))+'<h3>'+cities[l]+'</h3>'+(h?T(notes[l])+'<p>'+Math.round(h.seconds)+' s　◈ '+h.integrity+'%　'+icon('rescue')+' '+h.revives+'</p>'+badges(h,T)+'<br>'+btn('entry'+l,audio.name(l),'music'):T('Səyahəti davam etdirin|Complete this chapter to collect the postcard.|Пройдите главу, чтобы получить открытку.'))+'</article></div>'
}
export function sceneCamera(cam,t,reduced){
 let frames=[[0,-1.9,3.7,4.2,-2,4,-9],[6,1.2,2.1,1,3,2.2,-10],[9,.7,1.63,3.85,.45,1.25,-1],[13,-.7,1.48,3.24,.58,1.27,-1],[16,.35,1.37,3.2,.52,1.2,-1],[20,2.5,1.32,2.4,1.2,1.15,-1.8],[23,2.9,1.68,1.1,2.6,1.15,-3.5],[25,2,1.37,-4,3,1.92,-11],[27,.68,1.67,4.78,.8,1.44,-1.3],[33,.65,2.6,5.5,.7,1.13,-2.4]]
 let n=frames.findIndex(a=>a[0]>t);if(n<1)n=frames.length-1
 let a=frames[n-1],b=frames[n],v=Math.min(1,(t-a[0])/(b[0]-a[0]));v=v*v*(3-2*v)
 let p=reduced?frames[8]:a.map((x,i)=>x+(b[i]-x)*v)
 cam.position.set(...p.slice(1,4));cam.lookAt(...p.slice(4,7))
}
export function filmRobots(m,i,t,p){
 let start=i?15:9,awake=t>=start,s=i?1:-1
 m.position.set(.66+s*.86,0,-1.17)
 m.rotation.y=t<12?-.13*s:t<17?-s*.98:t<24?(i?2.56:1.28):-.56*s
 m.animate({...p,hp:awake?100:0},t,t>12&&t<15&&!i?'help':i&&t>17&&t<21?'act':t>=24&&t<26?'fear':'')
}
