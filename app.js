(()=>{
const $=s=>document.querySelector(s),view=$('#view'),title=$('#title'),back=$('#back'),thumb=$('#thumb');
const SUB={arithmetic:{bn:'পাটিগণিত',en:'Arithmetic',about:'জানা সংখ্যা দিয়ে যোগ, বিয়োগ, গুণ, ভাগের হিসাব। বাজার, বেতন, ব্যবসা আর মাপজোখে রোজ লাগে।'},algebra:{bn:'বীজগণিত',en:'Algebra',about:'যে সংখ্যা জানা নেই, তার জায়গায় অক্ষর বসিয়ে সেটি খুঁজে বের করার বিদ্যা।'}};
const NUM='০১২৩৪৫৬৭৮৯',bn=n=>String(n).replace(/\d/g,d=>NUM[d]);
const levels={arithmetic:{},algebra:{}};
window.GONIT={add:l=>{levels[l.s][l.n]=l}};
const load=(s,n)=>levels[s][n]?Promise.resolve(true):new Promise(done=>{
 const e=document.createElement('script');e.src=s+'-'+String(n).padStart(4,'0')+'.js';
 e.onload=()=>done(!!levels[s][n]);e.onerror=()=>{e.remove();done(false)};document.head.append(e)});
/* নতুন লেভেল ফাইল নিজে খুঁজে নেয়; পরপর ১০টি না পেলে থামে */
const discover=async s=>{for(let n=1;;n+=10){const r=await Promise.all([...Array(10).keys()].map(i=>load(s,n+i)));if(!r.includes(true))return}};
const get=()=>{try{return JSON.parse(localStorage.getItem('gonit'))||{}}catch(e){return{}}};
const put=d=>{try{localStorage.setItem('gonit',JSON.stringify(d))}catch(e){}};
const day=(d,i)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+i);
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const hash=()=>location.hash.slice(1)||'home';
const depth=r=>r==='home'?0:r.includes('/')?2:1;
let cur=hash(),pending=null,mode='d',off=0,armed=!!history.state||cur==='home',touched=Date.now();

const bar=()=>{const h=view.scrollHeight,c=view.clientHeight;if(h<=c+2){thumb.style.height='0';return}
 const len=Math.max(40,c*c/h);thumb.style.height=len+'px';thumb.style.transform=`translateY(${view.scrollTop/(h-c)*(c-len-8)}px)`};

const card=k=>`<button class="card" data-go="${k}"><b>${SUB[k].bn} শিখি শুরু থেকে</b><span>${SUB[k].en}</span></button>`;
const toc=async s=>{
 title.textContent=SUB[s].bn;
 const draw=end=>{const list=Object.values(levels[s]).sort((a,b)=>a.n-b.n);
  view.innerHTML=`<h2>${SUB[s].bn} কী?</h2><p>${SUB[s].about}</p><h2>সূচিপত্র</h2>`+(list.map(l=>`<button class="row" data-go="${s}/${l.n}"><i>${bn(l.n)}</i><span>${l.title}</span></button>`).join('')||`<p>${end?'লেভেল পাওয়া যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।':'খোঁজা হচ্ছে…'}</p>`);bar()};
 draw();await discover(s);if(cur===s)draw(true);
};
const lesson=async(s,n)=>{
 const r=s+'/'+n;title.textContent=SUB[s].bn+': লেভেল '+bn(n);view.innerHTML='<p>খোলা হচ্ছে…</p>';
 const ok=await load(s,n);if(cur!==r)return;
 if(!ok){view.innerHTML='<p>এই লেভেল খোলা গেল না। ইন্টারনেট দেখে আবার চেষ্টা করুন।</p>';return}
 const l=levels[s][n];
 view.innerHTML=`<h2>${l.title}</h2>${l.body}<h2>নিজে করুন</h2><p>খাতায় করে উত্তর লিখুন।</p>`+l.quiz.map((q,i)=>`<form data-i="${i}"><p>${bn(i+1)}) ${q[0]}</p><div class="ans"><input inputmode="numeric" autocomplete="off" aria-label="উত্তর"><button>মেলান</button></div><output></output></form>`).join('');bar();
 if(await load(s,n+1)&&cur===r){view.insertAdjacentHTML('beforeend',`<button class="wide" data-go="${s}/${n+1}">পরের লেভেল</button>`);bar()}
};
const progress=()=>{
 title.textContent='আমার অগ্রগতি';
 const d=get(),t=d.t||{},today=new Date(),sat=day(today,-((today.getDay()+1)%7));
 const sum=p=>Object.keys(t).reduce((a,k)=>k.startsWith(p)?a+t[k]:a,0);
 const week=a=>[0,1,2,3,4,5,6].reduce((x,i)=>x+(t[key(day(a,i))]||0),0);
 const short=a=>bn(a.getDate()+'/'+(a.getMonth()+1));
 const mins=v=>bn(v?Math.max(1,Math.round(v/60)):0);
 let list,head;
 if(mode==='d'){const a=day(sat,off*7);head=short(a)+' থেকে '+short(day(a,6));
  list=['শনি','রবি','সোম','মঙ্গল','বুধ','বৃহঃ','শুক্র'].map((l,i)=>[l,t[key(day(a,i))]||0])}
 else if(mode==='w'){head='সপ্তাহ শুরুর তারিখ';list=[0,1,2,3,4,5].map(i=>{const a=day(sat,(i-5+off*6)*7);return[short(a),week(a)]})}
 else if(mode==='m'){const M=['জানু','ফেব','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগ','সেপ্টে','অক্টো','নভে','ডিসে'];
  list=[0,1,2,3,4,5].map(i=>{const a=new Date(today.getFullYear(),today.getMonth()-5+i+off*6,1);head=bn(a.getFullYear())+' সাল';return[M[a.getMonth()],sum(key(a).slice(0,7))]})}
 else{head='বছর অনুযায়ী';list=[0,1,2,3,4].map(i=>{const y=today.getFullYear()-4+i+off*5;return[bn(y),sum(y+'-')]})}
 const max=Math.max(60,...list.map(x=>x[1]));
 const quiz=Object.entries(d.q||{}).map(([k,q])=>{const[s,n]=k.split('/');return`<p>${SUB[s].bn}, লেভেল ${bn(n)}: ${bn(q.n)}টির মধ্যে ${bn(q.ok.length)}টি ঠিক</p><div class="meter"><i style="width:${q.ok.length/q.n*100}%"></i></div>`}).join('')||'<p>এখনো কোনো অনুশীলনের উত্তর দেননি।</p>';
 view.innerHTML=`<p>আজ পড়েছেন <b>${mins(t[key(today)])} মিনিট</b>, এই সপ্তাহে <b>${mins(week(sat))} মিনিট</b>। মোট পড়ার দিন <b>${bn(Object.keys(t).length)}টি</b>।</p>
<div class="seg">${[['d','দিন'],['w','সপ্তাহ'],['m','মাস'],['y','বছর']].map(x=>`<button data-mode="${x[0]}" class="${x[0]===mode?'on':''}">${x[1]}</button>`).join('')}</div>
<div class="step"><button data-off="-1" aria-label="আগের">‹</button><b>${head}</b><button data-off="1" aria-label="পরের" ${off<0?'':'disabled'}>›</button></div>
<div class="chart">${list.map(([l,v])=>`<div><b>${mins(v)}</b><i style="height:${v?Math.max(4,v/max*125):0}px"></i><span>${l}</span></div>`).join('')}</div><p>দণ্ডের উপরের সংখ্যা হলো মিনিট।</p>
<h2>কতটুকু বুঝলেন</h2>${quiz}
<h2>হিসাব রাখা</h2><p>${d.off?'এখন বন্ধ, কিছুই লেখা হচ্ছে না।':'এখন চালু। হিসাব শুধু আপনার ফোনেই থাকে।'}</p>
<button class="wide" data-act="toggle">${d.off?'চালু করুন':'বন্ধ করুন'}</button><button class="wide ghost" data-act="reset">সব হিসাব মুছুন</button>`;
 bar();
};
const show=r=>{
 cur=r;const[s,n]=r.split('/');back.hidden=r==='home';view.scrollTop=0;
 const tab=SUB[s]||s==='progress'?s:'home';
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.go===tab));
 if(tab==='progress')progress();
 else if(tab==='home'){title.textContent='গণিত শিক্ষা';view.innerHTML=`<h2>কী শিখবেন?</h2><p>কিছুই না জানলেও চিন্তা নেই, একদম গোড়া থেকে শুরু হবে।</p>${card('arithmetic')}${card('algebra')}<p>একদম নতুন হলে আগে পাটিগণিত ধরুন।</p>`;bar()}
 else if(n)lesson(s,+n);
 else toc(s);
};
/* ফোনের ব্যাক বাটন: হোম → বিষয় → লেভেল */
const arm=()=>{if(armed)return;armed=true;const p=cur.split('/'),r=cur;history.replaceState({d:0},'','#home');history.pushState({d:1},'','#'+p[0]);if(p[1])history.pushState({d:2},'','#'+r)};
const go=r=>{
 arm();if(r===cur){view.scrollTop=0;return}
 const a=depth(cur),b=depth(r);
 if(b===0)history.go(-a);
 else if(b<a){pending=r;history.go(b-a)}
 else{history[b>a?'pushState':'replaceState']({d:b},'','#'+r);show(r)}
};
addEventListener('popstate',()=>{if(pending){history.replaceState({d:depth(pending)},'','#'+pending);pending=null}show(hash())});
document.addEventListener('click',arm,true);
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const x=b.dataset;
 if(x.go)go(x.go);
 else if(b===back)history.back();
 else if(x.mode){mode=x.mode;off=0;progress()}
 else if(x.off){off+=+x.off;progress()}
 else if(x.act==='toggle'){const d=get();d.off=!d.off;put(d);progress()}
 else if(x.act==='reset'){if(x.sure){put({off:get().off});progress()}else{x.sure=1;b.textContent='নিশ্চিত? আবার চাপুন'}}
});
view.addEventListener('submit',e=>{
 e.preventDefault();const f=e.target,[s,n]=cur.split('/'),l=levels[s][n],i=+f.dataset.i,[,ans,hint]=l.quiz[i];
 const v=f.querySelector('input').value.trim().replace(/[০-৯]/g,c=>NUM.indexOf(c)).replace(/,/g,''),out=f.querySelector('output');
 if(!v){out.textContent='আগে উত্তর লিখুন।';return}
 const ok=Number(v)===ans;out.textContent=ok?'✓ ঠিক হয়েছে!':'✗ হয়নি। ইঙ্গিত: '+hint;
 const d=get();if(d.off)return;d.q=d.q||{};const q=d.q[cur]||{ok:[]};q.n=l.quiz.length;q.ok=q.ok.filter(j=>j!==i);if(ok)q.ok.push(i);d.q[cur]=q;put(d);
});
/* পড়ার সময়: লেভেল খোলা ও ৩ মিনিটের মধ্যে ছোঁয়া থাকলে */
['touchstart','click','keydown'].forEach(t=>addEventListener(t,()=>{touched=Date.now()},{capture:true,passive:true}));
view.addEventListener('scroll',()=>{touched=Date.now();bar()},{passive:true});
setInterval(()=>{if(depth(cur)!==2||document.hidden||Date.now()-touched>180000)return;const d=get();if(d.off)return;d.t=d.t||{};const k=key(new Date());d.t[k]=(d.t[k]||0)+5;put(d)},5000);
/* কপি ও জুম বন্ধ */
['copy','cut','contextmenu','selectstart','dragstart','gesturestart'].forEach(t=>document.addEventListener(t,e=>{if(e.target.tagName!=='INPUT')e.preventDefault()}));
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
addEventListener('beforeinstallprompt',e=>e.preventDefault());
addEventListener('resize',bar);document.fonts.ready.then(bar);
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js');
show(cur);
})();
