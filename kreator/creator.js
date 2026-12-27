'use strict';
const $ = id => document.getElementById(id);
const skinColors = [
  ['Jasna','#ffbe87','#e88659'],['Brzoskwiniowa','#ffab65','#d97544'],
  ['Opalona','#f28b5b','#cc5a37'],['Miedziana','#bb6038','#85381f'],
  ['Ciemna','#804532','#56271c'],['Niebieska','#7592c3','#506795'],
  ['Oliwkowa','#b7b052','#888334'],['Fioletowa','#ba87bf','#9664a3']
];
const hairColors = [
  ['Czerń','#251d29','#554456'],['Brąz','#713c28','#ac6642'],
  ['Rudy','#dc4b13','#ff8a2e'],['Blond','#ffc65e','#ffeb9e'],
  ['Siwy','#fff0c1','#fffdf3'],['Granat','#233749','#455771'],
  ['Bordo','#98283a','#e15752'],['Zieleń','#346453','#5b9d79']
];
const clothColors = [
  ['Karmazyn','#b53532','#982429','#62201d'],['Miód','#f2ab36','#be7120','#763b1b'],
  ['Zieleń','#47884b','#337044','#25472d'],['Turkus','#269c9b','#177579','#104956'],
  ['Błękit','#3878c5','#274f98','#1c325b'],['Purpura','#85459e','#663481','#46235b'],
  ['Grafit','#47444d','#322f39','#231f2b'],['Kość słoniowa','#fff0c1','#e6c590','#a07343']
];
const choices = {
  style:['Fryzura',['Łysy','Burza loków','Koczek','Kucyk','Zakola','Irokez','Na grzybka','Wicher','Dwa koczki']],
  beard:['Zarost',['Brak','Warkocze','Bródka','Wąsy','Kozia bródka','Pełna broda','Bokobrody','Podkręcone wąsy']],
  mood:['Mina',['Pewna siebie','Zadziorna','Znudzona','Wściekła','Wesoła','Neutralna','Zaskoczona','Szydercza']],
  detail:['Dodatek',['Brak','Piegi','Kolczyk','Plaster','Blizna','Przepaska na oko','Barwy wojenne']]
};
const attributes=['Siła','Zręczność','Żywotność'];
function initial(){
  return {
    name:'', skin:0, style:0, hair:0, beard:0, beardColor:0,
    mood:5, detail:0, cloth:0, points:[0,0,0], skills:[0,0,0,0,0]
  };
}
let hero=initial(), playerId=null;
let noticeTimer;
function notify(msg) {
  clearTimeout(noticeTimer);
  $('message').textContent=msg;
  $('message').hidden=false;
  noticeTimer=setTimeout(()=>$('message').hidden=true,2900);
}
function palette(key,label,list) {
  return `<div class="palette"><span>${label}</span><div class="swatches" role="group" aria-label="${label}">`+
    list.map(([name,color],index)=>`<button data-tone="${key}" data-index="${index}" style="--swatch:${color}" aria-label="${name}" title="${name}"></button>`).join('')+'</div></div>';
}
function selector(key) {
  const title=choices[key][0];
  const arrow=(direction)=>`<button class="round" data-feature="${key}" data-step="${direction}"
   aria-label="${title} — ${direction<0?'wstecz':'dalej'}"><svg viewBox="0 0 24 24" aria-hidden="true">
   <path transform="translate(12 12) scale(${direction} 1)" d="M-5 -8L6 0L-5 8Z" fill="currentColor" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/></svg></button>`;
  return `<div class="option">${arrow(-1)}<button class="pick" data-pick="${key}" aria-haspopup="dialog" title="Pokaż wszystkie warianty">
    <small>${title} <svg aria-hidden="true"><use href="#tiles"/></svg></small>
    <strong id="${key}" aria-live="polite"></strong></button>${arrow(1)}</div>`;
}
function lookOf(h) {
  const [,skin,shade]=skinColors[h.skin], [,hair,hairLight]=hairColors[h.hair];
  const [,beardColor,beardLight]=hairColors[h.beardColor];
  const [,fabric,fold,beltColor]=clothColors[h.cloth];
  return {...h,skin,shade,hair,hairLight,beardColor,beardLight,fabric,fold,beltColor};
}
// Jeden rysunek głowy w kreatorze, przeglądzie wariantów i na liście zapisów.
function portraitFrame(h) {
  const x = [3,7].includes(h.style) ? -19 : h.style===1 ? -11 : 0;
  const wide = [1,3,7,8].includes(h.style);
  const size = h.beard===1 ? 224 : wide ? 201 : [2,5].includes(h.style) ? 160 : 140;
  const y = h.beard===1 ? 16 : 0;
  return {x,y,size};
}
function bust(h) {
  const {x,y,size}=portraitFrame(h);
  const look=lookOf(h);
  return `<svg viewBox="${x-size/2} ${y-size/2} ${size} ${size}" aria-hidden="true">
    <path d="M-78 133V85Q-80 54 -17 40V18H17V40Q80 54 78 85V133" fill="${look.skin}" stroke="#1e1110" stroke-width="4"/>
    ${drawFace(look)}</svg>`;
}
function showVariants(key){
  const [title,names]=choices[key];
  const area=dialog(title);
  $('book').classList.add('variants');
  const grid=document.createElement('div');
  grid.className='variantGrid';
  names.forEach((name,index)=>{
    const choice=action(name,()=>{
      edit(next=>next[key]=index);
      $('book').close();
    },'sample');
    choice.setAttribute('aria-pressed',hero[key]===index);
    const icon=document.createElement('span');
    icon.className='portrait';
    icon.innerHTML=bust({...hero,[key]:index});
    choice.prepend(icon);
    grid.append(choice);
  });
  area.append(grid);
  grid.querySelector('[aria-pressed=true]').focus({preventScroll:true});
}
function makeControls() {
  $('options').innerHTML=[
    palette('skin','Kolor skóry',skinColors),
    selector('style'),palette('hair','Kolor włosów',hairColors),
    selector('beard'),palette('beardColor','Kolor zarostu',hairColors),
    selector('mood'),selector('detail'),palette('cloth','Kolor przepaski',clothColors)
  ].join('');
  const rows=(key,names,icons,colors,size,notes=[])=>names.map((attr,i)=>{
    const btn=d=>`<button class="round" data-${key}="${i}" data-step="${d}" aria-label="${attr} ${d<0?'minus':'plus'}">${d<0?'−':'+'}</button>`;
    return `<div class="stat"><svg aria-hidden="true"><use href="#${icons[i]}"/></svg><strong>${attr}${notes[i]?`<small>${notes[i]}</small>`:''}</strong>
      ${btn(-1)}<output id="${key}Value${i}">0</output>${btn(1)}
      <div class="bar" id="${key}Bar${i}" style="--color:${colors[i]};--size:${size}">${'<i></i>'.repeat(size)}</div></div>`;
  }).join('');
  $('stats').innerHTML=rows('attr',attributes,['sword','wing','heart'],['#c86b20','#3291ab','#bf3e29'],BUDGET);
  $('skills').innerHTML=rows('skill',Walka.skills,['i-normal','i-block','i-taunt','i-bolt','i-fire'],
    ['#c86b20','#4f7fa8','#b0487a','#d79a1c','#8a55a8'],Walka.SKILL_BUDGET,
    ['celność ciosów','trudniej cię trafić','prowokacje i tłum','energia i odpoczynek','mikstura 1, ogień 2, leczenie 4']);
  // Sześciokąt pokazuje proporcje. Punkty przyznaje wyłącznie gracz.
  const markers=['#e78a21','#b96548','#3baccd','#9677c2','#db3824','#a83617'];
  $('hex').innerHTML=`<svg viewBox="-52 -52 104 104">
    <path d="M0 -43L37 -21.5V21.5L0 43L-37 21.5V-21.5Z" fill="#edb866" stroke="#75421c" stroke-width="2.7"/>
    <path d="M0 -43V43M-37 -21.5L37 21.5M-37 21.5L37 -21.5" stroke="#a96228" stroke-width="1.7"/>
    ${markers.map((c,i)=>{
      const [x,y]=hexPoint(i);
      return `<circle cx="${x}" cy="${y}" r="5" fill="${c}" stroke="#56270e" stroke-width="1.8"/>`;
    }).join('')}
    <circle id="position" r="7" fill="#fffadc" stroke="#4a190e" stroke-width="3"/>
  </svg>`;
}
function hexPoint(n){return n>5?[0,0]:[43*Math.sin(Math.PI*n/3),-43*Math.cos(Math.PI*n/3)]}
const shapeNotes={
  Nowicjusz:'Rozdaj punkty, aby zmienić sylwetkę.',
  Kulturysta:'Szerokie barki i mocne ramiona.',
  Atleta:'Mocne barki i wąska talia.',
  Akrobata:'Długie nogi i smukła talia.',
  Zapaśnik:'Szeroki pas i silne nogi.',
  Osiłek:'Masywny tułów i krótsze nogi.',
  Siłacz:'Potężne barki i grube ramiona.',
  Wszechstronny:'Równomierna budowa ciała.',
  Mieszana:'Połączenie kilku typów budowy.'
};
let zoomed=false, armored=false;
let visibleDims, frameRequest;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function renderFigure(dims,animate){
  cancelAnimationFrame(frameRequest);
  const look=lookOf(hero);
  const figure=$('figure'), closeup=$('closeup');
  $('zoom').setAttribute('aria-pressed',zoomed);
  $('armor').setAttribute('aria-pressed',armored);
  $('zoom').querySelector('span').textContent=zoomed?'Pokaż sylwetkę':'Powiększ twarz';
  $('armor').querySelector('span').textContent=armored?'Zdejmij zbroję':'Przymierz zbroję';
  closeup.hidden=!zoomed;
  figure.style.display=zoomed?'none':'';
  if(zoomed){
    const {x,y,size}=portraitFrame(hero);
    const head=490-dims[0]+40;
    closeup.innerHTML=`<svg viewBox="${x-size/2} ${head+y-size/2} ${size} ${size}" aria-hidden="true">${drawBody(look,dims,armored)}</svg>`;
    visibleDims=dims;
    return;
  }
  closeup.replaceChildren();
  const draw=values=>{
    visibleDims=values;
    // Zachowaj fazę oddechu i mrugania przy kolejnych zmianach rysunku.
    const tick=performance.now();
    figure.style.setProperty('--breath-delay',-(tick%3000)+'ms');
    figure.style.setProperty('--blink-delay',-(tick%4400)+'ms');
    figure.innerHTML=drawBody(look,values,armored);
  };
  if(!animate||!visibleDims||reducedMotion.matches)return draw(dims);
  const from=visibleDims, start=performance.now();
  function step(now){
    const t=Math.max(0,Math.min(1,(now-start)/190));
    if(t===1)return draw(dims);
    draw(dims.map((n,i)=>n+(from[i]-n)*(1-t)**3));
    frameRequest=requestAnimationFrame(step);
  }
  frameRequest=requestAnimationFrame(step);
}
let pool='points';
const total=list=>list.reduce((a,b)=>a+b,0);
const freeSkills=()=>Walka.SKILL_BUDGET-total(hero.skills);
function paint(animate=false){
  const {dims,weights,left,label}=proportions(hero.points), skillsLeft=freeSkills();
  renderFigure(dims,animate);
  $('figure').setAttribute('aria-label','Sylwetka gladiatora — '+label.toLowerCase()+(armored?', w zbroi':''));
  for(const key of Object.keys(choices)){
    const title=choices[key][1][hero[key]];
    $(key).textContent=title;
    $(key).classList.toggle('long',title.length>14);
  }
  for(const b of document.querySelectorAll('[data-tone]'))b.setAttribute('aria-pressed',+b.dataset.index===hero[b.dataset.tone]);
  const body=pool==='points';
  $('left').textContent=body?left:skillsLeft;
  for(const [key,values,free] of [['attr',hero.points,left],['skill',hero.skills,skillsLeft]]){
    for(const b of document.querySelectorAll(`[data-${key}]`))b.disabled=b.dataset.step>0 ? !free : !values[b.dataset[key]];
    values.forEach((v,i)=>{
      $(key+'Value'+i).textContent=v;
      [...$(key+'Bar'+i).children].forEach((el,j)=>el.classList.toggle('filled',j<v));
    });
  }
  for(const b of document.querySelectorAll('[data-pool]')){
    const free=b.dataset.pool==='points'?left:skillsLeft;
    b.setAttribute('aria-pressed',b.dataset.pool===pool);
    b.querySelector('i').textContent=free||'';
  }
  $('stats').hidden=$('shape').hidden=!body;
  $('skills').hidden=body;
  $('reset').disabled=body ? left===BUDGET : skillsLeft===Walka.SKILL_BUDGET;
  $('shapeTitle').textContent=left&&left!==BUDGET?'Kierunek rozwoju':'Sylwetka';
  $('kind').textContent=label;
  $('shapeNote').textContent=shapeNotes[label];
  for (const [j,key] of ['cx','cy'].entries()){
    const n=weights.reduce((sum,w,i)=>sum+w*hexPoint(i)[j],0)/BUDGET;
    $('position').setAttribute(key,n);
  }
  $('position').style.visibility=left===BUDGET?'hidden':'visible';
  if($('name').value!==hero.name){$('name').value=hero.name;resizeName()}
  updateHistory();
}
function resizeName(){
  const field=$('name');
  field.style.fontSize='';
  if(!field.value)return;
  const css=getComputedStyle(field);
  const width=field.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
  const ctx=resizeName.ctx??=document.createElement('canvas').getContext('2d');
  ctx.font=css.fontWeight+' '+css.fontSize+' '+css.fontFamily;
  const needed=ctx.measureText(field.value).width;
  if(needed>width-4)field.style.fontSize=Math.max(10,parseFloat(css.fontSize)*(width-4)/needed)+'px';
}
window.addEventListener('resize',resizeName);
document.fonts.ready.then(resizeName);

