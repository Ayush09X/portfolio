(function(){
 const root=document.documentElement;
 const ja=root.lang==='ja';
 const btn=document.querySelector('.theme-toggle');
 function setTheme(mode){root.dataset.theme=mode;if(btn){btn.textContent=mode==='dark'?'☼':'☾';btn.setAttribute('aria-label',mode==='dark'?(ja?'ライトモードに切り替え':'Switch to light theme'):(ja?'ダークモードに切り替え':'Switch to dark theme'));btn.title=btn.getAttribute('aria-label');}}
 setTheme(root.dataset.theme||'dark');
 // Local frame masks restart with every transition; no video or network dependency.
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const masks=[new Image()];if(!motion.matches)masks[0].src='/assets/shigure-mask/shigure-ui-smol.gif';
 let switching=false;
 function applyTheme(theme){setTheme(theme);try{localStorage.setItem('portfolio-theme',theme)}catch{}}
 btn?.addEventListener('click',()=>{
   if(switching)return;
   const theme=root.dataset.theme==='dark'?'light':'dark';
   if(motion.matches||!document.startViewTransition){applyTheme(theme);return;}
   switching=true;
   root.classList.add(masks.every(i=>i.complete&&i.naturalWidth)?'shigure-reveal':'plain-reveal');
   const done=()=>{root.classList.remove('shigure-reveal','plain-reveal');switching=false;};
   try{
     const transition=document.startViewTransition(()=>applyTheme(theme));
     transition.finished.catch(()=>{}).finally(done);
   }catch{applyTheme(theme);done();}
 });
 function clock(){const target=document.getElementById('clock');if(target){target.textContent=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date()).toUpperCase()+' IST';}}
 clock();setInterval(clock,1000);
 document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(v=>v.setAttribute('aria-pressed',String(v===button)));document.querySelectorAll('[data-category]').forEach(entry=>entry.hidden=button.dataset.filter!=='all'&&!entry.dataset.category.split(' ').includes(button.dataset.filter))}));
 const copy=document.querySelector('[data-copy]');
 copy?.addEventListener('click',async()=>{const status=document.querySelector('.status');try{await navigator.clipboard.writeText(copy.dataset.copy);copy.textContent=ja?'コピー済み':'Copied';status.textContent=ja?'メールアドレスをコピーしました。':'Email address copied to clipboard.';setTimeout(()=>{copy.textContent=ja?'メールアドレスをコピー':'Copy email';status.textContent=''},2000)}catch{status.textContent=ja?'クリップボードを使用できません。上のメールアドレスを選択してコピーしてください。':'Clipboard unavailable. Select and copy the email address above.'}});
 // A single persistent random browser ID; signed-in visitors are deduplicated server-side by account.
 const counter=document.getElementById('visitor-count');
 if(counter){
   let visitorId=null;
   try{visitorId=localStorage.getItem('portfolio-visitor-id');if(!visitorId){visitorId=crypto.randomUUID();localStorage.setItem('portfolio-visitor-id',visitorId)}}catch{}
   fetch('/api/visitors',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({visitorId}),cache:'no-store'})
   .then(r=>{if(!r.ok)throw Error('Counter unavailable');return r.json()})
   .then(v=>{if(Number.isSafeInteger(v.count)&&v.count>=0)counter.textContent=v.count.toLocaleString(ja?'ja-JP':'en-IN');else throw Error('Invalid count')})
   .catch(()=>{counter.textContent='—';counter.title=ja?'訪問者数を取得できません':'Visitor count unavailable'});
 }
 document.querySelector('[data-print]')?.addEventListener('click',()=>window.print());
})();
