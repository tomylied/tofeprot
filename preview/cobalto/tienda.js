'use strict';
const products = [
 {id:'star',brand:'Star Nutrition',name:'Creatina Monohidrato',type:'creatina',format:'300 g',servings:60,price:27900,list:37000,image:'prod-star-creatina-oficial.webp',detail:'Creatina monohidrato ultramicronizada de Star Nutrition. Presentación en polvo de 300 g.'},
 {id:'gold',brand:'Gold Nutrition',name:'Creatina Black Line',type:'creatina',format:'300 g',servings:60,price:23400,list:34800,image:'prod-gold-creatina-oficial.webp',detail:'Creatina monohidrato micronizada de la línea Black Line de Gold Nutrition. Presentación en polvo de 300 g.'},
 {id:'psy',brand:'Insane Labz',name:'Pre-entreno Psychotic',type:'pre',format:'Fruit Punch',servings:35,price:56000,list:89000,image:'prod-psychotic.png',detail:'Pre-entreno en polvo de Insane Labz, sabor Fruit Punch. Importado de Estados Unidos.'}
];
const featuredOffer = products.find(product => product.id === 'gold');
const slides = [
 {top:'Nutrición deportiva',lines:['Entrená','Superate'],cta:'Ver productos',filter:'all',packs:[]},
 {offer:featuredOffer,top:featuredOffer.brand+' · Promoción',lines:['Creatina','Black Line'],cta:'Ver oferta',packs:[featuredOffer]},
 {top:'Star y Gold Nutrition',lines:['Creatinas','de 300 g.'],cta:'Ver creatinas',filter:'creatina',packs:[products[1],products[0]]},
 {top:'Insane Labz',lines:['Psychotic','pre-entreno.'],cta:'Ver pre-entreno',filter:'pre',packs:[products[2]]}
];
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const money=n=>'$'+Math.round(n).toLocaleString('es-AR');
const saveKey='tofeprot.cobalto.v1';
const panel=$('#panel');
let slide=0, cart={}, saved=new Set(),selected='all', view='', previous='', query='', startX, startY;
try {
 const state=JSON.parse(localStorage.getItem(saveKey) || '{}');
 for(const {id} of products) {
  if(Number.isInteger(state.cart?.[id]) && state.cart[id]>0 && state.cart[id]<=99) cart[id]=state.cart[id];
  if(Array.isArray(state.saved) && state.saved.includes(id)) saved.add(id);
 }
} catch {}
function update(){
 try {localStorage.setItem(saveKey,JSON.stringify({saved:[...saved],cart}));} catch {}
 const total=Object.values(cart).reduce((a,b)=>a+b,0);
 $('#counter').textContent=total;
 $('.tools [data-dialog="cart"]').setAttribute('aria-label','Carrito, '+total+' productos');
 $('#favDot').hidden=!saved.size;
 $$('[data-save]').forEach(b=>b.setAttribute('aria-pressed',saved.has(b.dataset.save)));
}
const photo=p=>`<img class="${p.id}" src="assets/${p.image}" alt="${p.brand} · ${p.name}">`;
const price=p=>`<div class="price">${money(p.price)} <del aria-label="Precio de lista ${money(p.list)}">${money(p.list)}</del></div>`;
const off=p=>`<span class="discount">${Math.round(100*(1-p.price/p.list))}% OFF</span>`;
const like=p=>`<button class="favorite" data-save="${p.id}" aria-label="Favorito · ${p.name}" aria-pressed="${saved.has(p.id)}">${icon('heart')}</button>`;
const add=p=>`<button class="add ink" data-add="${p.id}" aria-label="Agregar ${p.name} al carrito">${icon('bag')}Agregar</button>`;
const motif=p=>`<span aria-hidden="true" class="motif"><span>${({star:'STAR',gold:'GOLD',psy:'PSY'})[p.id]}</span></span>`;
const visual=p=>`<button class="visual" data-product="${p.id}" aria-label="Ver ${p.name} de ${p.brand}">${motif(p)}${photo(p)}${off(p)}</button>`;
const card=p=>`<article class="card">
 ${visual(p)}${like(p)}
 <div class="meta"><span>${p.brand}</span><span><span class="narrow-format">${p.format} · </span>${p.servings} porciones</span></div>
 <h3><button data-product="${p.id}">${p.name}<span class="wide-format"> · ${p.format}</span></button></h3>
 <div class="purchase">${price(p)}${add(p)}</div>
</article>`;
const byBrand=products.map(p=>`<button data-filter="${p.id}">${p.brand}</button>`).join('');
$('#brands').innerHTML=byBrand;
function filter(id, scroll=true){
 selected=id;
 const brand=products.find(p=>p.id===id);
 const rows=products.filter(p=>id==='all'||p.type===id||p.id===id);
 $('#grid').innerHTML=rows.map(card).join('');
 $$('.filters button, .marcas button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.filter===id));
 $('#brandFilter').hidden=!brand;
 $('#brandFilter').innerHTML=brand?`<button data-filter="all" aria-label="Quitar filtro ${brand.brand}">${brand.brand} ${icon('close')}</button>`:'';
 if(scroll) $('#productos').scrollIntoView();
}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const rotation = $('#rotation');
const heroAction = $('#explore');
let paused = reducedMotion.matches;
let slideTimer;
let touching = false;
let overAction = false;
function scheduleSlide(){
 clearTimeout(slideTimer);
 if(paused || document.hidden || panel.open || touching || overAction || document.activeElement === heroAction) return;
 slideTimer = setTimeout(() => showSlide(1, true), 3000);
}
function setPaused(value){
 paused = value;
 const label = paused ? 'Reanudar carrusel' : 'Pausar carrusel';
 rotation.setAttribute('aria-label', label);
 rotation.title = label;
 rotation.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
 scheduleSlide();
}
rotation.addEventListener('click', () => setPaused(!paused));
reducedMotion.addEventListener('change', event => setPaused(event.matches));
document.addEventListener('visibilitychange', scheduleSlide);
heroAction.addEventListener('focus', scheduleSlide);
heroAction.addEventListener('blur', () => queueMicrotask(scheduleSlide));
heroAction.addEventListener('pointerenter', event => {
 overAction = event.pointerType === 'mouse';
 scheduleSlide();
});
heroAction.addEventListener('pointerleave', () => {
 overAction = false;
 scheduleSlide();
});
function showSlide(step, automatic = false){
 $('.message').setAttribute('aria-live', automatic ? 'off' : 'polite');
 slide=(slide+step+slides.length)%slides.length;
 const item=slides[slide];
 $('.hero').dataset.slide=slide;
 $('#kicker').textContent=item.top;
 $('h1 span').textContent=item.lines[0];
 $('h1 em').textContent=item.lines[1];
 const action = $('#explore');
 const offerPrice = $('#offerPrice');
 offerPrice.hidden = !item.offer;
 if (item.offer) {
  delete action.dataset.filter;
  action.dataset.product = item.offer.id;
  offerPrice.innerHTML = price(item.offer) + '<span class="savings">Ahorrás ' + money(item.offer.list - item.offer.price) + '</span>';
 } else {
  delete action.dataset.product;
  action.dataset.filter = item.filter;
  offerPrice.replaceChildren();
 }
 $('.hero').classList.toggle('offer', Boolean(item.offer));
 $('#explore span').textContent=item.cta;
 $('.packshots').innerHTML=item.packs.map(photo).join('');
 $('#serie').textContent='0'+(slide+1);
 $('.meter').style.setProperty('--pos',100*slide/slides.length+'%');
 for(const el of [$('.message'),$('.packshots')]){
  el.classList.remove('enter');
  void el.offsetWidth;
  el.classList.add('enter');
 }
 scheduleSlide();
}
$('.stage').addEventListener('touchstart',e=>{
 touching=true;
 scheduleSlide();
 startX=e.touches[0].clientX;startY=e.touches[0].clientY;
},{passive:true});
$('.stage').addEventListener('touchend',e=>{
 touching=false;
 scheduleSlide();
 const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;
 if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*2)showSlide(dx<0?1:-1);
},{passive:true});

