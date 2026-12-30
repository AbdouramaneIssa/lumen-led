/* Deux animations seulement : la pièce s'allume à l'arrivée (style.css), et le produit ajouté vole jusqu'au panier. */
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
/* Pendant la coupure, le pointeur devient une lampe torche */
const piece=document.querySelector('#piece');
piece.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!piece.classList.contains('eteint'))return;piece.classList.add('torche');const r=piece.getBoundingClientRect();piece.style.setProperty('--x',e.clientX-r.left+'px');piece.style.setProperty('--y',e.clientY-r.top+'px')},{passive:true});
piece.addEventListener('pointerleave',()=>piece.classList.remove('torche'));

addEventListener('lumen:add',e=>{const i=e.detail?.querySelector('i'),but=[...document.querySelectorAll('#bcart,#bcart2')].find(b=>b.offsetWidth);if(!i||!but)return;
 const a=i.getBoundingClientRect(),b=but.getBoundingClientRect(),g=i.cloneNode(true);g.className='fly';g.style.cssText=`left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;document.body.append(g);
 const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2;
 g.animate([{transform:'none',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.08)`,opacity:.6}],{duration:520,easing:'cubic-bezier(.5,0,.2,1)'}).onfinish=()=>{g.remove();but.classList.remove('hop');void but.offsetWidth;but.classList.add('hop')}});
}
