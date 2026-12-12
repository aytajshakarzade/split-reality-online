export const cities=['Bakı','Qobustan · Ələt','Gəncə','Qazax','Qırmızı Körpü','Tbilisi · Akhaltsikhe','Posof · Ardahan']
export const intro='Yolumuz Bakıdan Türkiyəyədir. Bu enerji nüvəsini birlikdə son məntəqəyə çatdırmalıyıq. Qarşımızda bağlı yollar, təhlükəli keçidlər və uzun bir səyahət var.|Our journey begins in Baku. Together, we must deliver this energy core to Turkey. Blocked roads, dangerous crossings and a long adventure lie ahead.|Наше путешествие начинается в Баку. Вместе мы должны доставить энергетическое ядро в Турцию. Впереди закрытые дороги, опасные переходы и долгий путь.'
const tasks={
alley:'Dalana birlikdə gəlin|Enter the alley together|Войдите в переулок вместе',
handle:'Dəstəyin kilidini aç|Release the handle latch|Освободи фиксатор ручки',
rescue:'Tərəfdaşını xilas et|Rescue your partner|Спаси напарника',
meet:'Yük arabasına yaxınlaşın.|Approach the transport cart.|Подойдите к тележке.',
power:'Cərəyanı bərpa et|Restore power|Подай питание',
push:'Arabanı kənara çək|Push the cart aside|Сдвинь тележку',
gate:'Darvazanı birlikdə açın|Open the gate together|Вместе откройте ворота',
finish:'Məntəqəyə birlikdə çatın|Reach the post together|Вместе дойдите до поста',
wind:'Küləkdən qayaların yanında qorunun|Shelter by the rocks|Укройтесь за скалами',
stabilize:'Stabilizatoru işə sal|Start the stabilizer|Включи стабилизатор',
anchor:'Lövbəri bərkit|Secure the anchor|Закрепи якорь',
recover:'Yükü götürün|Recover the cargo|Заберите груз',
code:'Ardıcıllıqla qoş|Connect in order|Соедини по порядку',
gear:'Dişli çarxı quraşdır|Fit the missing gear|Установи шестерню',
light:'İşıqları yandırın|Restore the lights|Включите освещение',
inspect:'Dayaqları yoxlayın|Inspect the supports|Проверьте опоры',
lift:'Qaldırıcını işə sal|Power the lift|Включи подъёмник',
deck:'Örtüyü quraşdır|Install the deck|Уложи настил',
relay:'Qaldırıcını saxla|Keep the lift powered|Удерживай подъёмник',
balance:'Ayrı tərəflərdə tarazlığı qoruyun|Balance on opposite sides|Встаньте по разным сторонам',
align:'Yükü düzləndir|Align the freight|Выровняй груз',
scan:'Skaneri işə sal|Power the scanner|Включи сканер',
sync:'Yaşıl işıqda birlikdə basın|Press together on green|Нажмите вместе на зелёном',
clear:'Daşları kənara çək|Clear the rockfall|Убери камни',
fan:'Havalandırmanı işə sal|Start ventilation|Включи вентиляцию',
run:'Tuneldən birlikdə çıxın|Escape the tunnel together|Вместе покиньте тоннель',
carry:'Nüvəni yanaşı daşıyın|Carry the core side by side|Несите ядро рядом',
link:'Releni birləşdirin|Couple the relay|Соедините реле',
lock:'Şlaqbaumu qaldır|Raise the barrier|Подними шлагбаум'}
export const levels=[
'meet8 alley19 power22 handle22 push22 gate48 finish59',
'wind12 stabilize21 anchor35 recover53 gate65 finish76',
'power10 code22 gear34 light46 gate63 finish75',
'inspect10 lift20 deck29 relay36 balance61 gate74 finish84',
'align10 scan21 code34 lock47 sync60 finish75',
'gate12 clear25 power38 fan48 rescue54 link62 run84 finish92',
'stabilize12 anchor23 relay32 code52 gear61 link69 sync78 carry102 finish111'
].map(line=>line.split(' ').map(item=>{
 let [,k,n]=item.match(/([a-z]+)(\d+)/),role=['power','stabilize','lift','scan'].includes(k)?0:['handle','anchor','gear','deck','lock','fan','push','clear','align'].includes(k)?1:2
 return {k,z:+n,role,text:tasks[k],time:k==='push'?4.2:k==='clear'?2.4:k==='sync'?.32:1.1}
}))
