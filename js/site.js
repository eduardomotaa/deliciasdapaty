/* Delícias da Paty — script compartilhado por todas as páginas.
   Cada bloco só roda se a página tiver os elementos dele. */
{
const brl=v=>v.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const $=id=>document.getElementById(id);
const kgTxt=k=>String(k).replace('.',',')+' kg';
const WA='5538999763471';
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- confete ---- */
const COLORS=['#6b4a3f','#a67c52','#c9a96e','#2b2420'];
const burst=(x,y,n=14)=>{
 if(reduce||!document.body.animate)return;
 for(let i=0;i<n;i++){
  const s=document.createElement('span');s.className='cf';s.style.left=x+'px';s.style.top=y+'px';s.style.background=COLORS[i%COLORS.length];
  if(i%3===0)s.style.borderRadius='50%';
  document.body.append(s);
  const a=Math.random()*Math.PI*2,d=40+Math.random()*70;
  s.animate([{transform:'translate(-50%,-50%) rotate(0)',opacity:1},{transform:`translate(${Math.cos(a)*d-4}px,${Math.sin(a)*d+30}px) rotate(${360*Math.random()}deg)`,opacity:0}],
   {duration:700+Math.random()*300,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>s.remove();
 }
};
const burstAt=el=>{const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2)};

/* ---- chave Pix (rodapé de todas as páginas) ---- */
if($('pix'))$('pix').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText('38999763471');$('pixok').textContent='Chave Pix copiada!'}
 catch(e){$('pixok').textContent='Copie manualmente: (38) 99976-3471'}
});

