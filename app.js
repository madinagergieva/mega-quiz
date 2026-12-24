function check(ok,message){if(!ok)throw Error(message)}
const $=id=>document.getElementById(id), E=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const B=(t,fn,c='')=>'<button class="'+c+'" onclick="'+fn+'">'+t+'</button>', A=(t,fn)=>B(t,fn,'alt'), S=(t,fn)=>B(t,fn,'small')
const go=(t,op,c='')=>B(t,"run('"+op+"')",c), animals=['Хамелеон','Кот','Сова','Енот','Медведь','Лиса','Кролик','Пингвин']
const faces=animals.map((name,i)=>`<span class="doctor doc${i<4?1:2}" role="img" aria-label="${name}" title="${name}" style="background-position:${i%2*100}% ${Math.floor(i/2)%2*100}%"></span>`)
const storagePrefix=location.pathname+':mega:'
let info,d,live=false,id=localStorage[storagePrefix+'player'],pin=localStorage[storagePrefix+'pin'],offset=0,face=0,muted=false,ip=0,noticeTimer,bank,historyList=[],r=0,j=0,drag,seq=0,pending=false

function msg(t){$('notice').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').textContent='',3800)}
window.onunhandledrejection=e=>msg(e.reason.message)
let stopShow=()=>{}
function winners(rows){
 const top=rows.slice(0,3)
 const crown='<svg class="crown" viewBox="0 0 80 50" aria-hidden="true"><path fill="#ffe19b" d="M7 15l18 11L40 4l15 22 18-11-8 25H15Z"/><path stroke="#ffbd50" stroke-width="5" stroke-linecap="round" d="M17 46H63"/><g fill="#fff1bc"><circle cx="7" cy="14" r="4"/><circle cx="73" cy="14" r="4"/><circle cx="40" cy="5" r="4"/></g></svg>'
 return '<div class="stage"><div class="label">✦　Итоги квиза　✦</div><h2>С Новым годом, МЕГА!</h2><div class="winners">'+top.map((a,i)=>
 '<article class="place p'+(i+1)+'" style="--delay:'+((top.length-i-1)*1.15+.2)+'s"><div class="portrait">'+(!i?crown:'')+faces[a.face]+'</div><div class="step"><span class="medal" aria-label="'+(i+1)+' место">'+(i+1)+'</span><div class="winner-name"><strong>'+E(a.name)+'</strong></div><span class="points">'+Number(a.score).toLocaleString('ru-RU')+'</span></div></article>').join('')+'</div></div>'
}
function celebrate(){
 window.scrollTo(0,0)
 const stage=document.querySelector('.winners')
 const names=[...stage.querySelectorAll('.step strong')]
 const align=()=>stage.style.setProperty('--name-h',Math.ceil(Math.max(0,...names.map(el=>el.offsetHeight)))+'px')
 align()
 const observer=window.ResizeObserver?new ResizeObserver(align):null
 names.forEach(el=>observer?.observe(el))
 stopShow=()=>observer?.disconnect()
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 if(!ctx||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 canvas.id='sky';canvas.setAttribute('aria-hidden','true');document.body.prepend(canvas)
 let w,h,frame,last=performance.now(),time=0,next=0,k=0,sparks=[]
 const resize=()=>{
   const r=Math.min(devicePixelRatio,1.5)
   w=innerWidth;h=innerHeight;canvas.width=w*r;canvas.height=h*r;ctx.setTransform(r,0,0,r,0,0)
 }
 resize();window.addEventListener('resize',resize)
 function burst(x,y,color){
   const size=Math.min(w*.29,h*.265,245)
   for(let i=0;i<78;i++){
     const a=i*2.4,v=size*(.35+Math.random()*.95)
     sparks.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1.2+Math.random()*.8,age:0,color:i%4?color:'#fff6ce'})
   }
 }
 function paint(now){
   let dt=Math.min(.05,(now-last)/1000);last=now;time+=dt
   ctx.clearRect(0,0,w,h)
   if(time>=next&&time<12){
     const x=k%2?.84:.16,y=.19+Math.random()*.115
     burst(w*x,h*y,['#ffc44d','#5fffe6','#ffaf79','#ffe095','#9bbcff'][k%5])
     if(k===4)burst(w*.75,h*.26,'#ffd768')
     next+=k<5?.575:1.05;k++
   }
   ctx.globalCompositeOperation='lighter';ctx.lineCap='round'
   sparks=sparks.filter(p=>p.age<p.life)
   for(const p of sparks){
     p.age+=dt;const drag=Math.exp(-1.35*dt)
     p.vx*=drag;p.vy=p.vy*drag+65*dt;p.x+=p.vx*dt;p.y+=p.vy*dt
     ctx.globalAlpha=Math.max(0,1-(p.age/p.life)**2)*(.8+.2*Math.sin(p.age*20+p.vx))
     ctx.lineWidth=w<600?2:3;ctx.strokeStyle=p.color
     ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-p.vx*.13,p.y-p.vy*.13);ctx.stroke()
   }
   if(sparks.length||time<12)frame=requestAnimationFrame(paint);else clearSky()
 }
 const clearSky=()=>{cancelAnimationFrame(frame);window.removeEventListener('resize',resize);canvas.remove()}
 stopShow=()=>{observer?.disconnect();clearSky();stopShow=()=>{}}
 frame=requestAnimationFrame(paint)
}

