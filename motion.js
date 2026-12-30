/* Animations du site. Idée : la page s'allume au fur et à mesure qu'on la parcourt. */
if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&'IntersectionObserver' in window){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const fin=matchMedia('(hover:hover) and (pointer:fine)').matches;
document.documentElement.classList.add('mo');
const slides=$('#slides'),hero=$('.hero');slides.classList.add('go');

/* Bandeau défilant */
const u=$('.bar ul'),c=u.cloneNode(true);c.setAttribute('aria-hidden','true');u.after(c);

/* Chaque image s'allume et chaque bloc monte à son entrée dans l'écran, décalé selon sa colonne */
const seen=new IntersectionObserver(l=>l.forEach(e=>{if(!e.isIntersecting)return;const t=e.target;seen.unobserve(t);t.classList.remove('off');t.classList.add(t.tagName==='I'?'on':'vu')}),{threshold:.25});
const rise=(sel,pic)=>$$(sel).forEach(e=>{const k=[...e.parentNode.children].indexOf(e)%7;e.style.setProperty('--w',k*.09+'s');e.classList.add('up');seen.observe(e);
 const i=pic&&e.querySelector('i');if(i){i.style.setProperty('--w',.15+k*.13+'s');i.classList.add('off');seen.observe(i)}});
rise('main section:not(#results) .pr',1);rise('.cats button',1);rise('.blog article',1);rise('.why>div');rise('.promo>*',0);rise('.head>*');
$$('.dark>i').forEach(i=>{i.classList.add('off');seen.observe(i)});

/* Ligne LED de progression et légère profondeur sur les vignettes */
const led=$('#led'),tiles=$$('.tile>i');let q=0;
const tick=()=>{q=0;const h=document.documentElement,m=h.scrollHeight-innerHeight;led.style.transform=`scaleX(${m>0?Math.min(1,scrollY/m):0})`;
 for(const t of tiles){const r=t.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)t.style.setProperty('--p',(((r.top+r.height/2)/innerHeight-.5)*-9).toFixed(2)+'px')}};
const ask=()=>{q||(q=requestAnimationFrame(tick))};addEventListener('scroll',ask,{passive:true});addEventListener('resize',ask);tick();

/* Interrupteur : éteint la bannière, le pointeur devient une lampe torche */
const cord=$('#cord');cord.onclick=()=>{const off=hero.classList.toggle('eteint');slides.classList.remove('go');slides.scrollTo({left:0});cord.setAttribute('aria-pressed',!off);cord.lastElementChild.textContent=off?'Allumer':'Éteindre';stop()};
hero.addEventListener('pointermove',e=>{const r=slides.getBoundingClientRect();hero.style.setProperty('--x',e.clientX-r.left+'px');hero.style.setProperty('--y',e.clientY-r.top+'px')},{passive:true});

/* La bannière avance seule jusqu'à la première action du visiteur */
let auto=setInterval(()=>{if(document.hidden||!slides.clientWidth||scrollY>hero.offsetHeight*.6||hero.matches(':hover,:focus-within'))return;const n=slides.children.length,i=Math.round(slides.scrollLeft/slides.clientWidth);slides.scrollTo({left:(i+1)%n*slides.clientWidth,behavior:'smooth'})},7000);
const stop=()=>{clearInterval(auto)};for(const x of['pointerdown','keydown','wheel'])slides.addEventListener(x,stop,{passive:true,once:true});$('.arr').addEventListener('click',stop,{once:true});

/* Vidéo : lecture seulement quand elle est visible */
const v=$('#loop');new IntersectionObserver(([e])=>e.isIntersecting?v.play().catch(()=>{}):v.pause(),{threshold:.2}).observe(v);

/* Compteur */
const pc=$('#pc');new IntersectionObserver(([e],o)=>{if(!e.isIntersecting)return;o.disconnect();const t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/1400);pc.textContent=Math.round(80*(1-(1-k)**4))+'\u00a0%';k<1&&requestAnimationFrame(f)};requestAnimationFrame(f)},{threshold:.6}).observe(pc);

/* Inclinaison des images au survol */
if(fin)document.addEventListener('pointermove',e=>{const i=e.target.closest?.('.pr,.cats button')?.querySelector('i');if(tick.i&&tick.i!==i){tick.i.style.transform=''}tick.i=i;if(!i)return;const r=i.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;i.style.transform=`perspective(600px) rotateY(${x*13}deg) rotateX(${-y*13}deg)`},{passive:true});

/* Le produit vole jusqu'au panier */
addEventListener('lumen:add',e=>{const i=e.detail?.querySelector('i');if(!i)return;const a=i.getBoundingClientRect(),b=$('#bcart').getBoundingClientRect(),g=i.cloneNode(true);g.className='fly';g.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;document.body.append(g);
 const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
 g.animate([{transform:'none'},{transform:`translate(${dx*.35}px,${dy*.6-50}px) scale(.6)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(.08)`}],{duration:750,easing:'cubic-bezier(.5,0,.3,1)'}).onfinish=()=>{g.remove();const n=$('#bcart');n.classList.remove('hop');void n.offsetWidth;n.classList.add('hop')}});
}