/* ================= BOLOS (bolos.html) ================= */
const form=$('form');
if(form){
 const massas=[['Massa branca',70],['Massa de chocolate',75]];
 const tamanhos=[[1,'8 a 10 fatias'],[1.5,'12 a 15 fatias'],[2,'16 a 20 fatias'],[2.5,'20 a 25 fatias'],[3,'25 a 30 fatias']];
 // [nome, extra?] 1 = leva fruta, 2 = leva Nutella (consultar preço)
 const recheios=[['Ninho com Nutella',2],['Ninho trufado',0],['Beijinho trufado',0],['Brigadeiro',0],['Brigadeiro branco',0],['Prestígio',0],
  ['Quatro leites com abacaxi',1],['Leite Ninho com morango',1],['Abacaxi com coco',1],['Ameixa',1]];
 const toppers=[['Sem topper',0],['Topper simples',15],['Topo 3D',25]];
 const opt=(name,i,label,checked)=>`<label><input type="radio" name="${name}" value="${i}"${checked?' checked':''}><span>${label}</span></label>`;
 const fs=(t,body,hint)=>`<fieldset><legend>${t}</legend>${hint?`<p class="hint">${hint}</p>`:''}<div class="opts">${body}</div></fieldset>`;
 form.innerHTML=
  fs('1. Massa',massas.map(([n,p],i)=>opt('massa',i,`${n} · ${brl(p)}/kg`,i===0)).join(''))+
  fs('2. Tamanho',tamanhos.map(([k,s],i)=>opt('tam',i,`<b>${kgTxt(k)}</b>&nbsp;· ${s}<small class="tp" data-k="${k}"></small>`,i===0)).join(''))+
  fs('3. Recheio',recheios.map(([n,f],i)=>opt('rec',i,n+(f===1?' *':f===2?' **':''),i===0)).join(''),'* Recheios com fruta têm acréscimo no valor. Consultar disponibilidade das frutas.<br>** Recheios com Nutella têm acréscimo no valor. Consultar preço.')+
  fs('4. Topper',toppers.map(([n,p],i)=>opt('top',i,n+(p?` · +${brl(p)}`:''),i===0)).join(''),'Enfeite personalizado que vai em cima do bolo, feito de acordo com o modelo escolhido.');
 const total=$('total'),resumo=$('resumo'),obs=$('obs'),ok=$('ok');
 // valor do bolo "contando" até o novo número
 let shown=null,tRaf;
 const animTotal=(to,pre)=>{
  cancelAnimationFrame(tRaf);
  if(shown===null||reduce){shown=to;total.textContent=pre+brl(to);return}
  const from=shown,t0=performance.now();
  total.classList.remove('pop');void total.offsetWidth;total.classList.add('pop');
  const step=now=>{const k=Math.min(1,(now-t0)/450),v=from+(to-from)*(1-Math.pow(1-k,3));
   total.textContent=pre+brl(Math.round(v*100)/100);if(k<1)tRaf=requestAnimationFrame(step);else shown=to};
  tRaf=requestAnimationFrame(step);
 };
 let pedido='';
 const calc=()=>{
  const [k,s]=tamanhos[+form.elements.tam.value],[mn,mp]=massas[+form.elements.massa.value];
  const [rn,rf]=recheios[+form.elements.rec.value],[tn,tp]=toppers[+form.elements.top.value];
  const sum=k*mp+tp;
  form.querySelectorAll('.tp').forEach(el=>el.textContent=brl(+el.dataset.k*mp));
  const lines=[['Tamanho',`${kgTxt(k)} (${s})`],['Massa',mn],['Recheio',rn+(rf===1?' (com fruta: acréscimo a confirmar)':rf===2?' (com Nutella: consultar preço)':'')],['Topper',tn]];
  animTotal(sum,rf?'a partir de ':'');
  if($('bartotal')){$('bartotal').textContent=brl(sum);$('barinfo').textContent=`${kgTxt(k)} · `+(rf===1?'+ valor da fruta':rf===2?'+ valor da Nutella':mn.replace('Massa de ',''))}
  resumo.innerHTML=lines.map(([t,l])=>`<li><b>${t}:</b> ${l}</li>`).join('');
  pedido='Olá! Quero encomendar um bolo:\n'+lines.map(([t,l])=>`• ${t}: ${l}`).join('\n')+`\nEstimativa: ${rf?'a partir de ':''}${brl(sum)}`;
  ok.textContent='';
 };
 form.addEventListener('change',calc);calc();
 try{obs.value=localStorage.getItem('df-obs')||''}catch(e){}
 obs.addEventListener('input',()=>{try{localStorage.setItem('df-obs',obs.value)}catch(e){}});
 const fullTxt=()=>pedido+(obs.value.trim()?`\nObservações: ${obs.value.trim()}`:'');
 const bar=$('bolobar');
 // celular: a barra aparece enquanto a pessoa escolhe e some quando o resumo entra na tela
 if(bar&&'IntersectionObserver' in window){
  const vis={form:false,sum:false},summary=document.querySelector('.summary');
  bar.inert=true;
  const bio=new IntersectionObserver(es=>{es.forEach(x=>vis[x.target===form?'form':'sum']=x.isIntersecting);
   const on=vis.form&&!vis.sum;bar.classList.toggle('show',on);bar.inert=!on;document.body.classList.toggle('has-bar',on)},{rootMargin:'0px 0px -90px 0px'});
  bio.observe(form);bio.observe(summary);
 }
 ['wa','barwa'].forEach(id=>$(id)&&$(id).addEventListener('click',e=>{e.currentTarget.href=`https://wa.me/${WA}?text=`+encodeURIComponent(fullTxt());burstAt(e.currentTarget)}));
 $('copy').addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(fullTxt());ok.textContent='Pedido copiado! Agora é só colar no WhatsApp.'}
  catch(e){ok.textContent='Não foi possível copiar automaticamente. Selecione o resumo ao lado e copie.'}
 });
}

/* ================= DOCINHOS e SALGADOS ================= */
// [nome, preço, unidade ('c' = cento, 'u' = unidade), categoria, ícone]
const doces=[
 ['Brigadeiro',100,'c','Tradicionais','🍫'],['Beijinho',100,'c','Tradicionais','🥥'],['Casadinho',100,'c','Tradicionais','🍬'],
 ['Brigadeiro gourmet de ninho',120,'c','Gourmet','🥛'],['Brigadeiro gourmet de churros',120,'c','Gourmet','🥨'],['Brigadeiro gourmet de amendoim',120,'c','Gourmet','🥜'],
 ['Brigadeiro de café',120,'c','Gourmet','☕'],['Ninho',120,'c','Gourmet','🤍'],
 ['Ferrero Rocher',150,'c','Especiais','🌰'],['Ninho com Nutella',150,'c','Especiais','🍯'],['Trufas',200,'c','Especiais','💝'],
];
const salgados=[
 ['Coxinha de frango',80,'c','Fritos','🍗'],['Bolinha de queijo',80,'c','Fritos','🧀'],['Risole de presunto e queijo',80,'c','Fritos','🥟'],
 ['Risole de carne moída',80,'c','Fritos','🥟'],['Croquete de carne',80,'c','Fritos','🥖'],['Croquete de frango',80,'c','Fritos','🥖'],
 ['Croquete de calabresa',80,'c','Fritos','🥖'],['Enroladinho de salsicha',80,'c','Fritos','🌭'],['Espetinho de frango',80,'c','Fritos','🍢'],['Kibe',80,'c','Fritos','🧆'],
 ['Empada de frango',100,'c','Assados','🥧'],['Pastel assado de carne',100,'c','Assados','🥐'],
 ['Mini pizza',2.5,'u','Outros','🍕'],['Barquete',120,'c','Outros','🥗'],['Mini hambúrguer',3,'u','Outros','🍔'],
];
const all=[...doces,...salgados];
const STEP={c:.5,u:10};
const qtyTxt=(q,u)=>{
 if(u==='u')return `${q} un.`;
 const w=Math.floor(q),h=q%1?' e meio':'';
 return w===0?'meio cento':(w===1?'1 cento':`${w} centos`)+h;
};
// o pedido fica guardado no navegador, então vale entre as páginas de docinhos e salgados
let cart={};
try{cart=JSON.parse(localStorage.getItem('dp-festa')||'{}')}catch(e){}
const save=()=>{try{localStorage.setItem('dp-festa',JSON.stringify(cart))}catch(e){}};

