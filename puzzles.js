// Two-person signal board. Each command is reversible, so seeded scrambles always have a solution.
const kinds={recover:'wind',light:'grid',balance:'weight',scan:'seal',link:'grid'}
const notes={
wind:'İki oxu da yuxarı yönəldin|Point both vanes up|Направьте обе стрелки вверх',
grid:'Bütün lampaları yandırın|Light every lamp|Зажгите все лампы',
weight:'Hər iki yükü mərkəzə gətirin|Centre both loads|Уравновесьте оба груза',
seal:'Hər iki nişanı nümunəyə uyğunlaşdırın|Match both seals to the sample|Совместите оба знака с образцом'}
export function board(a,l,d){
 let type=kinds[a.k];if(!type)return
 let n=type==='grid'?4+d+(l===6?1:0):type==='weight'?5:4+d,goal=type==='grid'?(1<<n)-1:0
 let b={type,n,goal,value:goal,cursor:[0,n-1],turns:0,used:0,lock:0}
 for(let j=0;j<3+d+l%3;j++)b.value=operate(b,b.value,j%2,(j*3+l)%n)
 if(b.value===goal)b.value=operate(b,goal,0,0)
 return b
}
export function operate(b,v,i,c){
 let {type,n}=b
 if(type==='grid')return v^(1<<c)^(1<<((c+(i?n-1:1))%n))^(1<<((c+(i?n-2:2))%n))
 let x=v%n,y=Math.floor(v/n)
 if(type==='weight'){x+=i?-1:2;y+=i?2:-1}
 if(type==='wind'){x+=i?-1:1;y+=i?1:1}
 if(type==='seal'){x+=i?0:1;y+=i?1:2}
 return (x+n)%n+((y+n)%n)*n
}
export function command(b,i,dir){
 if(b.type==='grid'&&dir){b.cursor[i]=(b.cursor[i]+dir+b.n)%b.n;return}
 b.value=operate(b,b.value,i,b.cursor[i]);b.turns++;b.used|=1<<i
}
export function panel(b,T,key){
 let {n,value:v,type}=b,out='',symbols=['◇','○','△','□','☆','+']
 for(let i=0;i<2;i++){
 let k=i?Math.floor(v/n):v%n
 let draw=type==='seal'?symbols[k]+' → ◇':type==='weight'?Array.from({length:n},(_,j)=>j===(k+2)%n?'●':j===2?'○':'─').join(''):'<span style="display:inline-block;transform:rotate('+k*360/n+'deg)">↑</span>'
 if(type!=='grid')out+='<span style="color:var(--'+(i?'amber':'blue')+')">'+draw+'</span>　'
 }
 if(type==='grid')out=Array.from({length:n},(_,j)=>'<span style="border-top:3px solid '+(b.cursor[0]===j?'cyan':'transparent')+';border-bottom:3px solid '+(b.cursor[1]===j?'orange':'transparent')+'">'+(v>>j&1?'●':'○')+'</span>').join(' ')
 let hint=type==='grid'?'± 0, 1, 2':type==='weight'?'+2 / −1　−1 / +2':type==='wind'?'+1 / +1　−1 / +1':'+1 / +2　0 / +1'
 return '<div class="shared" style="top:29%;min-width:29%;padding:1em;font-size:1.25vw">'+T(notes[type])+'<div style="font-size:1.9em;margin:.45em">'+out+'</div>'+hint+'<br>'+[0,1].map(i=>'<span style="color:var(--'+(i?'amber':'blue')+')">'+(b.used&(1<<i)?'✓ ':'')+(type==='grid'?key(i,2)+' '+key(i,3)+' ':'')+key(i,5)+'</span>').join('　')+'<br>'+T('Hər ikiniz iştirak edin|Both must take a turn|Каждый делает ход')+'</div>'
}