// Historia edycji tej postaci. Zbliżenie i przymiarka nie modyfikują zapisu.
const past=[],future=[];
const snapshot=h=>({...h,points:h.points.slice(),skills:h.skills.slice()});
const sameHero=(a,b)=>Object.keys(initial()).every(k=>Array.isArray(a[k])
  ? a[k].every((v,i)=>v===b[k][i]) : a[k]===b[k]);
let savedHero=initial(),nameAtFocus;
function updateHistory(){
  $('undo').disabled=!past.length;
  $('redo').disabled=!future.length;
}
function remember(previous){
  past.push(previous);
  if(past.length>80)past.shift();
  future.length=0;
  updateHistory();
}
function apply(next){
  const statsChange=next.points.some((v,i)=>v!==hero.points[i]);
  if(statsChange)zoomed=false;
  hero=next;
  paint(statsChange);
}
function edit(mutate){
  const next=snapshot(hero);
  mutate(next);
  if(sameHero(next,hero))return;
  remember(hero);
  apply(next);
}
function travel(from,to){
  if(!from.length)return;
  to.push(hero);
  apply(from.pop());
}
function setHero(value,id){
  hero=snapshot(value);
  savedHero=snapshot(value);
  playerId=id;
  past.length=future.length=0;
  zoomed=armored=false;
  paint();
}
function switchHero(data,id){
  function proceed(){setHero(data,id);$('book').close()}
  if(sameHero(hero,savedHero))return proceed();
  const area=dialog('Niezapisane zmiany','Porzucić zmiany w edytowanej postaci?');
  const buttons=document.createElement('div');
  buttons.className='dialogActions';
  buttons.append(action('Wróć',()=>$('book').close(),'action wood'),action('Porzuć zmiany',proceed,'action wood'));
  area.append(buttons);
}
// Jedno wpisanie imienia odpowiada jednemu krokowi historii.
$('name').addEventListener('input',e=>{
  hero.name=e.target.value;
  $('undo').disabled=!past.length && hero.name===nameAtFocus;
  resizeName();
});
$('name').addEventListener('focus',e=>{nameAtFocus=hero.name;e.target.select()});
$('name').addEventListener('blur',()=>{
  if(nameAtFocus!==hero.name)remember({...hero,name:nameAtFocus});
  else updateHistory();
});
$('name').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
document.addEventListener('keydown',e=>{
  if(document.body.classList.contains('fighting')||$('book').open||e.target===$('name')||e.altKey||!(e.ctrlKey||e.metaKey))return;
  const key=e.key.toLowerCase();
  if(key!=='z'&&key!=='y')return;
  e.preventDefault();
  if(key==='y'||e.shiftKey)travel(future,past);
  else travel(past,future);
});
$('app').addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(!b||b.disabled)return;
  $('message').hidden=true;
  const {tone,index,feature,step,attr,skill,page,pick}=b.dataset;
  if(page) {
    $('app').classList.toggle('stats-page',page==='stats');
    document.querySelectorAll('[data-page]').forEach(t=>t.setAttribute('aria-pressed',b===t));
    if(page==='stats'&&zoomed){zoomed=false;paint()}
    return;
  }
  if(b.dataset.pool){pool=b.dataset.pool;return paint()}
  if(pick)return showVariants(pick);
  if(tone)return edit(next=>next[tone]=+index);
  if(feature){
    const n=choices[feature][1].length;
    return edit(next=>next[feature]=(hero[feature]+n+Number(step))%n);
  }
  if(attr!==undefined)return edit(next=>next.points[attr]+=Number(step));
  if(skill!==undefined)return edit(next=>next.skills[skill]+=Number(step));
  switch(b.id){
    case 'reset':return edit(next=>next[pool]=next[pool].map(()=>0));
    case 'zoom':zoomed=!zoomed;return paint();
    case 'armor':armored=!armored;zoomed=false;return paint();
    case 'undo':return travel(past,future);
    case 'redo':return travel(future,past);
    case 'save':return saveHero();
    case 'fight':return toArena();
    case 'list':return showSaves();
  }
});

