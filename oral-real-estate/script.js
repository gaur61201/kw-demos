(()=>{
const d=document,R=d.documentElement,W=window;
const RM=W.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cfg=JSON.parse(d.getElementById('i18n').textContent);
const en={};d.querySelectorAll('[data-i]').forEach(el=>{en[el.dataset.i]=el.innerHTML});
let lang='en';
function waLinks(){if(!cfg.wa)return;const extra=W.waExtra?W.waExtra(lang):'';d.querySelectorAll('[data-wa]').forEach(a=>{a.href='https://wa.me/'+cfg.wa+'?text='+encodeURIComponent(cfg.msg[lang]+extra);a.target='_blank';a.rel='noopener'})}
W.refreshWa=waLinks;
function setLang(l){lang=l;R.lang=l;R.dir=l==='ar'?'rtl':'ltr';const dict=l==='ar'?cfg.ar:en;
d.querySelectorAll('[data-i]').forEach(el=>{const v=dict[el.dataset.i];if(v!=null)el.innerHTML=v});
d.querySelectorAll('.lang').forEach(b=>{b.textContent=l==='ar'?'EN':'عربي';b.setAttribute('aria-label',l==='ar'?'Switch to English':'التحويل إلى العربية')});
waLinks();try{localStorage.setItem('kwdemo-lang',l)}catch(e){}
d.dispatchEvent(new CustomEvent('langchange',{detail:l}))}
d.querySelectorAll('.lang').forEach(b=>b.addEventListener('click',()=>setLang(lang==='ar'?'en':'ar')));
let saved='en';try{saved=localStorage.getItem('kwdemo-lang')||'en'}catch(e){}
if(/[?&]ar(=|&|$)/.test(location.search))saved='ar';if(/[?&]en(=|&|$)/.test(location.search))saved='en';
const menu=d.querySelector('.menu-btn');if(menu)menu.addEventListener('click',()=>R.classList.toggle('nav-open'));
d.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>R.classList.remove('nav-open')));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12,rootMargin:'0px 0px -5% 0px'});
d.querySelectorAll('.rv').forEach(el=>io.observe(el));
const co=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;co.unobserve(e.target);const el=e.target,to=parseFloat(el.dataset.count),dec=+(el.dataset.dec||0),t0=performance.now(),dur=1700;if(RM){el.textContent=to.toFixed(dec);return}const st=t=>{const p=Math.max(0,Math.min(1,(t-t0)/dur)),v=to*(1-Math.pow(1-p,4));el.textContent=v.toFixed(dec);if(p<1)requestAnimationFrame(st)};requestAnimationFrame(st)}),{threshold:.4});
d.querySelectorAll('[data-count]').forEach(el=>co.observe(el));
if(/[?&]preview(=|&|$)/.test(location.search)){d.querySelectorAll('.rv').forEach(e=>e.classList.add('in'));d.querySelectorAll('[data-count]').forEach(e=>{co.unobserve(e);e.textContent=parseFloat(e.dataset.count).toFixed(+(e.dataset.dec||0))})}
const hdr=d.querySelector('.hdr'),bar=d.querySelector('.progress'),pars=[...d.querySelectorAll('[data-par]')];
let tk=false;
function onScroll(){const y=W.scrollY,h=W.innerHeight;if(hdr)hdr.classList.toggle('scrolled',y>30);
if(bar){const m=R.scrollHeight-h;bar.style.transform='scaleX('+(m>0?y/m:0).toFixed(4)+')'}
if(!RM)pars.forEach(el=>{const r=el.getBoundingClientRect();if(r.bottom<-200||r.top>h+200)return;const c=r.top+r.height/2-h/2;el.style.transform='translate3d(0,'+(c*-parseFloat(el.dataset.par)).toFixed(1)+'px,0)'});
d.dispatchEvent(new CustomEvent('tick',{detail:{y,h}}));tk=false}
W.addEventListener('scroll',()=>{if(!tk){tk=true;requestAnimationFrame(onScroll)}},{passive:true});W.addEventListener('resize',onScroll);
if(!RM&&W.matchMedia('(hover:hover) and (pointer:fine)').matches){
d.querySelectorAll('[data-tilt]').forEach(el=>{el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(900px) rotateX(${(-y*7).toFixed(2)}deg) rotateY(${(x*7).toFixed(2)}deg) translateY(-4px)`;el.style.setProperty('--mx',(x+.5)*100+'%');el.style.setProperty('--my',(y+.5)*100+'%')});el.addEventListener('mouseleave',()=>{el.style.transform=''})});
d.querySelectorAll('.magnet').forEach(el=>{el.addEventListener('mousemove',e=>{const r=el.getBoundingClientRect();el.style.transform=`translate(${((e.clientX-r.left-r.width/2)*.2).toFixed(1)}px,${((e.clientY-r.top-r.height/2)*.3).toFixed(1)}px)`});el.addEventListener('mouseleave',()=>el.style.transform='')})}
d.querySelectorAll('[data-year]').forEach(e=>e.textContent=new Date().getFullYear());
const kd=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kuwait'})).getDay();
d.querySelectorAll('[data-days]').forEach(r=>{if(r.dataset.days.split(',').includes(String(kd)))r.classList.add('today')});
if(W.siteInit)W.siteInit({d,W,RM,lang:()=>lang});
setLang(saved);onScroll();
})();