const card=it=>{const [n,p,u,c,ic]=it,q=cart[n]||0;
 return `<article class="card${q?' on':''}" data-n="${n}"><span class="cat">${c}</span><div class="ic" aria-hidden="true">${ic}</div><h3>${n}</h3>
 <div><span class="pr">${brl(p)}</span> <span class="un">${u==='c'?'o cento':'a unidade'}</span>${u==='c'?`<div class="meio">Meio cento: ${brl(p/2)}</div>`:''}</div>
 <div class="qty"><button type="button" data-d="-1" aria-label="Tirar ${n}"${q?'':' disabled'}>−</button><output>${q?qtyTxt(q,u):'—'}</output><button type="button" class="add" data-d="1" aria-label="Adicionar ${n}">+</button></div></article>`};

const sections=[[doces,'doces','fdoces'],[salgados,'sal','fsal']].filter(s=>$(s[1]));
const filt={doces:'Todos',sal:'Todos'};
const draw=(list,gid,fid)=>{
 const cats=['Todos',...new Set(list.map(i=>i[3]))];
 $(fid).innerHTML=cats.map(c=>`<button type="button" class="fchip" aria-pressed="${filt[gid]===c}" data-c="${c}">${c}<small>${c==='Todos'?list.length:list.filter(i=>i[3]===c).length}</small></button>`).join('');
 $(gid).innerHTML=list.filter(i=>filt[gid]==='Todos'||i[3]===filt[gid]).map(card).join('');
 $(gid).querySelectorAll('.card').forEach((c,i)=>c.style.animationDelay=(i%8)*45+'ms');
};
const cartEl=$('cart');
const lines=()=>all.filter(i=>cart[i[0]]).map(([n,p,u])=>[n,qtyTxt(cart[n],u),cart[n]*p]);
const drawCart=()=>{
 if(!cartEl)return;
 const l=lines(),sum=l.reduce((a,x)=>a+x[2],0),cartList=$('cartlist'),cartSee=$('cartsee');
 cartEl.classList.toggle('show',l.length>0);document.body.classList.toggle('has-cart',l.length>0);
 cartEl.inert=!l.length;
 $('cartcount').textContent=`${l.length} ${l.length===1?'item':'itens'} no pedido da festa`;
 $('carttotal').textContent=brl(sum);
 cartList.innerHTML=l.map(([n,q,s])=>`<li><span>${q} · ${n}</span><b>${brl(s)}</b></li>`).join('');
 if(!l.length){cartList.hidden=true;cartSee.setAttribute('aria-expanded','false');cartSee.textContent='Ver itens'}
};
for(const [list,gid,fid] of sections){
 draw(list,gid,fid);
 $(fid).addEventListener('click',e=>{const b=e.target.closest('.fchip');if(!b)return;filt[gid]=b.dataset.c;draw(list,gid,fid)});
 $(gid).addEventListener('click',e=>{
  const b=e.target.closest('.qty button');if(!b)return;
  const el=b.closest('.card'),n=el.dataset.n,it=all.find(i=>i[0]===n),u=it[2];
  const q=Math.max(0,(cart[n]||0)+ +b.dataset.d*STEP[u]);
  if(q)cart[n]=q;else delete cart[n];
  save();
  el.classList.toggle('on',q>0);el.querySelector('output').textContent=q?qtyTxt(q,u):'—';
  el.querySelector('[data-d="-1"]').disabled=!q;
  el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');
  if(+b.dataset.d>0)burstAt(b);
  drawCart();
 });
}
if(cartEl){
 const cartList=$('cartlist'),cartSee=$('cartsee');
 cartSee.addEventListener('click',()=>{const open=cartList.hidden;cartList.hidden=!open;cartSee.setAttribute('aria-expanded',open);cartSee.textContent=open?'Fechar':'Ver itens'});
 $('cartclear').addEventListener('click',()=>{cart={};save();for(const s of sections)draw(...s);drawCart()});
 $('cartwa').addEventListener('click',e=>{
  const l=lines(),sum=l.reduce((a,x)=>a+x[2],0);
  const txt='Olá! Quero encomendar para a festa:\n'+l.map(([n,q,s])=>`• ${q} de ${n} — ${brl(s)}`).join('\n')+`\nTotal: ${brl(sum)}\nData da festa: `;
  e.currentTarget.href=`https://wa.me/${WA}?text=`+encodeURIComponent(txt);burstAt(e.currentTarget);
 });
 drawCart();
}