// Zapis w przeglądarce. Odczytujemy wyłącznie nazwy, indeksy z list i legalne rozkłady punktów.
const storageKey='gladiatorzy.creator.v1';
function valid(h) {
  const validIndex=(v,list)=>Number.isInteger(v)&&v>=0&&v<list.length;
  return h && typeof h.name==='string' && h.name.length<=20 && h.name.trim().length>0 &&
   validIndex(h.skin,skinColors)&&validIndex(h.hair,hairColors)&&
   validIndex(h.beardColor,hairColors)&&validIndex(h.cloth,clothColors)&&
   Object.keys(choices).every(key=>validIndex(h[key],choices[key][1]))&&
   Array.isArray(h.points)&&h.points.length===3&&h.points.every(p=>Number.isInteger(p)&&p>=0)&&
   total(h.points)<=BUDGET&&
   Array.isArray(h.skills)&&h.skills.length===Walka.skills.length&&h.skills.every(p=>Number.isInteger(p)&&p>=0)&&
   total(h.skills)<=Walka.SKILL_BUDGET;
}
function readSaves(){
  try{
    const list=JSON.parse(localStorage.getItem(storageKey)??'[]');
    if(!Array.isArray(list))return null;
    // W pierwszej wersji zarost miał zawsze kolor włosów, a przepaska była czerwona.
    for(const row of list){
      if(!row || typeof row.id!=='string' || !row.data)return null;
      row.data.beardColor ??= row.data.hair;
      row.data.cloth ??= 0;
      // Zapisy sprzed dodania walki dostają pięć nowych cech z punktami do rozdania.
      row.data.skills ??= [0,0,0,0,0];
      if(!valid(row.data))return null;
    }
    return list;
  }catch{}
  return null;
}
function storeSaves(list){
  try{localStorage.setItem(storageKey,JSON.stringify(list));return true}
  catch{return false}
}
function action(text,fn,style='wood'){
  const b=document.createElement('button');
  b.className=style;b.textContent=text;b.addEventListener('click',fn);
  return b;
}
function dialog(title,info){
  const area=$('content');
  $('book').classList.remove('variants');
  area.replaceChildren();
  const heading=document.createElement('h2');
  heading.textContent=title;heading.id='dialogTitle';area.append(heading);
  if(info){const msg=document.createElement('p');msg.textContent=info;area.append(msg)}
  $('book').setAttribute('aria-labelledby','dialogTitle');
  if(!$('book').open)$('book').showModal();
  $('book').scrollTop=0;
  return area;
}
function problem(){
  dialog('Brak zapisu','Przeglądarka zablokowała zapis albo nie udało się odczytać danych. Otwórz plik w zwykłym oknie z włączonym przechowywaniem danych. Twój gladiator pozostaje w edytorze.');
}
// Po stworzeniu postaci gracz trafia od razu na arenę. Zapis następuje po drodze.
function toArena(){
  if(!hero.name.trim())return saveHero();
  const free=BUDGET-total(hero.points)+freeSkills();
  const go=()=>{
    if(playerId&&sameHero(hero,savedHero))return enterArena(hero);
    saveHero(()=>enterArena(hero));
  };
  if(!free)return go();
  const area=dialog('Wolne punkty',`Masz jeszcze ${free} ${free===1?'punkt':free%10>1&&free%10<5&&(free<12||free>14)?'punkty':'punktów'} do rozdania. Rywal nie poczeka, aż urośniesz.`);
  const buttons=document.createElement('div');buttons.className='dialogActions';
  buttons.append(action('Rozdaj punkty',()=>{
    $('book').close();
    pool=total(hero.points)<BUDGET?'points':'skills';
    document.querySelector('[data-page=stats]').click();
    paint();
  },'action wood'),action('Walcz mimo to',()=>{$('book').close();go()},'action save'));
  area.append(buttons);
}
function saveHero(then){
  if(hero.name!==hero.name.trim())edit(next=>next.name=hero.name.trim());
  if(!hero.name){notify('Wpisz imię gladiatora.');$('name').focus();return}
  if(!valid(hero))return notify('Sprawdź dane postaci.');
  // Zablokowana pamięć przeglądarki nie może zatrzymać walki.
  const failed=()=>{
    if(!then)return problem();
    $('book').close();then();notify('Nie udało się zapisać postaci. Walczysz bez zapisu.');
  };
  const list=readSaves();
  if(!list)return failed();
  const old=list.find(entry=>entry.id===playerId);
  const write=id=>{
    const fresh=readSaves();
    if(!fresh)return failed();
    const next=[{id,data:hero},...fresh.filter(row=>row.id!==id)];
    if(!storeSaves(next))return failed();
    playerId=id;
    savedHero=snapshot(hero);
    $('book').close();
    if(then)return then();
    notify('Zapisano postać „'+hero.name+'”.');
  };
  const create=()=>write(Date.now().toString(36)+Math.random().toString(36).slice(2,8));
  if(!old)return create();
  const area=dialog('Zapis postaci','Zaktualizować postać „'+old.data.name+'” czy zapisać osobną kopię?');
  const buttons=document.createElement('div');buttons.className='dialogActions';
  buttons.append(action('Zapisz kopię',create,'action wood'),action('Aktualizuj',()=>write(old.id),'action save'));area.append(buttons);
}
function showSaves(){
  const list=readSaves();
  if(!list)return problem();
  const area=dialog('Moje postacie',list.length?'':'Tu pojawią się gladiatorzy zapisani w tej przeglądarce.');
  for(const {data,id} of list){
    const row=document.createElement('div');row.className='slot';
    const portrait=document.createElement('div');portrait.className='portrait';portrait.innerHTML=bust(data);
    const info=document.createElement('div');info.className='data';
    const name=document.createElement('strong');name.textContent=data.name;
    const desc=document.createElement('small');desc.textContent=proportions(data.points).label+' · '+data.points.join(' / ');
    desc.title=attributes.join(' / ');info.append(name,desc);
    const open=action('Wczytaj',()=>switchHero(data,id));
    const del=action('×',()=>{
      const area=dialog('Usuń postać','Usunąć zapis „'+data.name+'”?');
      const buttons=document.createElement('div');buttons.className='dialogActions';
      buttons.append(action('Anuluj',showSaves,'action wood'),action('Usuń',()=>{
        const fresh=readSaves();
        if(!fresh||!storeSaves(fresh.filter(row=>row.id!==id)))return problem();
        if(playerId===id){playerId=null;savedHero=initial()}
        showSaves();
      },'action wood'));area.append(buttons);
    },'round');
    del.setAttribute('aria-label','Usuń zapis '+data.name);
    row.append(portrait,info,open,del);area.append(row);
  }
  area.append(action('Nowa postać',()=>switchHero(initial(),null),'action wood'));
}
$('close').onclick=()=>$('book').close();
$('book').addEventListener('click',e=>{
  if(e.target!==$('book'))return;
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('book').close();
});
makeControls();
setHero(initial(),null);
