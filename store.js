/* Saves one small document per thing (a lesson, a set, a show). In Claude it goes to the private
   space of the signed-in person and syncs across devices; opened as a plain file it uses this browser. */
const Store=(()=>{
 const S={};let col=null,mode='wait',ready=false,remote=new Set(),busy=new Set(),queue={},change=()=>{},say=()=>{};
 const KEY='mentalists-deck',copy=x=>JSON.parse(JSON.stringify(x));
 const merge=(a,b)=>{for(const k in b)a[k]=b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k])&&a[k]&&typeof a[k]==='object'&&!Array.isArray(a[k])?merge(a[k],b[k]):b[k];return a};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 function local(){try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}mode='local';ready=true;change(true)}
 function keep(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{say('This browser is blocking saved data, so progress will be lost when you close the page.')}}
 async function flush(id){
  if(!ready||busy.has(id)||!(id in queue))return;
  busy.add(id);
  while(id in queue){
   const job=queue[id];delete queue[id];
   const go=()=>job.del?col.doc(id).delete():remote.has(id)?col.doc(id).update(job.patch):col.doc(id).set(copy(S[id]||job.patch));
   try{try{await go()}catch(e){if(e.code!=='unavailable')throw e;await wait(600+Math.random()*900);await go()}
    job.del?remote.delete(id):remote.add(id)}
   catch(e){say(e.code==='quota_exceeded'?'Storage is full. Delete some old entries and try again.':'That change was not saved. Check your connection and try again.')}
  }
  busy.delete(id)}
 function put(id,patch){S[id]=merge(S[id]||{},copy(patch));
  if(mode==='local')return keep();
  const q=queue[id];queue[id]={patch:merge(q&&q.patch||{},copy(patch))};flush(id)}
 function del(id){delete S[id];if(mode==='local')return keep();queue[id]={del:true};flush(id)}
 /* website version: Firebase checks the login and keeps the data */
 let who='',off=null;
 const script=src=>new Promise((y,n)=>{const e=document.createElement('script');e.src=src;e.onload=y;e.onerror=n;document.head.append(e)});
 async function site(){
  const slow=setTimeout(()=>change(false,'slow'),10000);
  try{for(const p of ['app','auth','firestore'])await script(`https://www.gstatic.com/firebasejs/10.12.2/firebase-${p}-compat.js`);
   firebase.initializeApp(window.FIREBASE_CONFIG)}catch{clearTimeout(slow);return change(false,'lost')}
  try{await firebase.firestore().enablePersistence({synchronizeTabs:true})}catch{}
  firebase.auth().onAuthStateChanged(u=>{clearTimeout(slow);
   off?.();off=null;ready=false;for(const k in S)delete S[k];for(const k in queue)delete queue[k];remote=new Set();busy=new Set();
   if(!u){who='';mode='login';return change(true)}
   who=u.email;mode='site';change(false);
   const base=firebase.firestore().collection('users').doc(u.uid).collection('items');
   /* offline, Firestore keeps the write and sends it later, so do not wait for ever */
   const sent=p=>Promise.race([p,wait(4000)]);
   col={doc:id=>({set:d=>sent(base.doc(id).set(d,{merge:true})),update:d=>sent(base.doc(id).set(d,{merge:true})),delete:()=>sent(base.doc(id).delete())})};
   off=base.onSnapshot({includeMetadataChanges:true},snap=>take({docs:snap.docs,metadata:snap.metadata}),()=>{if(!ready)change(false,'lost');else say('The connection to your saved progress was lost. Reload the page to continue.')})})}
 async function auth(kind,mail,pass){const a=firebase.auth();if(kind==='new')await a.createUserWithEmailAndPassword(mail,pass);else if(kind==='in')await a.signInWithEmailAndPassword(mail,pass);else if(kind==='forgot')await a.sendPasswordResetEmail(mail);else await a.signOut()}
 function take(snap,slow){
   const sure=!snap.metadata.fromCache||(mode==='site'&&snap.docs.length>0); /* the website keeps a full offline copy */let diff=false;const here=new Set();
   for(const d of snap.docs){here.add(d.id);if(sure||d.exists)remote.add(d.id);
    if(busy.has(d.id)||d.id in queue)continue;
    const n=JSON.stringify(d.data());if(JSON.stringify(S[d.id])!==n){S[d.id]=JSON.parse(n);diff=true}}
   if(sure)for(const id in S)if(!here.has(id)&&!busy.has(id)&&!(id in queue)){delete S[id];remote.delete(id);diff=true}
   const first=sure&&!ready;if(sure){ready=true;clearTimeout(slow);for(const id in queue)flush(id)}
   if(first||(ready&&diff))change(first)}
 async function start(onchange,onsay){change=onchange;say=onsay;
  if(!window.claude?.use)return window.FIREBASE_CONFIG?site():local();
  const slow=setTimeout(()=>{if(!ready)change(false,'slow')},10000);
  const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
  const uid=db&&user?await user.id():null;
  if(!uid){clearTimeout(slow);return local()}
  col=db.collection('data/users/'+uid);mode='cloud';
  col.onSnapshot(snap=>take(snap,slow),
  e=>{clearTimeout(slow);if(!ready)change(false,'lost');else say('The connection to your saved progress was lost. Reload the page to continue.')});
 }
 return {S,put,del,start,auth,get who(){return who},get mode(){return mode},get ready(){return ready}};
})();