/* ================= CARROSSÉIS DE FOTOS ================= */
document.querySelectorAll('.car').forEach((car,ci)=>{
 const track=car.querySelector('.track'),slides=[...track.children],dots=car.querySelector('.dots');
 dots.innerHTML=slides.map((_,i)=>`<button type="button" aria-label="Foto ${i+1} de ${slides.length}"></button>`).join('');
 const db=[...dots.children];
 const idx=()=>Math.round(track.scrollLeft/track.clientWidth);
 const go=i=>{i=(i+slides.length)%slides.length;track.scrollTo({left:i*track.clientWidth,behavior:reduce?'auto':'smooth'})};
 let count=null;
 if(car.classList.contains('mini')){count=document.createElement('span');count.className='count';count.setAttribute('aria-hidden','true');car.append(count)}
 const mark=()=>{const c=idx();db.forEach((b,i)=>b.setAttribute('aria-current',i===c));if(count)count.textContent=`${c+1} / ${slides.length}`};
 let raf;track.addEventListener('scroll',()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(mark)},{passive:true});
 mark();
 let hold=0,visible=false;
 const pause=()=>{hold=Date.now()+9000};
 car.querySelector('.prev').addEventListener('click',()=>{pause();go(idx()-1)});
 car.querySelector('.next').addEventListener('click',()=>{pause();go(idx()+1)});
 dots.addEventListener('click',e=>{const i=db.indexOf(e.target.closest('button'));if(i>=0){pause();go(i)}});
 ['pointerdown','touchstart','wheel','focusin'].forEach(ev=>car.addEventListener(ev,pause,{passive:true}));
 track.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();pause();go(idx()+1)}if(e.key==='ArrowLeft'){e.preventDefault();pause();go(idx()-1)}});
 // só passa sozinho quando está na tela, para não puxar fotos à toa
 if('IntersectionObserver' in window)new IntersectionObserver(es=>{visible=es[0].isIntersecting}).observe(car);else visible=true;
 if(!reduce)setTimeout(()=>setInterval(()=>{if(visible&&Date.now()>hold&&!document.hidden)go(idx()+1)},4500),ci*700);
});

/* ================= APARECER AO ROLAR ================= */
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.12});
 document.querySelectorAll('.steps li,.summary,h2,.aviso,.sec-k,.cats>.cat,.more a').forEach(el=>{el.classList.add('reveal');io.observe(el)});
 // cartões de docinhos e salgados aparecem em sequência ao rolar
 if(!reduce){
  const cio=new IntersectionObserver(es=>es.forEach(x=>{if(!x.isIntersecting)return;const c=x.target;
   c.style.transitionDelay=(+c.dataset.i%4)*90+'ms';c.classList.add('in');cio.unobserve(c);
   c.addEventListener('transitionend',()=>{c.classList.remove('rv','in');c.style.transitionDelay=''},{once:true})}),{threshold:.15});
  document.querySelectorAll('.cards').forEach(g=>[...g.children].forEach((c,i)=>{c.dataset.i=i;c.classList.add('rv');cio.observe(c)}));
 }
}

/* ================= BARRA DE PROGRESSO ================= */
if($('progress')){
 const bar=$('progress');let pr;
 const upd=()=>{const h=document.documentElement,max=h.scrollHeight-h.clientHeight;bar.style.transform=`scaleX(${max>0?h.scrollTop/max:0})`};
 addEventListener('scroll',()=>{cancelAnimationFrame(pr);pr=requestAnimationFrame(upd)},{passive:true});upd();
}
}
