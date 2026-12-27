/* Practice drills. Each has: name, about, view() -> html, and act(name, value) for its buttons. */
const rnd=n=>Math.floor(Math.random()*n),pickOne=a=>a[rnd(a.length)],mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(a,label,cls='',v='',more='')=>`<button type="button" id="b-${esc(a)}-${esc(v)}" class="${cls}" data-a="${esc(a)}" data-v="${esc(v)}" ${more}>${label}</button>`;
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const RANK=['Ace','2','3','4','5','6','7','8','9','10','Jack','Queen','King'],SUIT=['clubs','hearts','spades','diamonds'];
const cardName=(v,s)=>`${RANK[v-1]} of ${SUIT[s]}`;
const nextCard=(v,s)=>[(v+2)%13+1,(s+1)%4];
const squareFor=N=>[8,11,N-20,1,N-21,2,7,12,3,N-18,9,6,10,5,4,N-19];
const OBJECTS='laptop,samosa,umbrella,cricket bat,elephant,toothbrush,guitar,mango,traffic light,passport,pressure cooker,helmet,peacock,ladder,sunglasses,chess board,coconut,auto rickshaw,candle holder,violin,football,wedding card,scissors,refrigerator,parrot,kite,water bottle,temple bell,stapler,pizza,camera,bicycle,sofa,lipstick,hammer,ceiling fan,watermelon,train ticket,telescope,ice cream'.split(',');
const PEGS=['candle','swan','earring','sailboat','hook','golf club','axe','snowman','balloon on a string','bat and ball'];

const MAJOR='net 21,moon 32,cat 71,fish 86,book 97,coffee 78,boat 91,mouse 30,roti 41,lion 52,cheese 60,bus 90,dog 17,nose 20,map 39,cake 77,fan 82,toffee 18,tub 19,nail 25,mic 37,rope 49,leaf 58,jeep 69,coin 72,ball 95,rum 43,jam 63,roof 48,lock 57,shell 65,gum 73,fig 87'.split(',').map(x=>x.split(' '));
const SOUND=['s or z','t or d','n','m','r','l','sh, ch or j','k or g','f or v','p or b'],CODE=['Yes','Now','Okay','Please','Right','Quickly','Tell us','Can you see it','Go ahead','Concentrate'];
const SIGNS='Aries,Taurus,Gemini,Cancer,Leo,Virgo,Libra,Scorpio,Sagittarius,Capricorn,Aquarius,Pisces'.split(',');
const signPath=w=>{const p=[],h=l=>{const y=w.toUpperCase().includes(l);p.push([l,y]);return y};if(!h('I')){if(h('A'))h('C')}else if(!h('R')||!h('A'))h('C');else if(!h('S'))h('B');else if(h('U'))h('G');return p};

/* quiz engine: make() gives {ask, a, why, opts?} */
function quiz(name,about,lesson,make,modes){
 const q={name,about,lesson,mode:0,cur:null,res:null,n:0,ok:0,run:0,sum:0};
 const fresh=()=>{q.cur=make(q.mode);q.t=Date.now();q.res=null};
 q.check=v=>{if(q.res)return;const good=String(v).trim().toLowerCase()===String(q.cur.a).toLowerCase(),s=(Date.now()-q.t)/1000;q.n++;q.sum+=s;good?(q.ok++,q.run++):q.run=0;
  q.res={good,text:(good?`Right, in ${s.toFixed(1)} seconds.`:`Not this time. The answer is ${q.cur.a}.`),why:q.cur.why};return good};
 q.act=(a,v)=>{if(a==='q-mode'){q.mode=+v;fresh()}if(a==='q-next')fresh();if(a==='q-ans')return q.check(v);if(a==='q-val'){q.cur.val=v}};
 q.view=()=>{if(!q.cur)fresh();const c=q.cur;
  return `${modes?`<div class="pick">${modes.map((m,i)=>btn('q-mode',m,'',i,`aria-pressed="${i===q.mode}"`)).join('')}</div>`:''}
  <div>${c.ask}</div>
  ${c.opts?`<div class="pick">${c.opts.map(o=>btn('q-ans',o,'',o,q.res?'disabled':'')).join('')}</div>`:c.cards?`<div class="pick">${RANK.map((r,i)=>btn('q-val',r,'',i+1,`aria-pressed="${c.val==i+1}"`)).join('')}</div><div class="pick">${SUIT.map((s,i)=>btn('q-ans',s,'',c.val?cardName(+c.val,i):'',q.res||!c.val?'disabled':'').replace('id="b-q-ans-',`id="b-s${i}-`)).join('')}</div>`
   :`<form class="row" data-f="quiz"><input id="quiz-in" inputmode="numeric" autocomplete="off" aria-label="Your answer" style="max-width:180px" ${q.res?'disabled':''}>${q.res?'':'<button class="go">Check</button>'}</form>`}
  <div class="res ${q.res?q.res.good?'y':'n':''}" aria-live="polite">${q.res?esc(q.res.text):''}</div>
  ${q.res?`<p>${esc(q.res.why)}</p><div>${btn('q-next','Next one','go')}</div>`:''}
  <p class="meta">${q.n?`${q.ok} of ${q.n} right, ${q.run} in a row, ${(q.sum/q.n).toFixed(1)} seconds on average`:'Your score appears here.'}</p>`};
 return q}

