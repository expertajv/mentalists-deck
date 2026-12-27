/* node check.js : checks lesson structure and the facts that can be calculated */
const fs=require('fs');global.window=global;
for(const f of ['spades','hearts','diamonds','clubs','stars'])eval(fs.readFileSync(`lessons-${f}.js`,'utf8'));
if(fs.existsSync('videos.js'))eval(fs.readFileSync('videos.js','utf8'));
let bad=0;const ok=(c,m)=>{if(!c){bad++;console.log('FAIL',m)}};
const need=['id','t','kind','min','props','group','risk','see','secret','steps','say','ex','bad','do','q','v'];
ok(LESSONS.length===66,'66 lessons, got '+LESSONS.length);
ok(new Set(LESSONS.map(l=>l.id)).size===66,'unique ids');
for(const s of 'shdcx')for(let i=1;i<=13;i++)ok(LESSONS.some(l=>l.id===s+i),'card '+s+i);
for(const l of LESSONS){for(const k of need)ok(l[k]!==undefined,l.id+' lacks '+k);ok(l.steps.length>=3&&l.do.length>=2&&l.say.length===2,l.id+' depth');ok(l.kind!=='trick'||l.time,l.id+' trick needs time');if(global.VIDEOS)for(const v of l.v)ok(VIDEOS[v],l.id+' video '+v)}
// grey elephant
for(let n=1;n<=10;n++)ok([...String(n*9)].reduce((a,b)=>a+ +b,0)-5===4,'elephant '+n);
// 1089
const rev=(n,w)=>+String(n).padStart(w,'0').split('').reverse().join('');
for(let n=100;n<1000;n++){const d=Math.abs(Math.floor(n/100)-n%10);if(d<1)continue;const s=Math.abs(n-rev(n,3));ok(s+rev(s,3)===1089,'1089 '+n)}
// magic square
for(let N=35;N<100;N++){const g=[8,11,N-20,1,N-21,2,7,12,3,N-18,9,6,10,5,4,N-19];const S=a=>a.reduce((x,i)=>x+g[i],0);
 const L=[[0,1,2,3],[4,5,6,7],[8,9,10,11],[12,13,14,15],[0,4,8,12],[1,5,9,13],[2,6,10,14],[3,7,11,15],[0,5,10,15],[3,6,9,12],[0,3,12,15],[0,1,4,5],[2,3,6,7],[8,9,12,13],[10,11,14,15],[5,6,9,10]];
 ok(L.every(a=>S(a)===N),'square '+N);ok(new Set(g).size===16,'square repeats '+N)}
// doomsday rule against the real calendar
const dd=y=>{const a=y%100,c=y<2000?3:2;return(c+Math.floor(a/12)+a%12+Math.floor(a%12/4))%7};
for(let y=1900;y<2100;y++){const lp=new Date(y,1,29).getMonth()===1;for(const [d,m] of [[4,4],[6,6],[8,8],[10,10],[12,12],[9,5],[5,9],[11,7],[7,11],[7,3],[lp?4:3,1],[lp?29:28,2]])ok(new Date(y,m-1,d).getDay()===dd(y),'doomsday '+y)}
ok(dd(2027)===0&&new Date(1947,7,15).getDay()===5,'2027 Sunday, 15 Aug 1947 Friday');
ok(42**3===74088&&67**3===300763,'cubes');
// anagram tree
const tree=w=>w.includes('A')?w.includes('I')?w.includes('N')?'CHENNAI':w.includes('P')?'JAIPUR':'MUMBAI':w.includes('G')?'GOA':'KOLKATA':w.includes('I')?'DELHI':'PUNE';
for(const w of ['DELHI','MUMBAI','CHENNAI','KOLKATA','JAIPUR','PUNE','GOA'])ok(tree(w)===w,'anagram '+w);
// liar logic: answer to "would you say yes?" is yes exactly when it is in the left hand
for(const left of [true,false])for(const liar of [true,false]){const direct=liar?!left:left;ok((liar?!direct:direct)===left,'liar')}
// PATEO: even means they point first, and your object always survives
for(let n=3;n<=9;n++)for(let t=0;t<200;t++){let o=[...Array(n).keys()],them=n%2===0;while(o.length>1){let a,b;if(them){[a,b]=[...o].sort(()=>Math.random()-.5);o=o.filter(x=>x!==(a===0?b:a))}else{const p=o.filter(x=>x!==0).sort(()=>Math.random()-.5);if(p.length<2){ok(false,'pateo stuck '+n);break}o=o.filter(x=>x!==p[0])}them=!them}ok(o[0]===0,'pateo '+n)}
// Si Stebbins
{let v=1,s=0;const seen=new Set();for(let i=0;i<52;i++){seen.add(v+'-'+s);v=(v+2)%13+1;s=(s+1)%4}ok(seen.size===52&&v===1&&s===0,'stack is a full cycle')}
ok(LESSONS[65].id==='jk','Joker is last');
// star sign tree, as written in lesson x13
const sign=w=>{const h=a=>w.includes(a);return !h('I')?!h('A')?'LEO':h('C')?'CANCER':'TAURUS':!h('R')?h('C')?'PISCES':'GEMINI':!h('A')?h('C')?'SCORPIO':'VIRGO':!h('S')?h('B')?'LIBRA':'CAPRICORN':!h('U')?'ARIES':h('G')?'SAGITTARIUS':'AQUARIUS'};
for(const w of 'ARIES TAURUS GEMINI CANCER LEO VIRGO LIBRA SCORPIO SAGITTARIUS CAPRICORN AQUARIUS PISCES'.split(' '))ok(sign(w)===w,'sign '+w);
// any card at any number: put the worked-out card at the bottom, count n cards, and the named card must be there
for(let v=1;v<=13;v++)for(let s=0;s<4;s++)for(let n=1;n<=52;n++){let a=((v-3*n-1)%13+13)%13+1,b=((s-n)%4+4)%4;if(v===9&&s===1&&n===17)ok(a===10&&b===0,'acaan example');for(let i=0;i<n;i++){a=(a+2)%13+1;b=(b+1)%4}ok(a===v&&b===s,'acaan '+[v,s,n])}
// five numbers that make nines
for(let i=0;i<500;i++){const r=()=>10000+Math.floor(Math.random()*90000),A=r(),B=r(),C=r();ok(A+B+(99999-B)+C+(99999-C)===A+199998,'nines')}
ok(34512+200000-2===234510,'nines example');
const words=LESSONS.reduce((n,l)=>n+JSON.stringify(l).split(/\s+/).length,0);
console.log(bad?bad+' problems':'all checks passed',`(${LESSONS.length} lessons, about ${words} words)`);process.exit(bad?1:0);