$('.stage').addEventListener('touchcancel',()=>{touching=false;scheduleSlide()},{passive:true});

function display(title,content,mode,focus){
 view=mode;
 panel.className=mode;
 panel.innerHTML=`<div class="sectionHead"><h2 id="panelTitle">${title}</h2><button class="tool" aria-label="Cerrar" data-close>${icon('close')}</button></div>${content}`;
 if(!panel.open) panel.showModal();
 scheduleSlide();
 panel.scrollTop=0;
 (panel.querySelector(focus||'[data-close]')||$('[data-close]')).focus({preventScroll:true});
}
function empty(text){return `<div class="empty"><p>${text}</p><button class="primary" data-filter="all">Ver productos ${icon('arrow')}</button></div>`;}
function rowProduct(p,control){
 return `<div class="row"><button class="mini" data-product="${p.id}">${photo(p)}<span><small>${p.brand}</small>${p.name}<strong>${money(p.price)}</strong></span></button>${control}</div>`;
}
function showSaved(){
 const rows=products.filter(p=>saved.has(p.id));
 display('Favoritos', rows.length?rows.map(p=>rowProduct(p,like(p))).join(''):empty('Todavía no guardaste productos. Tocá el corazón para agregarlos a tus favoritos.'),'saved');
}
const normalized=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
function results(){
 const keys=normalized(query.trim());
 const found=products.filter(p=>normalized([p.brand,p.name,p.format,p.detail].join(' ')).includes(keys));
 $('#matches').innerHTML=found.map(p=>rowProduct(p,`<button class="tool" data-add="${p.id}" aria-label="Agregar ${p.name}">${icon('plus')}</button>`)).join('')||'<p class="intro">No hay coincidencias. Probá con otra marca o producto.</p>';
}
function showSearch(){
 display('Buscar',`<label class="searchBox">${icon('search')}<input type="search" id="lookup" autocomplete="off" placeholder="Producto o marca" aria-label="Producto o marca"></label><div id="matches" aria-live="polite"></div>`,'search','#lookup');
 $('#lookup').value=query;
 $('#lookup').oninput=e=>{query=e.target.value;results()};
 results();
}
function showDetail(id){
 const p=products.find(p=>p.id===id);
 if(['search','saved','compare'].includes(view))previous=view;
 else previous='';
 display('Detalle del producto',`
 ${previous?`<button class="return" data-dialog="${previous}">← Volver a ${{search:'la búsqueda',saved:'favoritos',compare:'la comparación'}[previous]}</button>`:''}
 <div class="detail"><div class="visual">${motif(p)}${photo(p)}${off(p)}${like(p)}</div>
 <div><div class="meta"><span>${p.brand}</span></div><h3>${p.name}</h3>
 <p class="intro">${p.detail}</p>
 <div class="line">Porciones <b>${p.servings}</b></div>
 <div class="line">Precio por porción <b>${money(p.price/p.servings)}</b></div>
 <div class="purchase">${price(p)}${add(p)}</div></div></div>`,'sheet');
}
function showCompare(){
 const row=(key,fn)=>`<tr><th scope="row">${key}</th>${products.map(p=>`<td>${fn(p)}</td>`).join('')}</tr>`;
 display('Comparar productos',`<div class="compareGrid"><table>
 <thead><tr><td></td>${products.map(p=>`<th scope="col"><button data-product="${p.id}">${photo(p)}<small>${p.brand}</small>${p.name}</button></th>`).join('')}</tr></thead>
 <tbody>${row('Formato',p=>p.format)}${row('Porciones',p=>p.servings)}${row('Por porción',p=>money(p.price/p.servings))}${row('Precio',p=>'<b>'+money(p.price)+'</b>')}${row('Carrito',p=>add(p))}</tbody></table></div>
 <p class="intro">Precios en ARS. El costo por porción se redondea al peso más cercano.</p>`,'compare');
}
function showCart(focus){
 const rows=products.filter(p=>cart[p.id]>0);
 const sum=key=>rows.reduce((n,p)=>n+cart[p.id]*p[key],0);
 const contents=rows.map(p=>`<div class="line cartItem">${photo(p)}
  <div><small>${p.brand}</small><b>${p.name}</b>
  <div class="quant"><button data-dec="${p.id}" aria-label="Restar una unidad de ${p.name}">${icon('minus')}</button>
  <output>${cart[p.id]}</output><button data-inc="${p.id}" aria-label="Sumar una unidad de ${p.name}" ${cart[p.id]===99?'disabled':''}>${icon('plus')}</button></div></div>
  <div class="amount"><b>${money(p.price*cart[p.id])}</b><button class="link" data-remove="${p.id}">Quitar</button></div></div>`).join('');
 display('Tu carrito',rows.length?contents+`<div class="totals"><span>Ahorrás</span>${money(sum('list')-sum('price'))}</div>
 <div class="totals total" aria-live="polite"><span>Total</span><span>${money(sum('price'))}</span></div>
 <p class="intro">Tienda de prueba · Pedidos y pagos deshabilitados.</p><button class="primary" data-close>Seguir viendo productos ${icon('arrow')}</button>`:empty('Tu carrito está vacío.'),'cart',focus);
}
function showOffer(){
 if (panel.open) panel.close();
 const offerIndex = slides.findIndex(item => item.offer);
 showSlide(offerIndex - slide);
 $('.hero').scrollIntoView({block:'start'});
 $('#explore').focus({preventScroll:true});
}
function showMenu(){
 display('Menú',`<nav aria-label="Navegación móvil"><a href="#inicio">Inicio</a><button data-offer>Promo</button><button data-filter="all">Todos los productos</button><button data-filter="creatina">Creatinas</button><button data-filter="pre">Pre-entrenos</button>
 <details><summary>Marcas</summary>${byBrand}</details><button data-dialog="compare">Comparar</button><a href="#ayuda">Ayuda</a></nav>`,'menuPanel');
}
function markSection(){
 const active=$('#ayuda').getBoundingClientRect().top < innerHeight * .69 ? 'ayuda' :
  $('#productos').getBoundingClientRect().top <= $('header').offsetHeight+16 ? 'productos':'inicio';
 $('nav a[href="#inicio"]').classList.toggle('current',active==='inicio');
 $('nav a[href="#ayuda"]').classList.toggle('current',active==='ayuda');
 $('[aria-controls="types"]').classList.toggle('current',active==='productos');
}
window.addEventListener('scroll',markSection,{passive:true});
function closeDrops(except){
 $$('.drop>button').forEach(b=>{
  if(b===except)return;
  b.setAttribute('aria-expanded','false');
  b.nextElementSibling.hidden=true;
 });
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!panel.open){
  $('.drop>[aria-expanded="true"]')?.focus();
  closeDrops();
 }
});
document.addEventListener('focusin',e=>{if(!e.target.closest('.drop'))closeDrops()});
panel.onclose=()=>{view='';previous='';query='';scheduleSlide()};
panel.addEventListener('click',e=>{
 if(e.target!==panel)return;
 const r=panel.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();
});
document.addEventListener('click',e=>{
 const b=e.target.closest('button,a');
 closeDrops(b);
 if(!b)return;
 if(b.matches('.drop>button')){
  const open=b.getAttribute('aria-expanded')==='true';
  b.setAttribute('aria-expanded',!open);
  b.nextElementSibling.hidden=open;return;
 }
 const d=b.dataset;
 if('close' in d||b.matches('a')){panel.close();return}
 if('offer' in d)showOffer();
 if(d.step)showSlide(Number(d.step));
 if(d.filter){panel.close();filter(b.closest('.marcas')&&selected===d.filter?'all':d.filter)}
 if(d.dialog)({menu:showMenu,search:showSearch,cart:showCart,compare:showCompare,saved:showSaved})[d.dialog]();
 if(d.product)showDetail(d.product);
 if(d.save){
  if(saved.has(d.save))saved.delete(d.save);else saved.add(d.save);
  update();if(view==='saved')showSaved();
 }
 const id=d.add||d.inc||d.dec||d.remove;
 if(id){
  const qty=d.remove?0:Math.min(99,(cart[id]||0)+(d.dec?-1:1));
  if(qty>0)cart[id]=qty;else delete cart[id];
  update();
  showCart((d.inc||d.dec)?`[data-${d.inc&&qty<99?'inc':'dec'}="${id}"]`:undefined);
 }
});
setPaused(paused);
filter(selected,false);
update();


if (location.hash === "#promo") showOffer();
window.addEventListener("hashchange", () => {
 if (location.hash === "#promo") showOffer();
});