const DRILLS={
 cards:{name:'Flash cards',about:'Short questions from the lessons you have started. They come back just before you forget them.'},
 coach:{name:'Script coach',about:'Claude plays your spectator, or scores a script you paste in.',lesson:'h10'},
 equi:quiz('Equivoque trainer','The spectator chooses. You pick the right line without a pause.','s9',m=>{
  const items=mix(['pen','key','coin','ring','watch','cup']).slice(0,[2,3,4][m]),t=pickOne(items),chosen=m===2?mix(items).slice(0,2):[pickOne(items)],hit=chosen.includes(t);
  const L=[['Good, that is yours. Hold it tight.','Good, put that aside for me. That leaves you with this one.'],['You pointed at that one. Remember it.','Good, that one is out. Two left.'],['Good, we will work with those two.','Good, those two go away. These stay.']][m];
  return{ask:`<p>On the table: ${items.join(', ')}. Your prediction says <b>${t}</b>.</p><p class="big">${m===2?`They push forward the ${chosen.join(' and the ')}`:m===1?`They point at the ${chosen[0]}`:`They pick up the ${chosen[0]}`}</p>`,a:L[hit?0:1],opts:mix(L),why:hit?'Your object was chosen, so the choice means "keep".':'Your object was not chosen, so the choice means "remove".'}},['Two objects','Three objects','Four objects']),
 pateo:{name:'PATEO trainer',about:'Take turns removing objects until only yours is left.',lesson:'s10',st:null,
  new(){const n=4+rnd(4);this.st={o:mix(['pen','key','coin','ring','watch','cup','mug','book']).slice(0,n),gone:[],turn:null,p:[],msg:''};this.st.t=pickOne(this.st.o)},
  them(){const s=this.st,l=s.o.filter(x=>!s.gone.includes(x));s.p=mix(l).slice(0,2);s.turn='them'},
  after(){const s=this.st,l=s.o.filter(x=>!s.gone.includes(x));if(!l.includes(s.t)){s.msg='Your object is gone. Start again and keep it out of your own pair.';s.end='n';return}
   if(l.length===1){s.msg=`Only the ${s.t} is left, just as you predicted.`;s.end='y';return true}
   if(s.turn==='them'){if(l.length===2){s.msg='Two are left and it is your turn to point, so you must offer your own object. The wrong side started: even means they point first.';s.end='n';return}s.turn='me';s.p=[]}else this.them()},
  act(a,v){if(a==='p-new')this.new();const s=this.st;if(a==='p-start'){const l=s.o.length,right=l%2?'me':'them';s.first=v===right;if(v==='them')this.them();else{s.turn='me';s.p=[]}}
   if(a==='p-tap'&&!s.end){if(s.turn==='them'&&s.p.includes(v)){s.gone.push(v);s.msg=`You removed the ${v}.`;s.p=[];return this.after()}
    if(s.turn==='me'){s.p=s.p.includes(v)?s.p.filter(x=>x!==v):[...s.p,v];if(s.p.length===2){const x=pickOne(s.p);s.gone.push(x);s.msg=`You pointed at the ${s.p.join(' and the ')}. They removed the ${x}.`;s.p=[];return this.after()}}}},
  view(){if(!this.st)this.new();const s=this.st;return `<p>Your prediction: <b>the ${s.t}</b>. There are ${s.o.length} objects.</p>
   <div class="objs">${s.o.map(o=>btn('p-tap',o,s.gone.includes(o)?'gone':'',o,`${s.gone.includes(o)||!s.turn||s.end?'disabled':''} aria-pressed="${s.p.includes(o)}" ${s.p.includes(o)?'style="background:var(--yellow);color:#1b1112"':''}`)).join('')}</div>
   <div class="res ${s.end||''}" aria-live="polite">${esc(s.msg)}</div>
   ${s.end?btn('p-new','Play again','go'):!s.turn?`<p>Who points first?</p><div class="row">${btn('p-start','They point first','',"them")}${btn('p-start','I point first','',"me")}</div>`:`<p>${s.turn==='them'?'They pointed at the two in yellow. Tap the one you remove.':'Your turn. Tap two objects to point at. They will remove one.'}</p>`}`}},
 binary:{name:'Mind-reading cards',about:'Hand over your phone to perform it, or drill the adding.',lesson:'s8',st:null,sub:null,
  act(a,v){if(a==='m-go')this.st={i:0,sum:0};if(a==='m-stop')this.st=null;if(a==='m-ans'){const s=this.st;if(+v)s.sum+=2**s.i;s.i++}if(a.startsWith('q-'))return BIN.act(a,v)},
  check(v){return BIN.check(v)},
  view(){const s=this.st;if(!s)return `<p>To perform: ask someone to think of a number from 1 to 63, press start and hand them the phone. After the sixth card the screen thanks them and shows a small "set" number at the bottom. That number is theirs, so take the phone back and glance at it.</p><div>${btn('m-go','Start performing','go')}</div><h3>Drill the adding</h3>${BIN.view()}`;
   if(s.i>5)return `<p class="big">Thank you. Keep your number in mind.</p><p class="meta">Card set ${s.sum}</p><div>${btn('m-stop','Close','quiet')}</div>`;
   const l=[];for(let n=1;n<64;n++)if(n>>s.i&1)l.push(n);
   return `<p>Is your number on this card?</p><div class="nums">${l.map(n=>`<span>${n}</span>`).join('')}</div><div class="row">${btn('m-ans','Yes, it is here','go',1)}${btn('m-ans','No','',0)}</div>`}},
 stack:quiz('Stack drill','See one card, name the next in a Si Stebbins pack.','d7',()=>{const v=1+rnd(13),s=rnd(4),[a,b]=nextCard(v,s);return{ask:`<p>The bottom card is the</p><p class="big">${cardName(v,s)}</p><p>Which card comes next? Choose the value, then the suit.</p>`,a:cardName(a,b),cards:true,why:`${v} plus 3 is ${v+3}${v+3>13?`, minus 13 is ${a}`:''}. After ${SUIT[s]} come ${SUIT[b]}.`}}),
 square:{name:'Magic square',about:'Fill the grid from memory, then check every line.',lesson:'d10',N:47,res:null,show:false,vals:{},
  act(a,v){if(a==='s-new'){this.N=35+rnd(65);this.res=null;this.show=false;this.vals={};this.t=Date.now()}if(a==='s-show')this.show=!this.show;
   if(a==='s-check'){const g=squareFor(this.N);let ok=0;g.forEach((x,i)=>{if(+document.getElementById('sq'+i)?.value===x)ok++});const s=Math.round((Date.now()-(this.t||Date.now()))/1000);this.res={ok,s};return ok===16}},
  view(){const g=squareFor(this.N);if(!this.t)this.t=Date.now();return `<p>They call out <span class="big">${this.N}</span></p>
   <div class="sq">${g.map((x,i)=>this.show?`<div class="${[2,4,9,15].includes(i)?'v':''}">${x}</div>`:`<input id="sq${i}" inputmode="numeric" autocomplete="off" aria-label="Row ${Math.floor(i/4)+1}, column ${i%4+1}">`).join('')}</div>
   ${this.show?'<p>The four yellow cells change with the number. The other twelve never do.</p>':''}
   <div class="res ${this.res?this.res.ok===16?'y':'n':''}" aria-live="polite">${this.res?this.res.ok===16?`All 16 are right, in ${this.res.s} seconds.`:`${this.res.ok} of 16 are right.`:''}</div>
   <div class="row">${this.show?'':btn('s-check','Check','go')}${btn('s-show',this.show?'Hide the answer':'Show the answer')}${btn('s-new','New number')}</div>`}},
 acaan:quiz('Any card, any number','Work out which card has to go to the bottom of a Si Stebbins pack.','x8',m=>{const v=1+rnd(13),s=rnd(4),n=m?5+rnd(41):2+rnd(12),a=((v-3*n-1)%13+13)%13+1,b=((s-n)%4+4)%4,raw=v-3*n,add=a-raw;return{ask:`<p>They want the</p><p class="big">${cardName(v,s)} at ${n}</p><p>Which card goes to the bottom? Choose the value, then the suit.</p>`,a:cardName(a,b),cards:true,why:`${v} minus ${3*n} is ${raw}${add?`, plus ${add} is ${a}`:''}. ${n} suits back is the same as ${n%4}, so ${SUIT[s]} becomes ${SUIT[b]}.`}},['2 to 13','5 to 45']),
 digits:quiz('Digits drill','Turn number words into digits with the major system.','x9',()=>{const [w,d]=pickOne(MAJOR);return{ask:`<p>Which two digits are in this word?</p><p class="big">${w}</p>`,a:d,why:`${w} is ${d}. ${[...d].map(x=>`${x} is ${SOUND[x]}`).join(', ')}.`}}),
 code:quiz('Second sight code','Hear the phrases, name the two digits.','x11',()=>{const a=rnd(10),b=rnd(10);return{ask:`<p>Your partner says</p><p class="big">${CODE[a]}. ... ${CODE[b]}.</p>`,a:`${a}${b}`,why:`${CODE[a]} is ${a}, and ${CODE[b]} is ${b}.`}}),
 sign:quiz('Star sign tree','Follow the letters to the sign.','x13',()=>{const w=pickOne(SIGNS),p=signPath(w);return{ask:`<p>Their reactions were</p><p class="big">${p.map(([l,y])=>`${l} ${y?'yes':'no'}`).join(', ')}</p>`,a:w,opts:SIGNS,why:`${w.toUpperCase()}: ${p.map(([l,y])=>`${y?'has':'has no'} ${l}`).join(', ')}.`}}),
 weekday:quiz('Weekday drill','Name the day of the week for any date.','d11',m=>{const y=m===0?new Date().getFullYear():m===1?1950+rnd(61):1900+rnd(200),mo=rnd(12),d=1+rnd(new Date(y,mo+1,0).getDate()),D=new Date(y,mo,d);
  const lp=new Date(y,1,29).getMonth()===1,an=[lp?4:3,lp?29:28,7,4,9,6,11,8,5,10,7,12][mo],dd=new Date(y,mo,an).getDay();
  return{ask:`<p class="big">${d} ${MON[mo]} ${y}</p>`,a:DAYS[D.getDay()],opts:[...DAYS.slice(1),DAYS[0]],why:`In ${y} the easy dates fall on a ${DAYS[dd]}. ${an} ${MON[mo]} is one of them, and the ${d}${d%10===1&&d!==11?'st':d%10===2&&d!==12?'nd':d%10===3&&d!==13?'rd':'th'} is ${d===an?'the same day':Math.abs(d-an)+' days '+(d>an?'later':'earlier')}.`}},['This year','1950 to 2010','1900 to 2099']),
 cube:quiz('Cube root drill','They read out the cube. You name the number.','d12',()=>{const n=11+rnd(89),c=n**3;return{ask:`<p class="big">${c.toLocaleString('en-US')}</p>`,a:n,why:`It ends in ${c%10}, so the last digit is ${n%10}. ${Math.floor(c/1000)} is at least ${Math.floor(n/10)**3} and below ${(Math.floor(n/10)+1)**3}, so the first digit is ${Math.floor(n/10)}.`}}),
 memory:{name:'Memory drill',about:'Link objects to number pictures, then recall them all.',lesson:'d8',st:null,
  act(a,v){if(a==='r-go')this.st={l:mix(OBJECTS).slice(0,+v),i:0,t:Date.now()};const s=this.st;if(a==='r-next'){s.i++;if(s.i===s.l.length)s.secs=Math.round((Date.now()-s.t)/1000)}if(a==='r-new')this.st=null;
   if(a==='r-check'){s.a=s.l.map((o,i)=>{const v=(document.getElementById('rc'+i)?.value||'').trim().toLowerCase();return{v,ok:v.length>2&&(o.includes(v)||v.includes(o))}});return s.a.every(x=>x.ok)}},
  view(){const s=this.st;if(!s)return `<p>Your number pictures: ${PEGS.map((p,i)=>`${i+1} ${p}`).join(', ')}. For 11 to 20, use the same pictures frozen in ice.</p><div class="row">${btn('r-go','Ten objects','go',10)}${btn('r-go','Twenty objects','',20)}</div>`;
   if(s.i<s.l.length)return `<p>Number ${s.i+1} of ${s.l.length}. Your picture: <b>${s.i>9?'frozen ':''}${PEGS[s.i%10]}</b></p><p class="big">${s.l[s.i]}</p><p>Make a silly, moving scene with both. Then go on.</p><div>${btn('r-next',s.i+1===s.l.length?'Start recall':'Next','go')}</div>`;
   if(!s.a)return `<p>You studied for ${s.secs} seconds. Now write them down in order.</p><div class="form">${s.l.map((_,i)=>`<label>${i+1}<input id="rc${i}" autocomplete="off"></label>`).join('')}</div><div>${btn('r-check','Check','go')}</div>`;
   return `<p class="big">${s.a.filter(x=>x.ok).length} of ${s.l.length}</p><ol>${s.l.map((o,i)=>`<li>${s.a[i].ok?esc(o):`<b>${esc(o)}</b> (you wrote ${esc(s.a[i].v||'nothing')})`}</li>`).join('')}</ol><div>${btn('r-new','Go again','go')}</div>`}},
 force:{name:'Force lab',about:'Log real answers from real people and see which forces work on your crowd.',lesson:'s4'},
 read:{name:'Reading builder',about:'Combines cold-reading lines into a one-minute reading to rehearse.',lesson:'h2',out:null,
  L:{open:['Give me your hand for a second. No, just hold it there.','Don\'t tell me anything yet.','You came in with a question today. We will leave that one alone.'],
   rainbow:['You can be the loudest in the room, and then there are days when you want nobody.','You plan carefully, and then you make the biggest decisions in a minute.','You are patient with strangers and impatient with the people you love.','You like order, but there is one place in your life that is complete chaos.'],
   flatter:['You notice when somebody\'s mood changes before they notice it themselves.','People tell you things that they had not planned to tell you.','You are harder on yourself than anyone here would guess.','You can tell quite quickly when someone is not being straight with you.'],
   life:['There is something you wanted to do five years ago, and you have not quite let it go.','Lately you have been weighing something safe against something that excites you.','You have outgrown one habit, and one friendship, and you know which ones.','You have something half-finished that still bothers you.'],
   push:['There is a drawer at home with old keys, and you no longer know what they open.','You know someone with a scar on the knee, and there is a funny story to it.','There is a photo of you as a child that you do not like people seeing.','You kept a message on your phone that you should really have deleted.'],
   close:['And the person you just thought of? Call them.','You already know the answer. You are only waiting for permission.','That is enough. The rest belongs to you.']},
  act(a){if(a==='w-new')this.out=Object.keys(this.L).map(k=>pickOne(this.L[k]))},
  view(){if(!this.out)this.act('w-new');const n=['Opening','Rainbow ruse','Fine flattery','Life stage','Push statement','Close'];return `<p>Read it aloud, slowly, with a pause after each line. Then swap in one thing you can really see about the person.</p><ol class="steps">${this.out.map((x,i)=>`<li>${esc(x)}<br><span class="meta">${n[i]}</span></li>`).join('')}</ol><div class="row">${btn('w-new','New reading','go')}${btn('copy','Copy it','',this.out.join('\n'))}</div>`}}
};
const BIN=quiz('','','s8',()=>{const n=1+rnd(63),k=[];for(let i=0;i<6;i++)if(n>>i&1)k.push(2**i);return{ask:`<p>They said yes to the cards that start with</p><p class="big">${mix(k).join(', ')}</p>`,a:n,why:`${k.join(' + ')} = ${n}`}});