function page(body,actions=''){
 stopShow()
 $('app').innerHTML=body;$('nav').innerHTML=actions+(info.admin&&document.fullscreenEnabled?S('⛶ Экран','full()'):'')
}
function full(){if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen()}
function snow(){
 const count=Math.max(100,Math.min(260,Math.round(innerWidth*innerHeight/4200)))
 $('snow').innerHTML=Array.from({length:count},(_,i)=>{
   const depth=Math.random(),size=1.5+4.3*depth**2
   const duration=16-10*depth+Math.random()*3
   return `<i style="left:${Math.random()*100}%;width:${size}px;height:${size}px;opacity:${.35+depth*.55};--wind:${Math.random()*110-35}px;animation-duration:${duration}s;animation-delay:-${duration*i/count}s"></i>`
 }).join('')
}
snow()
let db,channel,connected=false,lastPoll=0
const links=new Map()
async function signed(path){
 if(!path)return null
 if(links.get(path)?.until>Date.now())return links.get(path).url
 const {data,error}=await db.storage.from('mega-media').createSignedUrl(path,7200)
 if(error){msg('Медиа не открывается. Проверьте файл в редакторе.');return null}
 links.set(path,{url:data.signedUrl,until:Date.now()+6900000})
 return data.signedUrl
}
async function api(op,x,rev){
 const {data,error}=await db.rpc('mega_api',{req:{op,x,id:info?.admin?undefined:id,pin,k:d?.k,rev}}).abortSignal(AbortSignal.timeout(12000))
 if(error)throw Error(error.message)
 if(data.state?.media)data.state.media=await signed(data.state.media)
 return op==='create'?data.state:data
}
function watch(){
 if(channel||info.admin)return
 channel=db.channel('mega-live').on('postgres_changes',{event:'UPDATE',schema:'public',table:'mega_signal'},()=>{if(live)setTimeout(poll,Math.random()*110)})
 .subscribe(status=>{connected=status==='SUBSCRIBED';if(connected&&live)poll()})
}
function stopWatch(){if(channel)db.removeChannel(channel);channel=null;connected=false}
async function init(){
 info={admin:false,title:document.title}
 if(!window.MEGA?.url||!window.MEGA.key){
 page('<section class="panel stack"><h2>Подключите Supabase</h2><p>Заполните URL и публичный ключ в config.js, затем обновите страницу.</p></section>');return
 }
 try{
 db??=Supabase.createClient(window.MEGA.url,window.MEGA.key,{auth:{detectSessionInUrl:false,storageKey:'mega-'+location.pathname}})
 info=await api('hello')
 $('logo').src=await signed(info.logo)||'logo.webp'
 if(!info.admin&&id&&(!location.hash||location.hash==='#'+pin))return resume()
 if(info.admin&&info.active&&sessionStorage.play==='1')return resume()
 if(!info.admin&&/^#\d{6}$/.test(location.hash))return join()
 home()
 }catch(e){page('<section class="panel stack"><h2>Нет подключения</h2><p>Проверьте интернет, настройки проекта и запуск setup.sql.</p><small>'+E(e.message)+'</small>'+B('Повторить','init()')+'</section>')}
}
function login(){
 page('<form class="stack panel" style="max-width:510px" onsubmit="event.preventDefault();signIn()"><h2>Вход ведущей</h2><input id="email" placeholder="Электронная почта" type="email" autocomplete="username" required><input type="password" id="pass" autocomplete="current-password" placeholder="Пароль" required><button>Войти</button></form>',S('Главная','home()'))
}
async function signIn(){
 const {error}=await db.auth.signInWithPassword({email:$('email').value.trim(),password:$('pass').value})
 if(error)return msg('Не удалось войти. Проверьте почту и пароль.')
 info=await api('hello')
 if(!info.admin){await db.auth.signOut();return msg('У этой учётной записи нет доступа ведущей')}
 $('logo').src=await signed(info.logo)||'logo.webp';home()
}
async function logout(){await db.auth.signOut({scope:'local'});location.hash='';location.reload()}
function home(){
 stopWatch();live=false;seq++;d=null;sessionStorage.play=''
 const title=E(info.title).replace('или С лёгким паром','или с лёгким паром').replace(', или ', ',<em>или ')
 page('<section class="stack hero"><p class="label">✦　 Новогодний квиз　 ✦</p><h1>'+title+(title.includes('<em>')?'</em>':'')+'</h1><div class="row">'+
 (info.admin?(info.active?B('Продолжить игру','resume()'):'')+B('Создать игру','create()'):B('Присоединиться','join()')+A('Создать игру','login()'))+
 '</div></section>',info.admin?S('Редактор','edit()')+S('Выйти','logout()'):'')
}
function join(){
 stopWatch();live=false;id='';localStorage.removeItem(storagePrefix+'player')
 page('<section class="panel stack entry"><h2>Вход в игру</h2><input id="code" aria-label="PIN комнаты" enterkeyhint="next" inputmode="numeric" placeholder="PIN комнаты" maxlength="6" value="'+E(location.hash.slice(1))+'"><input id="who" aria-label="Ваше имя" autocomplete="nickname" maxlength="24" placeholder="Ваше имя"><p>Выберите аватар</p><div class="row" id="faces"></div>'+B('Войти','enter()')+'</section>',S('Главная','home()'))
 choose(0)
 $("code").onkeydown=e=>{if(e.key==="Enter")$("who").focus()}
 $("who").onkeydown=e=>{if(e.key==="Enter")e.target.blur()}
}
function choose(n){
face=n
if($("faces").children.length===faces.length){Array.from($("faces").children).forEach((el,i)=>el.setAttribute("aria-pressed",String(i===n)));return}
$('faces').innerHTML=faces.map((f,i)=>`<button type="button" aria-label="${animals[i]}" aria-pressed="${i===face}" onclick="choose(${i})">${f}</button>`).join('')
}
async function enter(){
 if(pending)return
 pending=true
 try{pin=$('code').value.trim();const a=await api('join',{name:$('who').value,face})
 localStorage[storagePrefix+'player']=id=a.id;localStorage[storagePrefix+'pin']=pin;location.hash=pin;resume()}finally{pending=false}
}
function resume(){d=null;live=true;watch();sessionStorage.play='1';poll()}
async function create(){
 if(info.active&&!confirm('Заменить текущую комнату? Участникам нужно будет войти заново.'))return
 d=await api('create');info.active=true;watch()
 pin=d.pin;sessionStorage.play='1';live=true;seq++;draw()
}
async function poll(){
 if(!live||pending||d?.phase==="end")return
 lastPoll=Date.now()
 const a=seq,t=Date.now()
 try{
 const v=await api('state',null,d?.rev)
 if(a!==seq||!live||(v.state&&d&&v.state.rev<d.rev))return
 offset=v.now-(t+Date.now())/2
 if(v.state){d=v.state;pin=d.pin;draw()}
 }catch(e){if(a!==seq)return
 if(/PIN|заново/.test(e.message)){info.admin?home():join();msg(e.message)}
 else msg('Нет связи. Подключаемся снова…')}
}
async function run(op,x){
 if(pending)return
 if(op==='end'&&!confirm('Завершить игру сейчас?'))return
 pending=true;seq++
 try{
 const started=Date.now(),v=await api(op,x);d=v.state;offset=v.now-(Date.now()+started)/2
 draw()
 }finally{pending=false}
}
setInterval(()=>{
 if(!live||pending||d?.phase==="end")return
 const expired=d?.until&&Date.now()+offset>=d.until&&['ask','count'].includes(d.phase)
 if(Date.now()-lastPoll>(expired?250:info.admin?850:!connected||d?.phase==='lobby'?1700:5500))poll()
},180)
window.addEventListener('online',poll)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)poll()})
function timer(){
 if(!live||!d)return
 const ms=d.phase==='pause'?d.left:Math.max(0,d.until-Date.now()-offset)
 if($('time')){$('time').textContent=Math.ceil(ms/1000);$('time').className=ms<=5000?'hot':''}
 if($('bar')){$('bar').style.width=Math.min(100,ms/(10*d.s))+'%';if(ms<=5000)$('bar').style.background='#ed896b'}
}
setInterval(timer,100)
function qr(){
 let url=location.origin+location.pathname+'#'+pin
 const code=qrcode(0,'M');code.addData(url);code.make()
 return '<img alt="QR-код комнаты" class="qr" src="'+code.createDataURL(8,32)+'"><div>'+E(url)+'</div>'
}
function media(src){
 if(!src)return ''
 const filename=src.split('?')[0];const type=/\.(mp3|wav|m4a)$/i.test(filename)?'audio':/\.(webm|mp4)$/i.test(filename)?'video':'img'
 return '<'+type+' class="media" controls playsinline '+(muted?'muted':'')+' src="'+E(src)+'"></'+type+'>'
}
function sound(){muted=!muted;document.querySelectorAll('video,audio').forEach(el=>el.muted=muted);$('sound').textContent=muted?'Включить звук':'Выключить звук'}
function answers(q,show,me,can){
 return '<div class="grid">'+q.a.map((a,i)=>'<button '+(can?'onclick="run(\'pick\','+i+')"':'disabled')+' class="answer '+(show?(i===q.i?'good':'dim'):'')+(me?.pick===i?' chosen':'')+'"><span>'+'АБВГ'[i]+'</span>'+E(a)+(show&&i===q.i?' ✓':'')+(show&&q.votes?'<strong>'+q.votes[i]+'</strong><i style="width:'+100*q.votes[i]/Math.max(1,q.count)+'%"></i>':'')+'</button>').join('')+'</div>'
}
const phrases=[['Необходимо дообследование','Рекомендуем второе мнение','Консилиум не согласен','Направляем на пересдачу','Требуется повторная консультация'],['Диагноз поставлен верно!','Консилиум одобряет!','Интеллект выше референсных значений!','Блестящая работа, доктор!','Клиническое мышление на высоте!']]
function table(rows){return rows.map((a,i)=>'<div class="rank" style="--shift:'+2.4*(a.delta||0)+'em">'+(i+1)+'　'+faces[a.face]+' '+E(a.name)+' <small>'+(a.delta?(a.delta>0?'↑':'↓')+Math.abs(a.delta):'')+'</small><b>'+a.score+'</b></div>').join('')}
function draw(){
 const h=d.phase,m=d.me,host=!m,n=d.count,score=m?'<p>'+E(m.name)+' · '+m.score+' баллов · место '+m.pos+'</p>':''
 const tag='<div class="label">Раунд '+d.round+' · '+E(d.name)+'</div>'
 let html='',nav=host?S('Главная','home()')+(h!=='end'?go('Завершить','end','small'):''):''
 const count=d.answered+' из '+n
 if(h==='lobby'){
 html=
 '<div class="pair">'+(host?'<div class="panel stack">'+qr()+'<p>PIN комнаты</p><div class="pin">'+pin+'</div></div>':'')+'<div class="panel stack"><h2>Ждём коллег…</h2><p>В игре · '+n+'</p><div class="row names">'+d.rows.map((a,i)=>'<span>'+faces[a.face]+' '+E(a.name)+(host?S('×',"run(\'kick\',"+i+")"):'')+'</span>').join('')+'</div>'+(host?go('Начать игру','start'):'Вы в игре, '+E(m.name)+'!')+'</div></div>'
 }else if(h==='count')html='<h1 id="time" class="count"></h1>'
 else if(h==='intro')html='<div class="label">✦　Раунд '+d.round+'　✦</div><h2>'+E(d.name)+'</h2><p>'+E(d.desc)+'</p>'+(host?go('Начать раунд','open'):score)
 else if(h==='bet'){
 html=tag+'<h2>Ваша ставка?</h2><p>Без выбора ставка составит 100 баллов. Если баллов меньше, играете за бонус без риска.</p>'+score+(host?count+go('Открыть вопрос','begin'):m.bet!==null?'Принято · '+m.bet:'<div class="row">'+(m.score<100?[0]:[100,300,500].filter(v=>v<=m.score)).map(v=>B(v||'Без риска',"run('stake',"+v+")")).join('')+'</div>')
 }else if(h==='board'){
 html='<h2>Первая пятёрка</h2>'+table(d.rows.slice(0,5))+score+(host?'<div class="row">'+go('Назад','back','alt')+go(d.k+1===d.total?'К награждению':d.boundary?'Следующий раунд':'Следующий вопрос','next')+'</div>':'')
 }else if(h==='end'){
 info.active=false
 html=winners(d.rows)+score+(host?'<div class="row">'+B('Скачать CSV','csv(d)')+A('Новая игра','home()')+'</div>':S('Выйти','join()'))+'<div class="grid">'+(d.awards||[]).map(([t,w],i)=>'<section class="panel" style="animation-delay:'+(3+i*.4)+'s"><b>✦ '+t+'</b><h3>'+E(w)+'</h3></section>').join('')+'</div><h3>Все результаты</h3>'+table(d.rows)
 }else{
 const result=h==='result',playing=h==='ask'
 if(playing&&host&&$('playing')?.dataset.k===String(d.k)){$('answered').textContent=count;return}
 html='<div class="row">'+tag+'<span>Вопрос '+(d.k+1)+' / '+d.total+'</span>'+(playing||h==='pause'?'<b id="time"></b>':'')+(host?'<span id="answered">'+count+'</span>':'')+'</div>'+
 (playing?'<div class="track" id="playing" data-k="'+d.k+'"><div id="bar"></div></div>':'')+
 (h==='pause'?'<h2>Пауза</h2>':'<h2>'+E(d.t)+'</h2>'+media(d.media)+answers(d,result,m,playing&&m?.pick===null))+
 (result?'<p>'+E(d.f)+'</p>':'')
 if(host){
 if(d.media)nav='<button id="sound" onclick="sound()">'+(muted?'Включить звук':'Выключить звук')+'</button>'+nav
 html+='<div class="row">'+(result?(!d.boundary?go('Топ-5','board','alt'):'')+go(d.boundary?'Итоги раунда':'Следующий вопрос','next'):h==='closed'?go('Показать ответ','show'):go(playing?'Пауза':'Продолжить',playing?'pause':'resume','alt')+go('Закрыть ответы','stop'))+'</div>'
 }else html+=(result?'<h3>'+(m.pick===null?'Нет ответа':phrases[+(m.pick===d.i)][Math.floor(Math.random()*5)])+' · '+(m.gain>0?'+':'')+m.gain+'</h3>':m.pick!==null?'Ответ принят':h==='closed'?'Время вышло':'')+score
 }
 page('<section class="panel stack game'+(h==='end'?' final':'')+'">'+html+'</section>',nav);timer()
 if(h==='end')celebrate()
}
init()
function download(name,data,type){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function csv(v){
 download('MEGA-'+v.pin+'.csv','\ufeffМесто;Имя;Баллы;Верно\r\n'+v.rows.map((a,i)=>[i+1,'"'+a.name.replace(/^([=+@\-])/,"'$1").replaceAll('"','""')+'"',a.score,a.hits].join(';')).join('\r\n'),'text/csv')
}
const blank=()=>({t:'Новый вопрос',a:['','','',''],i:0,s:20,max:1000,f:'',hide:true})
async function edit(){
 let a=await api('edit');bank=a.bank;historyList=a.history
 r=j=0;editor()
}
function move(list,a,b){if(b>=0&&b<list.length){list.splice(b,0,list.splice(a,1)[0]);return b}return a}
function reorder(x){j=move(bank.rounds[r].qs,drag,x);editor()}
function mod(action){
 let rs=bank.rounds,qs=rs[r].qs
 switch(action){
 case 'addR':rs.push({name:'Новый раунд',kind:'normal',desc:'',qs:[blank()]});r=rs.length-1;j=0;break
 case 'delR':if(rs.length>1&&confirm('Удалить раунд?')){rs.splice(r,1);r=j=0}break
 case 'up':r=move(rs,r,r-1);break
 case 'down':r=move(rs,r,r+1);break
 case 'add':qs.push(blank());j=qs.length-1;break
 case 'copy':qs.splice(j,0,structuredClone(qs[j]));j++;break
 case 'del':if(confirm('Удалить вопрос?')){qs.splice(j,1);if(!qs.length)qs.push(blank());j=0}break
 }
 editor()
}
async function upload(el,isLogo){
 if(!el.files.length)return
 const f=el.files[0],ext=f.name.split('.').pop().toLowerCase().replace('jpeg','jpg')
 check(f.size<32000000,'Максимум 31 МБ')
 check((isLogo?['jpg','png','webp']:['jpg','png','webp','mp3','m4a','wav','mp4','webm']).includes(ext),'Неподдерживаемый тип файла')
 const q=bank.rounds[r].qs[j],path=crypto.randomUUID()+'.'+ext
 msg('Загрузка…')
 const {error}=await db.storage.from('mega-media').upload(path,f)
 if(error)throw Error(error.message)
 if(isLogo)bank.logo=path;else q.media=path
 editor();msg('Загружено. Сохраните изменения.')
}
async function preview(){
 let q=bank.rounds[r].qs[j]
 page('<section class="stack panel"><h2>'+E(q.t)+'</h2>'+media(await signed(q.media))+answers(q,true,null,false)+'<p>'+E(q.f)+'</p>'+B('К редактору','editor()')+'</section>')
}
async function saveBank(){
 const active=bank.rounds.flatMap(a=>a.hide?[]:a.qs.filter(q=>!q.hide))
 check(active.length,'Включите хотя бы один вопрос')
 for(const q of active)check(q.t.trim()&&q.a.every(x=>x.trim())&&Number.isInteger(q.s)&&q.s>=5&&q.s<=180&&Number.isInteger(q.max)&&q.max>=100&&q.max<=10000,'Проверьте четыре ответа, время (5–180 с) и баллы (100–10000) — '+q.t)
 await api('save',bank)
 info.title=bank.title;$('logo').src=await signed(bank.logo)||'logo.webp'
 msg('Сохранено для следующей игры')
}
function editor(){
 const rs=bank.rounds,R=rs[r],q=R.qs[j],out=rs.flatMap(x=>x.hide?[]:x.qs.filter(a=>!a.hide))
 window.RR=R;window.QQ=q
 const m=(t,a)=>S(t,"mod('"+a+"')")
 page(`<section class="panel editor"><div class="stack">
 <b>В игре · ${out.length} вопросов</b>
 <input value="${E(bank.title)}" oninput="bank.title=this.value">
 ${`<label>Логотип <input type=file accept=".png,.jpg,.webp" onchange="upload(this,true)"></label>`}
 ${rs.map((a,i)=>S((i+1)+'. '+E(a.name)+(a.hide?' · скрыт':''),'r='+i+';j=0;editor()')).join('')}
 <div class="row">${m('+ Раунд','addR')+m('↑','up')+m('↓','down')+m('Удалить','delR')}</div>
 <b>История · CSV</b>${historyList.map((a,i)=>S(E(a.date)+' · '+a.count,'csv(historyList['+i+'])')).join('')||'Пока пусто'}
 </div><div class="stack">
 <input value="${E(R.name)}" oninput="RR.name=this.value">
 <input placeholder="Правила" value="${E(R.desc)}" oninput="RR.desc=this.value">
 <div class="row"><label><input type=checkbox ${R.hide?'checked':''} onchange="RR.hide=this.checked;editor()">Скрыть раунд</label>
 <label><input type=checkbox ${R.kind==='bet'?'checked':''} onchange="RR.kind=this.checked?'bet':'normal'">Ва-банк</label></div>
 <div>Порядок вопросов · перетащите номер</div>
 <div class="row">${R.qs.map((a,i)=>'<button draggable="true" ondragstart="drag='+i+'" ondragover="event.preventDefault()" ondrop="reorder('+i+')" onclick="j='+i+';editor()" class="'+(i===j?'': 'alt')+'">'+(i+1)+(a.hide?' ◌':'')+'</button>').join('')+m('+ Вопрос','add')+m('Копия','copy')+m('Удалить','del')}</div>
 <textarea oninput="QQ.t=this.value">${E(q.t)}</textarea>
 <b>Отметьте верный ответ</b>
 ${q.a.map((a,i)=>`<label><input type="radio" name="correct" ${i===q.i?'checked':''} onchange="QQ.i=${i}"><input value="${E(a)}" oninput="QQ.a[${i}]=this.value"></label>`).join('')}
 <input placeholder="Факт после ответа" value="${E(q.f)}" oninput="QQ.f=this.value">
 <div class="grid"><label>Секунд<input type=number min=5 max=180 value="${q.s}" oninput="QQ.s=+this.value"></label><label>Макс. баллов<input type=number min=100 value="${q.max}" oninput="QQ.max=+this.value"></label></div>
 <label><input type=checkbox ${q.hide?'checked':''} onchange="QQ.hide=this.checked;editor()">Скрыть вопрос</label>
 ${`<label>Медиа<input type=file accept=".mp3,.m4a,.mp4,.webm,.png,.jpg,.jpeg,.webp,.wav" onchange="upload(this,false)"></label>${q.media?S('Убрать файл','QQ.media=null;editor()'):''}`}
 <div class="row">${A('Предпросмотр','preview()')+B('Сохранить','saveBank()')}</div></div></section>`,S('Главная','home()')+S('Скачать JSON',"download('questions.json',JSON.stringify(bank,null,2),'application/json')"))
}
