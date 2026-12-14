const language = document.documentElement.lang;
const picker = document.querySelector('.language');
const trigger = picker.querySelector('summary');
const choices = [...picker.querySelectorAll('a')];
function syncLinks(){
 for(const link of choices) link.hash=location.hash;
}
syncLinks();
addEventListener('hashchange',syncLinks);
addEventListener('pageshow',()=>{picker.open=false;syncLinks()});
for(const event of ['click','focusin']){
 document.addEventListener(event,e=>{if(!picker.contains(e.target))picker.open=false});
}
picker.addEventListener('keydown',e=>{
 if(e.key==='Escape' && picker.open){
  picker.open=false;
  trigger.focus();
 }
 if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
  e.preventDefault();
  picker.open=true;
  const index=choices.indexOf(document.activeElement);
  const next=e.key==='Home'?0:e.key==='End'?choices.length-1:
   e.key==='ArrowDown'?(index+1)%choices.length:index<=0?choices.length-1:index-1;
  requestAnimationFrame(()=>choices[next].focus());
 }
});
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const field = document.querySelector('.field');
const canvas = field.querySelector('canvas'), ctx = canvas.getContext('2d');
const panels = [...field.querySelectorAll('pre')];
let w,h,last=-100,clock=0,active=false,px=-500,py=-500;
const glyphs='  ·.:+×≡░▒▓';
const atlas=document.createElement('canvas');
function resize(){
  w=field.clientWidth;h=field.clientHeight;
  const d=Math.min(2,devicePixelRatio);
  canvas.width=w*d; canvas.height=h*d;ctx.setTransform(d,0,0,d,0,0);
  atlas.width=16*glyphs.length*2;atlas.height=32;
  const g=atlas.getContext('2d');
  g.font='24px Consolas, monospace';g.fillStyle='white';
  [...glyphs].forEach((ch,i)=>g.fillText(ch,i*32,25));
  if(reduced)draw(4);
}
const tasks=[
 ['SHOP / AUDIT','scan sklep.demo',['menu','produkty','linki','dostawa'],['OK','OK','404','OK']],
 ['FLOW / N8N','run zapytanie',['formularz','klasyfikacja','arkusz','telegram'],['IN','AI','OK','OK']]
];
if(language==='en'){
 tasks[0].splice(1,2,'scan shop.example',['menu','products','links','shipping']);
 tasks[1].splice(1,2,'run inquiry',['form','category','sheet','telegram']);
}else if(language==='uk'){
 tasks[0].splice(1,2,'scan shop.example',['меню','товари','посилання','доставка']);
 tasks[1].splice(1,2,'run запит',['форма','категорія','таблиця','telegram']);
}
const stateText={pl:['  w toku…','✓ gotowe'],uk:['  обробка…','✓ готово'],en:['  running…','✓ done']};
function terminal(i,t){
 const [title,cmd,rows,status]=tasks[i],k=(t+i*3.1)%9;
 const p=Math.min(1,Math.max(0,(k-1)/5)),n=Math.floor(p*14);
 const text=['+-- '+title+' --------+','> '+cmd.slice(0,Math.floor(k*18))+(k<1?'_':''),'['+'#'.repeat(n)+'·'.repeat(14-n)+'] '+Math.round(p*100)+'%'];
 rows.forEach((v,j)=>text.push('0'+(j+1)+' '+v.padEnd(14,'.')+' '+(p>=(j+1)/4?status[j]:'..')));
 text.push(stateText[language][Number(p===1)]);
 const value=text.join('\n');
 if(panels[i].textContent!==value)panels[i].textContent=value;
}
function draw(t){
 ctx.clearRect(0,0,w,h);
 const step=w<650?12:15;
 for(let x=0;x<w;x+=step){
  const u=x/w, wave=h*(.51+.16*Math.sin(u*7+t*.62)+.07*Math.sin(u*15-t*.5));
  const edge=Math.min(1,Math.abs(u-.5)*2.9);
  for(let y=0;y<h;y+=step){
   const v=y/h,dy=(y-wave)/h;
   const glow=Math.max(0,1-Math.hypot(x-px,y-py)/165);
   const stripe=.5+.5*Math.cos(dy*33+Math.sin(x*.014+t*.42)*2+t*.38);
   const amp=(.24+.76*stripe)*Math.exp(-dy*dy*8);
   const peak=Math.max(edge*edge,Math.pow(Math.abs(v-.5)*2,3));
   const a=Math.min(1,amp*.91+glow*.76);
   const idx=Math.floor(1.9+a*8.9);
   if(idx<2)continue;
   ctx.globalAlpha=Math.min(.74,(.14+.43*a)*peak+.33*glow*edge);
   ctx.drawImage(atlas,idx*32,0,32,32,x,y,16,16);
  }
 }
 terminal(0,t);terminal(1,t);
}
function tick(now){
 if(!active)return;
 if(now-last>42){
  clock+=Math.min(.08,(now-last)/1000);last=now;
  draw(clock);
 }
 requestAnimationFrame(tick);
}
resize();addEventListener('resize',resize);
if(!reduced){
 new IntersectionObserver(([e])=>{
  if(e.isIntersecting&&!active){active=true;requestAnimationFrame(tick)}
  else if(!e.isIntersecting)active=false;
 }).observe(field);
 document.addEventListener('pointermove',e=>{
  if(!active)return;
  const rect=field.getBoundingClientRect();px=e.clientX-rect.x;py=e.clientY-rect.y;
 });
 document.documentElement.addEventListener('pointerleave',()=>px=-500);
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('playing',e.isIntersecting)),{threshold:.18});
 document.querySelectorAll('.demo').forEach(el=>observer.observe(el));
}

