const paths={pen:"M4 16L17 3 21 7 8 20 3 21ZM14 6l4 4",rook:"M4 21h16M6 18h12l-1-8 3-3V3h-4v3h-3V3h-2v3H8V3H4v4l3 3-1 8ZM7 10h10",
book:'M12 6Q7 2 2 5v15q5-3 10 1 5-4 10-1V5q-5-3-10 1v15',
repeat:'M20 11a8 8 0 1 0-2 7M20 4v7h-7',
dict:'M6 3h14v18H6a3 3 0 0 1 0-6h14M3 18V6a3 3 0 0 1 3-3M8 7h7',
right:'M9 5l7 7-7 7',arrow:'M3 12h17m-7-7 7 7-7 7',play:'M7 4L20 12 7 20Z',
audio:'M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8m3-11q7 7 0 14',
chat:'M15 14H8l-5 3V6a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3ZM9 17q0 2 3 2h5l4 3V10M7 8h.1m3.3 0h.1m3.3 0h.1',
smile:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 10v.4m8-.4v.4M8 15q4 5 8 0',
cup:'M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 10h2a3 3 0 0 1 0 6h-2M6 3v2m4-2v2m4-2v2',
pin:'M20 10Q20 16 12 22 4 16 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
check:'M4 13l5 5L20 6',close:'M5 5l14 14M5 19L19 5',star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
target:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5M12 12l9-9m-4 0v4h4',
bolt:'M14 2L4 14h7l-1 8 10-12h-7Z'}
function icon(k,n=21,fill=false){return '<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" fill="'+(fill?'currentColor':'none')+'" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}

const all=[],topics=raw.trim().split(/\n\s*\n/).map((part,i)=>{
let [title,...lines]=part.split('\n'),[name,sub,tip]=title.split('|')
return {name,sub,tip,items:lines.map(v=>{let [sk,ru]=v.split('|'),q={sk,ru,id:all.length,i};all.push(q);return q})}})
const main=document.querySelector('main'),key='slovko_v1',day=()=>{let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
let s={done:[],stars:[],cards:{},days:{},goal:10,resume:null},page=0,mod=0,run,player,timer,filter=0
function toast(t){clearTimeout(timer);document.querySelector('#toast').textContent=t;timer=setTimeout(()=>document.querySelector('#toast').textContent='',3500)}
try{Object.assign(s,JSON.parse(localStorage.getItem(key)))}catch{toast('Хранилище недоступно. Прогресс сохранится только до закрытия страницы.')}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{toast('Браузер не смог сохранить прогресс на диске.')}}
function play(id){player?.pause();player=new Audio('data:audio/mpeg;base64,'+(reverse?ruAudio:clips)[id]);player.play().catch(e=>{if(e.name!='AbortError')toast('Не удалось воспроизвести звук')})}
const sound=q=>`<button class="circle" aria-label="Послушать" onclick="play(${q.id})">${icon('audio',19)}</button>`
const due=()=>all.filter(q=>s.cards[q.id]?.due<=day()).sort((a,b)=>s.cards[a.id].level-s.cards[b.id].level)
function head(){
let d=day(),streak=0;if(!s.days[d])d--;while(s.days[d--])streak++
document.querySelector('header').innerHTML=`<div class="wrap"><button class="brand" onclick="go(0)"><svg width="41" height="41" viewBox="0 0 42 42"><path fill="#2763ea" d="M2 19Q2 1 21 1T40 19Q40 37 21 37H16L6 42 7 32Q2 27 2 19"/><path d="M11 20l7 6 13-14" fill="none" stroke="white" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>Slovko</button>
<nav>${['Курс','Повтор','Словарь','Грамматика','Шахматы'].map((l,i)=>`<button class="${page===i?'on':''}" onclick="go(${i})">${icon(['book','repeat','dict','pen','rook'][i])}${l}</button>`).join('')}</nav>
<div class="stats"><div class="fire" title="Дней подряд с занятиями"><svg width="24" height="29" viewBox="0 0 24 28"><path fill="#ff862a" d="M11 0Q21 6 19 13L22 10C29 32 -3 34 1 15Q2 11 7 7L7 13Q13 7 11 0"/><path fill="#ffce47" d="M13 13C14 17 20 20 15 26Q8 29 7 22Q7 19 13 13"/></svg>${streak}</div><button class="profile" aria-label="Профиль и тема" onclick="go(5)">${faces[s.user.face]}</button></div></div>`}
function go(i){silence();clearTimeout(think);document.body.classList.remove("setup");if(i==5)return welcome();page=i;player?.pause();head();window.scrollTo(0,0);[home,review,dict,grammar,chessHome][i]()}
const nextTopic=()=>s.resume?.i??topics.findIndex((t,i)=>!s.done.includes(i))
mod=Math.floor(Math.max(nextTopic(),0)/5)
const btn=(label,action)=>`<button class="btn" onclick="${action}">${label}</button>`
function home(){
let n=nextTopic();if(n>=0&&Math.floor(n/5)!=mod)n=topics.findIndex((t,i)=>Math.floor(i/5)==mod&&!s.done.includes(i));if(n<0&&s.done.length<45)n=mod*5;let t=topics[n],q=all[day()%all.length],count=s.days[day()]||0
main.innerHTML=`<section class="hero">${art}<div class="label">${n<0?'Курс пройден':level(n)+' · Урок '+(n+1)+' из 45'}</div><h1>${t?.name||'Все уроки пройдены!'}</h1><p>${t?.sub||'Закрепляй фразы в своём темпе'}</p>${btn(n<0?'Повторить фразы':s.resume?.i===n?'Продолжить урок':'Начать урок',n<0?'go(1)':'lesson('+n+')')}</section>
${toolsBar(Math.max(n,0))}<div class="columns" style="margin-top:20px"><section><div class="between section"><h2>Программа курса</h2><select aria-label="Модуль" onchange="mod=+this.value;home()">${modules.map((l,i)=>`<option value="${i}" ${mod==i?'selected':''}>${level(i*5)} · ${l}</option>`).join('')}</select></div>
${topics.map((o,i)=>Math.floor(i/5)!=mod?'':`<button class="lesson ${n==i?'active':''}" onclick="lesson(${i})"><span class="tile" style="background:${['#dceaff','#e9e2ff','#ffecd6','#d7f6ec','#ffdfeb'][i%5]};color:${['#2966ee','#8856dc','#e97d1b','#0aa47b','#de5285'][i%5]}">${icon(['chat','smile','cup','pin','book'][i%5],28)}</span><span><small>Урок ${i+1} · 6 фраз</small><b>${o.name}</b></span><span class="end ${n==i?'circle':''}" ${s.done.includes(i)?'style="color:#13a779"':''}>${n==i?icon('play',17,true):s.done.includes(i)?icon('check'):''}</span></button>`).join('')}
</section><aside><div class="card"><div class="between"><h3>Цель на день</h3><button class="link" onclick="goal()">Изменить</button></div><div class="row goal"><div class="ring" style="--p:${Math.min(count/s.goal*100,100)}%"><div style="color:#ffac18">${icon('bolt',33,true)}</div></div><div><b>${count} / ${s.goal}</b><div class="muted">${count>=s.goal?'Цель достигнута!':'верных ответов'}</div></div></div></div>
<div class="card phrase"><div class="between"><div class="label">Фраза дня</div>${sound(q)}</div><h2>${q.sk}</h2><p>${q.ru}</p></div>
</aside></div>`}
function goal(){document.querySelector('.goal').innerHTML=[5,10,15,20].map(v=>`<button class="circle ${s.goal==v?'selected':''}" onclick="s.goal=${v};save();home()">${v}</button>`).join('')}
function review(){let learned=all.filter(q=>s.cards[q.id]),errors=learned.filter(q=>!s.cards[q.id].level)
main.innerHTML=`<section class="study stack"><h1>Повторение</h1><div class="card stack"><h2>Сегодня к повторению · ${due().length}</h2><p class="muted">После верного ответа фраза вернётся через 1, 3, 7, 14 или 30 дней. Если ошибёшься, она останется в списке на сегодня.</p>${due().length?btn('Начать повторение','practice(0)'):learned.length?'Все фразы на сегодня повторены.':btn('Перейти к урокам','go(0)')}</div>${[['Работа над ошибками',errors],['Все изученные фразы',learned],['Избранное',s.stars]].map(([l,a],i)=>`<div class="card between"><b>${l} · ${a.length}</b>${a.length?`<button class="soft" onclick="practice(${i+1})">Начать</button>`:''}</div>`).join('')}<p class="muted">В одной тренировке до 10 фраз. Чтобы собрать свою подборку, отметь фразы звёздочкой в словаре.</p></section>`}
function phraseBook(){main.innerHTML=`<div class="study"><button class="link" onclick="dict()">Слова</button><h1>Фразы</h1><input class="field space" id="search" placeholder="Поиск на словацком или русском" oninput="list()"><div class="row wrapline">${['Все','Изученные','Избранное'].map((l,i)=>`<button class="${filter==i?'btn':'soft'}" onclick="filter=${i};phraseBook()">${l}</button>`).join('')}</div><div class="card words"></div></div>`;list()}
const norm=v=>v.trim().toLowerCase().replace(/[.,!?…„“"«»]/g,'').replace(/\s+/g,' '),plain=v=>norm(v).normalize('NFD').replace(/\p{M}/gu,'')
function list(){let text=plain(document.querySelector('#search').value)
document.querySelector('.words').innerHTML=all.filter(q=>(filter==0||(filter==1?s.cards[q.id]:s.stars.includes(q.id)))&&plain(q.sk+' '+q.ru).includes(text)).map(q=>`<div class="row">${sound(q)}<div><b>${q.sk}</b><small>${q.ru}</small></div><button aria-label="В избранное" style="color:${s.stars.includes(q.id)?'#f7ad21':'#8897ad'}" onclick="star(${q.id})">${icon('star',23,s.stars.includes(q.id))}</button></div>`).join('')||'Здесь пока нет фраз.'}
function star(i){s.stars=s.stars.includes(i)?s.stars.filter(v=>v!=i):[...s.stars,i];save();list()}
function lesson(i){silence();
if(s.resume?.i===i){run=s.resume;quiz();return}
let t=topics[i];window.scrollTo(0,0)
main.innerHTML=`<section class="study"><div class="between"><span class="label">Урок ${i+1} · Знакомство с фразами</span><button aria-label="Закрыть" onclick="go(0)">${icon('close')}</button></div><h2>${t.name}</h2><p class="muted">Послушай каждую реплику и повтори её вслух.</p>${toolsBar(i)}<details class="guide"><summary>Как читать по-словацки</summary><p>Обычно ударение падает на первый слог. Черта над гласной обозначает долготу звука, даже если слог безударный. Например, в <b>káva</b> тяни первое «а» чуть дольше.</p><p><b>č</b> ≈ ч, <b>š</b> ≈ ш, <b>ž</b> ≈ ж, <b>c</b> ≈ ц, <b>j</b> ≈ й, <b>ch</b> ≈ х. Буква <b>h</b> звучит с голосом и лёгким выдохом. В <b>ahoj</b> не пропускай её.</p><p><b>ď, ť, ň, ľ</b> — мягкие согласные. Буква <b>ô</b> звучит примерно как «уо» в один слог. Послушай <button class="link" onclick="play(27)">Môžete to zopakovať? ▶</button></p></details><div class="card space"><div class="stack">${t.items.map(q=>`<div class="bubble">${sound(q)}<div><b>${q.sk}</b><small>${q.ru}</small></div></div>`).join('')}</div><div class="note"><b>Обрати внимание</b><br>${t.tip}</div><div class="between wrapline"><button class="link" onclick="practiceLesson(${i},true)">Только письмо</button>${btn('К заданиям','practiceLesson('+i+',false)')}</div></div></section>`}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function practiceLesson(i,write){
let a=topics[i].items.map(q=>q.id)
start(i,write?shuffle(a).map(id=>[id,3]):[...shuffle(a).map((id,j)=>[id,j%2]),...shuffle(a).map((id,j)=>[id,j<3&&all[id].sk.includes(' ')?2:3])])}
function practice(mode){let a=[due(),all.filter(q=>s.cards[q.id]?.level===0),all.filter(q=>s.cards[q.id]),all.filter(q=>s.stars.includes(q.id))][mode]
start(-1,shuffle(mode?a:a.slice(0,10)).slice(0,10).map((q,i)=>[q.id,i%3===0?1:3]))}
function start(i,tasks){run={i,tasks,pos:0,correct:0,total:tasks.length,miss:[],unresolved:[]};quiz()}
let chosen=[],words=[],locked=false
function quiz(){
player?.pause();window.scrollTo(0,0)
if(run.pos>=run.tasks.length){finish();return}
if(run.i>=0){s.resume=run;save()}
let [id,kind]=run.tasks[run.pos],q=all[id],opts=shuffle([q,...shuffle(topics[q.i].items.filter(v=>v!=q)).slice(0,3)])
locked=false;chosen=[];words=shuffle(norm(q.sk).split(' '))
if(words.join(' ')==norm(q.sk))words.reverse()
main.innerHTML=`<section class="study"><div class="row"><button aria-label="Выйти" onclick="go(${run.i<0?1:0})">${icon('close')}</button><div class="bar"><div style="width:${100*run.pos/run.tasks.length}%"></div></div>${run.pos+1} / ${run.tasks.length}</div><div class="card space"><span class="label">${run.pos>=run.total?'Ещё одна попытка':run.i<0?'Повторение':'Урок '+(run.i+1)}</span><h2>${['Выбери перевод','Что ты слышишь?','Собери фразу','Напиши перевод'][kind]}</h2><div class="row space">${kind<2?sound(q):''}<h3>${kind==1?'Прослушать ещё раз':kind==0?q.sk:q.ru}</h3></div><div id="task">${kind<2?`<div class="stack">${opts.map(v=>`<button class="option" onclick="answer('${v.id}')">${v.ru}</button>`).join('')}</div>`:kind==2?'<div class="keys answer"></div><div class="keys bank"></div>':`<input id="entry" class="field" placeholder="${reverse?'Ответ на русском':'Ответ на словацком'}" autocomplete="off" spellcheck="false"><div class="keys">${reverse||!s.user.strict?'':[...'áäčďéíĺľňóôŕšťúýž'].map(c=>`<button onclick="letter('${c}')">${c}</button>`).join('')}</div><small>${s.user.strict?"Вспомни фразу из урока.":"Можно без диакритики и пунктуации."}</small>`}
<div id="hint"></div><div class="between space"><button class="link" onclick="answer(null)">Не помню</button>${kind>=2?btn('Проверить','submitAnswer()'):''}</div></div><div id="feedback" aria-live="polite"></div></div></section>`
if(kind===1)play(id)
if(kind===2)bank()
if(kind===3){let el=document.querySelector('#entry');el.focus();el.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();submitAnswer()}}}}
function letter(c){let el=document.querySelector('#entry');el.setRangeText(c,el.selectionStart,el.selectionEnd,'end');el.focus()}
function bank(){document.querySelector('.answer').innerHTML=chosen.map((k,j)=>`<button onclick="chosen.splice(${j},1);bank()">${words[k]}</button>`).join('')
document.querySelector('.bank').innerHTML=words.map((w,k)=>`<button ${chosen.includes(k)?'disabled':''} onclick="chosen.push(${k});bank()">${w}</button>`).join('')}
function submitAnswer(){answer(document.querySelector('#entry')?.value??chosen.map(k=>words[k]).join(' '))}
function answer(v){
if(locked)return
let [id,kind]=run.tasks[run.pos],q=all[id],ok=v!==null&&(kind<2?v==id:same(v,q.sk))
if(v!==null&&kind>=2&&!norm(v)){toast('Введи ответ или выбери «Не помню»');return}
let hint=document.querySelector('#hint')
if(!ok&&kind==3&&v!==null&&plain(v)==plain(q.sk)&&!hint.textContent){hint.innerHTML=`<div class="note">Проверь диакритику и попробуй ещё раз. Правильное написание — <b>${q.sk}</b></div>`;document.querySelector('#entry').focus();return}
locked=true
let card=s.cards[id]||{level:0},first=run.pos<run.total
if(ok){run.unresolved=run.unresolved.filter(x=>x!=id);s.days[day()]=(s.days[day()]||0)+1;if(first)run.correct++
if(!run.miss.includes(id)&&(card.due==null||card.due<=day())){card.level=Math.min(5,card.level+1);card.due=day()+[0,1,3,7,14,30][card.level]}
}else{if(!run.unresolved.includes(id))run.unresolved.push(id);card.level=0;card.due=day();if(!run.miss.includes(id)){run.miss.push(id);run.tasks.push([id,kind])}}
s.cards[id]=card;run.pos++
if(run.i>=0)s.resume=run;save();head()
document.querySelector('#task').hidden=true
let f=document.querySelector('#feedback')
f.innerHTML=`<div class="feedback ${ok?'good':'bad'}"><b>${ok?'Верно!':first?'Повторим в конце занятия':'Оставим на повторение'}</b><div class="row space">${sound(q)}<div>${q.sk}<br>${q.ru}</div></div>${!ok&&kind<2&&v!==null?`Твой вариант «${all[v].ru}» — ${all[v].sk}`:''}</div><div style="margin-top:20px">${btn(run.pos==run.tasks.length?'К результатам':'Дальше','quiz()')}</div>`
f.querySelector('.btn').focus();if(kind>=2)play(id)}
function retry(){start(run.i,run.unresolved.map(id=>[id,3]))}
function finish(){
let i=run.i,done=!run.unresolved.length
if(i>=0){if(done&&!s.done.includes(i))s.done.push(i);s.resume=null;mod=Math.floor(Math.max(nextTopic(),0)/5)}
save();head()
main.innerHTML=`<section class="study card center"><span class="tile" style="color:#099866;background:#d9f9ee">${icon('check',34)}</span><h2>${i<0?'Тренировка завершена':done?'Урок завершён':'Закрепи оставшиеся фразы'}</h2><p>С первой попытки верно ${run.correct} из ${run.total}</p><div class="space stack">${run.miss.length?'Остались на повторение'+run.miss.map(id=>`<div class="row">${sound(all[id])}${all[id].sk} — ${all[id].ru}</div>`).join(''):'Все ответы верные!'}</div><div class="between wrapline"><button class="link" onclick="go(0)">К программе</button>${i>=0&&!done?btn('Доработать урок','retry()'):run.miss.length?btn('Разобрать ошибки','go(1)'):i>=0&&nextTopic()>=0?btn('Следующий урок','lesson('+nextTopic()+')'):btn('Повторение','go(1)')}</div></section>`}
const $=q=>document.querySelector(q),esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const levels=['A1','A2','B1','B2'],modules=['Основы','Каждый день','Общение','В городе','Ситуации','Диалоги','Впечатления','Дискуссии','Аргументы'],level=i=>levels[i<15?0:i<25?1:i<35?2:3]
const faces=['🦊','🐼','🦉','🐸','🐱','🐧','🐨','🐯']
let draft,reverse=false
function theme(t){document.documentElement.classList.toggle('dark',t=='dark'||t=='auto'&&matchMedia('(prefers-color-scheme: dark)').matches)}
function welcome(step=0,keep=false){
if(!keep)draft={name:'',face:0,native:'ru',target:'sk',theme:'auto',...s.user}
if(!keep)window.scrollTo(0,0);theme(draft.theme)
document.body.classList.add('setup')
let p=s.user
$('header').innerHTML=`<div class="wrap"><div class="brand row"><img width="42" src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI1MTIiIGhlaWdodD0iNTEyIiB2aWV3Qm94PSIwIDAgNTIgNTIiPjxyZWN0IHdpZHRoPSI1MiIgaGVpZ2h0PSI1MiIgcng9IjEyIiBmaWxsPSIjMjc2M2VhIi8+PHBhdGggZmlsbD0id2hpdGUiIHRyYW5zZm9ybT0idHJhbnNsYXRlKDUgNCkiIGQ9Ik0yIDE5UTIgMSAyMSAxVDQwIDE5UTQwIDM3IDIxIDM3SDE2TDYgNDIgNyAzMlEyIDI3IDIgMTkiLz48cGF0aCBkPSJNMTYgMjRsNyA2IDEzLTE0IiBmaWxsPSJub25lIiBzdHJva2U9IiMyNzYzZWEiIHN0cm9rZS13aWR0aD0iNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+">Slovko</div>${p?'<button onclick="theme(s.user.theme);go(0)">Закрыть</button>':'<button class="circle" aria-label="Сменить тему" onclick="toggleTheme()">◐</button>'}</div>`
const option=(k,v,l)=>`<button class="option ${draft[k]===v?'picked':''}" onclick="pick('${k}','${v}',${step})">${l}${draft[k]==v?'<span class="end link">'+icon('check')+'</span>':''}</button>`
main.innerHTML=`<div class="welcome card"><section class="postcard"><div class="label">${p?'Твой профиль':'Словацкий · A1 – B2'}</div><h1>${p?'Ahoj, '+esc(p.name)+'!':'Vitaj v Slovku!'}</h1><p>${p?'Настрой обучение под себя.':'От первого приветствия до разговора о том, что тебе интересно.'}</p>${art}</section><section class="form stack">${p?'':`<div class="bar"><div style="width:${step==5?25:(step+1)*25}%"></div></div>`}
${step==0||p?`<h2>На каком языке ты говоришь?</h2>${option('native','ru','Русский')}${option('native','sk','Словацкий')}`:''}
${step==1||p?`<h2>Какой язык изучаем?</h2>${option('target','sk','Словацкий')}${option('target','ru','Русский')}<small>При смене направления языки поменяются местами. Интерфейс и объяснения остаются на русском.</small>`:''}
${step==2||p?`<h2>Как тебя называть?</h2><input class="field" id="name" maxlength="24" placeholder="Имя или ник" value="${esc(draft.name)}" oninput="draft.name=this.value"><b>Выбери аватар</b><div class="faces">${faces.map((f,i)=>`<button class="face ${draft.face==i?'picked':''}" onclick="draft.face=${i};document.querySelectorAll('.face').forEach(el=>el.classList.toggle('picked',el===this))">${f}</button>`).join('')}</div>`:''}
${step==3||p?`<h2>Оформление</h2>${option('theme','auto','Как на устройстве')}${option('theme','light','Светлая тема')}${option('theme','dark','Тёмная тема')}<label><input type="checkbox" ${draft.strict?'checked':''} onchange="draft.strict=this.checked"> Строгая проверка диакритики</label><small>Обычно достаточно написать dakujem вместо ďakujem.</small>`:''}
<div class="between">${step&&step!=5&&!p?`<button onclick="welcome(${step-1},true)">Назад</button>`:''}${btn(p?'Сохранить':step==3?'Начать учиться':'Дальше','nextStep('+step+')')}</div>
${!p?`<button class="link" onclick="guest()">Начать без анкеты</button>`:`<button class="soft" onclick="checkUpdate()">Проверить обновления</button><small>Slovko · 2.1.0 · Данные на устройстве</small>`}<button class="soft install" ${installPrompt?"":"hidden"} onclick="installApp()">Установить Slovko</button>${p?`<details><summary>Установка на телефон</summary><p>В Safari выбери «Поделиться» → «На экран Домой». В Chrome на Android открой меню и выбери «Установить приложение» или «Добавить на главный экран».</p><small>Прогресс хранится в этом браузере на этом устройстве.</small></details>`:''}</section></div>`}
function toggleTheme(){theme(draft.theme=document.documentElement.classList.contains('dark')?'light':'dark')}
function pick(k,v,i){draft[k]=v;if(k=='native'||k=='target')draft[k=='native'?'target':'native']=v=='sk'?'ru':'sk';let top=scrollY;welcome(i,true);window.scrollTo(0,top)}
function nextStep(i){
if((s.user||i>=2)&&!draft.name.trim()){toast('Введи имя или ник');$('#name')?.focus();return}
if(!s.user&&i<3)return welcome(i+1,true)
draft.name=draft.name.trim();s.user=draft
if(reverse!=(draft.target==='ru')){
reverse=!reverse
for(let q of all)[q.sk,q.ru]=[q.ru,q.sk]
for(let q of lex)[q[0],q[1]]=[q[1],q[0]]
for(let k of ['done','stars','cards','resume','lexDone']){let tmp=s[k];s[k]=s['alt'+k]??({done:[],stars:[],cards:{},resume:null,lexDone:{}}[k]);s['alt'+k]=tmp}}
save();mod=Math.floor(Math.max(nextTopic(),0)/5);go(0)}
function toolsBar(i){return `<div class="tools">${['Говорить','Диктант','Сочинение'].map((l,k)=>`<button class="soft" onclick="studio(${i},${k})">${l}</button>`).join('')}</div>`}
let stream,rec,recognition,url,session=0
function silence(){session++;recognition?.abort();recognition=null;if(rec?.state=='recording')rec.stop();stream?.getTracks().forEach(t=>t.stop());if(url)URL.revokeObjectURL(url);player?.pause();window.speechSynthesis?.cancel()}
function studio(i,m=0,j=0){
silence();let q=topics[i].items[j];window.scrollTo(0,0)
main.innerHTML=`<div class="study stack"><div class="between"><b>${topics[i].name}</b><button onclick="silence();lesson(${i})">К уроку</button></div>${toolsBar(i)}<div class="card stack"><span class="label">${['Речь','Диктант','Свободный ответ'][m]} ${m<2?(j+1)+' / 6':''}</span>
${m==2?`<h2>${topics[i].sub}</h2><p>Напиши ${i<15?'2–3 предложения':i<35?'короткий рассказ из 5–7 предложений':'связный текст на 120–180 слов. Объясни позицию, приведи пример и сделай вывод'} по теме урока. Используй хотя бы две фразы из списка.</p><details><summary>Опорные фразы</summary>${topics[i].items.map(t=>'<p>'+t.sk+'</p>').join('')}</details><textarea class="field" rows="8" placeholder="${reverse?'Начни здесь…':'Začni tu…'}" oninput="writeDraft(this,${i})">${esc(s['text'+reverse+i]||'')}</textarea><small id="wc"></small><small>Самопроверка. Проверь окончания, порядок слов и связь между предложениями.</small>`:
`<div class="row">${sound(q)}<h2>${m?'Запиши услышанное':q.sk}</h2></div>${m?`<input class="field" id="listen" autocomplete="off" placeholder="Твой ответ"><button class="soft" onclick="$('#result').textContent=(same($('#listen').value,all[${q.id}].sk)?'Верно! ':'Сравни с образцом. ')+all[${q.id}].sk">Проверить</button>`:`<p>${q.ru}</p><button class="soft" onclick="play(${q.id});player.playbackRate=.72">Послушать медленно</button>`}`}
<div id="result"></div>${m!=1?`<button class="option" id="record" onclick="recordVoice()">● Записать себя</button><div id="playback"></div>${m==0&&(window.SpeechRecognition||window.webkitSpeechRecognition)?`<button class="link" onclick="hear(${q.id})">Распознать речь</button><small>При распознавании браузер может отправить аудио в свою службу. Сравнивается текст, не акцент.</small>`:''}<small>Обычная запись остаётся на устройстве до смены задания.</small>`:''}
${m<2?`<div class="between"><button ${j?'':'disabled'} onclick="studio(${i},${m},${j-1})">Назад</button>${btn(j==5?'Закончить':'Дальше',j==5?'silence();lesson('+i+')':'studio('+i+','+m+','+(j+1)+')')}</div>`:''}</div></div>`
if(m==2)writeDraft($('textarea'),i)}
function writeDraft(el,i){s['text'+reverse+i]=el.value;save();$('#wc').textContent='Слов в черновике: '+(el.value.match(/\S+/g)||[]).length}
async function recordVoice(){
if(rec?.state=='recording'){rec.stop();return}
silence();let id=session,button=$('#record');button.disabled=true
try{let media=await navigator.mediaDevices.getUserMedia({audio:true});if(id!=session){media.getTracks().forEach(t=>t.stop());return}
stream=media;let r=rec=new MediaRecorder(media),chunks=[];r.ondataavailable=e=>chunks.push(e.data)
r.onstop=()=>{media.getTracks().forEach(t=>t.stop());if(id!=session)return;url=URL.createObjectURL(new Blob(chunks,{type:r.mimeType}));$('#playback').innerHTML=`<audio class="wide" controls src="${url}"></audio>`;button.textContent='Записать ещё раз'}
r.start();button.textContent='Остановить запись';setTimeout(()=>{if(r.state=='recording')r.stop()},90000)
}catch{silence();toast('Микрофон недоступен. Проверь разрешения браузера и открой сайт по HTTPS.')}finally{button.disabled=false}}
function hear(id){silence();let token=session,r=recognition=new (window.SpeechRecognition||window.webkitSpeechRecognition)();r.lang=reverse?'ru-RU':'sk-SK';let el=$('#result');el.textContent='Говори…';r.onresult=e=>{let v=e.results[0][0].transcript;el.textContent=(same(v,all[id].sk)?'Совпало! ':'Распознано: ')+v};r.onerror=()=>{if(token==session)el.textContent='Распознавание недоступно. Запиши себя и сравни с образцом.'};r.start()}
const loose=v=>plain(v).replace(/['’`´]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim(),same=(a,b)=>s.user.strict?norm(a)==norm(b):loose(a)==loose(b)
let gLevel=0,category='',pool=[],batch=[],pos=0
function grammar(){
let a=levels[gLevel];main.innerHTML=`<div class="study"><h1>Грамматика словацкого</h1><div class="row space">${levels.map((v,i)=>`<button class="${a==v?'btn':'soft'}" onclick="gLevel=${i};grammar()">${v}</button>`).join('')}</div>
${rules.map(([l,t,d,q,r,tr],i)=>l!=a?'':`<details class="card rule"><summary>${esc(t)} <span class="link" id="status${i}">${s.grammar?.[i]?'✓':''}</span></summary><p class="space">${esc(d)}</p><h3>${esc(q)}</h3><small>${esc(tr)}</small><form onsubmit="event.preventDefault();gradeRule(${i},this)" class="stack"><input class="field" placeholder="Вставь пропущенное" required autocomplete="off"><button class="soft">Проверить</button><output></output></form></details>`).join('')}<details class="card rule"><summary>Источники и материалы</summary>${sources.map(([t,u])=>`<p><a class="link" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></p>`).join('')}</details></div>`}
function gradeRule(i,form){let ok=same(form.querySelector('input').value,rules[i][4]);form.querySelector('output').textContent=(ok?'Верно! ':'Сравни с примером. ')+rules[i][3].replace('___',rules[i][4]);if(ok){(s.grammar??={})[i]=true;$('#status'+i).textContent='✓';save()}}
function dict(){main.innerHTML=`<div class="study"><h1>Словарь</h1><div class="tools"><button class="soft" onclick="dict()">Слова · ${lex.length}</button><button class="soft" onclick="phraseBook()">Фразы · 270</button></div><div class="stack"><select class="wide" onchange="category=this.value;lexList()">${['',...new Set(lex.map(v=>v[2]))].map(t=>`<option value="${esc(t)}" ${t==category?'selected':''}>${esc(t||'Все разделы')}</option>`).join('')}</select><input id="query" class="field" oninput="lexList()" placeholder="Поиск на двух языках"><div class="between"><span id="matches"></span>${btn('Тренировать','trainLex()')}</div></div><div class="card words"></div><details class="card rule"><summary>О словаре и лицензии</summary><p>${esc(credit)}</p></details></div>`;lexList()}
function lexList(n=50){let t=plain($('#query').value);pool=lex.map((v,i)=>i).filter(i=>(!category||lex[i][2]==category)&&plain(lex[i][0]+' '+lex[i][1]).includes(t))
$('#matches').textContent='Найдено: '+pool.length
$('.words').innerHTML=pool.slice(0,n).map(i=>`<div class="row"><button class="circle" aria-label="Озвучить" onclick="speak(${i})">${icon('audio',18)}</button><div><b>${esc(lex[i][0])}</b> · ${esc(lex[i][1])}<small>${esc(lex[i][2])} ${s.lexDone?.[i]?'✓':''}</small></div></div>`).join('')+(pool.length>n?`<button class="soft wide" onclick="lexList(${n+50})">Показать ещё</button>`:'')}
function speak(i){if(!window.speechSynthesis)return toast('Браузер не поддерживает озвучку слов');let u=new SpeechSynthesisUtterance(lex[i][0]);u.lang=reverse?'ru-RU':'sk-SK';u.onerror=()=>toast('Голос недоступен. Проверь языки синтеза речи устройства.');speechSynthesis.cancel();speechSynthesis.speak(u)}
function trainLex(){if(!pool.length)return toast('Нет слов для тренировки');batch=shuffle(pool).sort((a,b)=>Number(!!s.lexDone?.[a])-Number(!!s.lexDone?.[b])).slice(0,10);pos=0;lexQuestion()}
function lexQuestion(){let i=batch[pos];window.scrollTo(0,0)
main.innerHTML=`<div class="study card stack"><div class="between"><span class="label">Слово ${pos+1} / ${batch.length}</span><button onclick="dict()">Закрыть</button></div><h2>${esc(lex[i][1])}</h2><form class="stack" onsubmit="event.preventDefault();checkLex(${i})"><input required class="field" placeholder="Переведи на ${reverse?'русский':'словацкий'}" autocomplete="off"><button class="btn">Проверить</button></form><button class="link" onclick="checkLex(${i},true)">Не помню</button><div id="result"></div></div>`}
function checkLex(i,skip){let ok=!skip&&same($('form input').value,lex[i][0]);(s.lexDone??={})[i]=ok;save();$('form button').disabled=true;$('.study>.link').hidden=true
$('#result').innerHTML=`<div class="feedback ${ok?'good':'bad'}">${ok?'Верно!':'Вариант из словаря'} ${esc(lex[i][0])}</div><br>${btn(pos+1==batch.length?'Завершить':'Дальше',pos+1==batch.length?'dict()':'pos++;lexQuestion()')}`}
const puzzles=[
['Пешка','Пешка идёт вперёд на одну клетку. С начального поля можно сразу на две, если путь свободен. Займи центр пешкой с e2.','4k3/8/8/8/8/8/4P3/4K3 w - - 0 1','e2e4'],
['Взятие пешкой','Пешка берёт по диагонали. Забери чёрную ладью.','4k3/8/8/3r4/4P3/8/8/4K3 w - - 0 1','e4d5'],
['Ладья','Ладья перемещается по прямой. Забери слона на a7.','4k3/b7/8/8/8/8/8/R3K3 w - - 0 1','a1a7'],
['Слон','Слон ходит по диагонали и сохраняет цвет поля. Возьми ладью на h6.','4k3/8/7r/8/8/8/8/2B1K3 w - - 0 1','c1h6'],
['Конь','Две клетки в одном направлении и одна в сторону. Конь перепрыгивает через фигуры. Возьми ферзя.','4k3/8/8/8/8/5q2/6PP/4K1N1 w - - 0 1','g1f3'],
['Ферзь','Ферзь совмещает ходы ладьи и слона. Забери коня на b6.','4k3/8/1n6/8/3Q4/8/8/4K3 w - - 0 1','d4b6'],
['Король','Король ходит на соседнее поле, если его не атакуют. Возьми незащищённую ладью.','4k3/8/8/8/8/8/4r3/4K3 w - - 0 1','e1e2'],
['Рокировка','Если король и ладья не ходили, путь пуст, а король не под шахом и не проходит через атакованные поля, можно рокировать. Переставь короля на g1.','4k3/8/8/8/8/8/8/4K2R w K - 0 1','e1g1'],
['Взятие на проходе','Пешка только что прошла с d7 на d5. Сейчас её можно взять так, будто она остановилась на d6.','4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2','e5d6'],
['Превращение','На последней горизонтали пешка становится другой фигурой. Выбери ферзя.','4k3/P7/8/8/8/8/8/4K3 w - - 0 1','a7a8q'],
['Вилка','Конь может атаковать две фигуры сразу. Напади на короля и ладью одним ходом.','3r3k/8/8/4N3/8/8/8/4K3 w - - 0 1','e5f7'],
['Мат в один ход','Поставь мат по восьмой горизонтали. Королю мешают собственные пешки.','6k1/5ppp/8/8/8/8/8/R5K1 w - - 0 1','a1a8']]
const bots=['Тим','Мира','Матей'],bios=['Новичок · играет непредсказуемо','Любитель · ищет взятия и шахи','Тактик · просчитывает ответ соперника']
let board,bot=0,task=-1,from='',last='',remark='',think,solved=false
const pieces={p:'M14 37Q14 31 20 24A8 8 0 1 1 30 24Q36 31 36 37Z',r:'M14 37L16 20 11 16V8H17V13H22V8H28V13H33V8H39V16L34 20 36 37ZM16 20H34',n:'M12 37Q13 31 24 22L20 21 12 27 7 22 17 10 16 5 25 9Q41 10 39 37ZM19 15h1',b:'M12 37Q22 31 17 27Q9 20 25 7Q41 20 33 27Q28 31 38 37ZM18 28H32M20 14L26 21',q:'M14 37L7 13 17 23 25 8 33 23 43 13 36 37ZM14 31H36M6 11h2M42 11h2M24 6h2',k:'M15 37Q-1 9 23 18H27Q51 9 35 37ZM25 5V29M19 10H31M13 31H37'}
function figure(p){return `<svg width="92%" height="92%" viewBox="0 0 50 50" fill="${p.color=='w'?'#fffdf2':'#24314a'}" stroke="${p.color=='w'?'#253451':'#0d162a'}" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.4"><path d="${pieces[p.type]}"/><path d="M12 37H38L41 43H9Z"/></svg>`}
function coach(){return `<svg width="68" height="70" viewBox="0 0 80 80"><rect width="80" height="80" rx="26" fill="${['#bde6fe','#ffdbb0','#d3c7ff'][bot]}"/><path fill="#344884" d="M9 80Q12 60 40 60T71 80"/><path fill="${['#c45b33','#57344a','#31334c'][bot]}" d="M11 45Q6 10 23 12Q58 -7 67 22L70 58H11Z"/><rect x="17" y="18" width="46" height="47" rx="20" fill="#ffbe92"/><path d="M16 33Q26 33 35 20Q48 32 65 29L61 16 28 11 16 20Z" fill="${['#c45b33','#57344a','#31334c'][bot]}"/><path stroke="#302239" stroke-width="4" stroke-linecap="round" d="M30 39v3m20-3v3"/><path fill="none" stroke="#9b4635" stroke-width="3" d="M34 52q6 5 12 0"/>${bot==2?'<path stroke="#26334b" fill="none" stroke-width="3" d="M39 40a10 10 0 1 1-20 0 10 10 0 1 1 20 0h2a10 10 0 1 1 20 0 10 10 0 1 1-20 0"/>':''}</svg>`}
function chessHome(){clearTimeout(think);task=-1;window.scrollTo(0,0)
main.innerHTML=`<div class="columns" style="margin-top:0"><section><h1>Шахматный курс</h1><p class="muted">Решено ${Object.keys(s.chess||{}).length} из ${puzzles.length}</p>${puzzles.map(([t],i)=>`<button class="lesson" onclick="game(${i})"><span class="tile">${i+1}</span>${t}<span class="end link">${s.chess?.[i]?'✓':'Решить'}</span></button>`).join('')}</section><section class="card stack bots"><h2>Партия с ботом</h2>${bots.map((n,i)=>{bot=i;return `<button class="option" onclick="bot=${i};game(-1)">${coach()}<span>${n}<small>${bios[i]}</small></span></button>`}).join('')}${s.match?'<button class="soft" onclick="resumeGame()">Продолжить партию</button>':''}<small>Ты играешь белыми. Выбери фигуру, затем поле для хода.</small></section></div>`}
function resumeGame(){bot=s.match.bot;game(-1,s.match.moves)}
function game(i,moves=[]){clearTimeout(think);task=i;solved=false;from=last='';board=new Chess(i<0?undefined:puzzles[i][2]);for(let m of moves)board.move(m)
if(i>=0)bot=2;remark=i<0?['Начнём с центра?','Слежу за твоими пешками.','Перед ходом проверь, что я могу взять.'][bot]:puzzles[i][1];window.scrollTo(0,0);draw();if(i<0&&board.turn()=='b'&&!board.isGameOver())reply()}
function draw(){
let targets=from?board.moves({square:from,verbose:true}).map(m=>m.to):[],over=board.isGameOver(),status=board.isCheckmate()?(board.turn()=='w'?'Мат. Победил бот':'Мат. Ты победил!'):over?'Ничья':(board.inCheck()?'Шах! ':'')+(board.turn()=='w'?'Твой ход':'Бот думает…')
main.innerHTML=`<div class="boardLayout"><div class="board">${board.board().flat().map((p,i)=>{let l='abcdefgh'[i%8],r=8-Math.floor(i/8),sq=l+r;return `<button aria-label="${sq}" onclick="tap('${sq}')" class="sq ${(r+i)%2?'green':''} ${from==sq?'pick':last.includes(sq)?'last':''} ${targets.includes(sq)?'spot':''}">${p?figure(p):''}${i%8?'':'<i>'+r+'</i>'}${r!=1?'':'<u>'+l+'</u>'}</button>`}).join('')}</div>
<div class="card stack"><div class="between"><b>${task<0?'Партия с ботом':'Задача '+(task+1)}</b><button onclick="chessHome()">В меню</button></div><div class="row">${coach()}<div><h3>${bots[bot]}</h3><span class="link">${task<0?status:solved?'Решено!':puzzles[task][0]}</span></div></div><p>${remark}</p><div id="promotion"></div><div class="tools">${task>=0&&solved?btn(task==11?'К курсу':'Следующая задача',task==11?'chessHome()':'game('+(task+1)+')'):!over?'<button class="soft" onclick="hintMove()">Подсказка</button>':''}${task<0?'<button class="soft" onclick="takeback()">Отменить ход</button>':''}<button class="soft" onclick="game(task)">Заново</button></div><small>${board.history().map((m,i)=>(i%2?'':(i/2+1)+'. ')+m).join(' ')}</small></div></div>`}
function tap(sq,promo){
if(solved||board.turn()!='w'||board.isGameOver())return
if(board.get(sq)?.color=='w'){from=from==sq?'':sq;draw();return}
let m=from&&board.moves({square:from,verbose:true}).find(m=>m.to==sq)
if(!m)return
if(m.promotion&&!promo){$('#promotion').innerHTML='Превращение '+[...'qrbn'].map((p,i)=>`<button class="soft" onclick="tap('${sq}','${p}')">${['Ферзь','Ладья','Слон','Конь'][i]}</button>`).join('');return}
if(task>=0&&from+sq+(promo||'')!=puzzles[task][3]){toast('Ход разрешён, но цель другая. Попробуй ещё раз.');return}
board.move({from,to:sq,promotion:promo});last=from+sq;from=''
if(task>=0){solved=true;(s.chess??={})[task]=1;save();remark='Есть! '+puzzles[task][0]+' — задача решена.'}
else{rememberGame();if(!board.isGameOver())reply();else remark='Партия окончена.'}draw()}
function rememberGame(){s.match=board.isGameOver()?null:{bot,moves:board.history()};save()}
const value={p:1,b:3,n:3,r:5,q:9,k:0}
function best(depth){let moves=shuffle(board.moves({verbose:true})),score=-Infinity,pick
for(let m of moves){let pts=(value[m.captured]||0)+(m.promotion?value[m.promotion]-1:0)+(m.san.includes('#')?999:m.san.includes('+')?.35:0)+(/[de][45]/.test(m.to)?.14:0)
if(depth&&!m.san.includes('#')){board.move(m.san);let worst=0;for(let r of board.moves({verbose:true}))worst=Math.max(worst,r.san.includes('#')?900:(value[r.captured]||0)+(value[r.promotion]||0));pts-=worst;board.undo()}
if(pts>score){pick=m;score=pts}}
return pick}
function reply(){think=setTimeout(()=>{if(task>=0||board.turn()!='b'||board.isGameOver())return
let m=bot?best(bot==2):shuffle(board.moves({verbose:true}))[0];board.move(m.san);last=m.from+m.to;remark=board.isGameOver()?'Хорошая партия. Разберём ход?':board.inCheck()?'Шах! Найди способ защитить короля.':m.captured?'Забираю фигуру. Можешь взять в ответ?':['Теперь твоя очередь!','Посмотри, какие поля я контролирую.','Проверь, все ли твои фигуры защищены.'][bot];rememberGame();draw()},450)}
function takeback(){clearTimeout(think);board.undo();if(board.turn()=='b')board.undo();from=last='';remark='Пробуем другой вариант.';rememberGame();draw()}
function hintMove(){if(board.turn()!='w')return;let a=task>=0?puzzles[task][3]:best(true).lan;from=a.slice(0,2);draw();toast('Попробуй '+from+' → '+a.slice(2,4))}
if(s.user){reverse=false;const old=s.user.target;if(old=="ru"){reverse=true;for(let q of all)[q.sk,q.ru]=[q.ru,q.sk];for(let q of lex)[q[0],q[1]]=[q[1],q[0]]}theme(s.user.theme);go(0)}else welcome();
function guest(){draft.name="Гость";nextStep(3)}