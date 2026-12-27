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
  style:['Fryzura',['Łysy','Burza loków','Koczek','Kucyk','Zakola','Irokez','Na grzybka']],
  beard:['Zarost',['Brak','Warkocze','Bródka','Wąsy','Kozia bródka','Pełna broda']],
  mood:['Mina',['Pewna siebie','Zadziorna','Znudzona','Wściekła','Wesoła','Neutralna']],
  detail:['Dodatek',['Brak','Piegi','Kolczyk','Plaster','Blizna']]
};
const attributes=['Siła','Zręczność','Żywotność'];
function initial(){
  return {
    name:'', skin:0, style:0, hair:0, beard:0, beardColor:0,
    mood:5, detail:0, cloth:0, points:[0,0,0]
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
  return `<div class="option">${arrow(-1)}<div><small>${title}</small><strong id="${key}" aria-live="polite"></strong></div>${arrow(1)}</div>`;
}
function lookOf(h) {
  const [,skin,shade]=skinColors[h.skin], [,hair,hairLight]=hairColors[h.hair];
  const [,beardColor,beardLight]=hairColors[h.beardColor];
  const [,fabric,fold,beltColor]=clothColors[h.cloth];
  return {...h,skin,shade,hair,hairLight,beardColor,beardLight,fabric,fold,beltColor};
}
function bust(h) {
  return `<svg viewBox="-61 -63 122 122" aria-hidden="true"><path d="M-56 68Q-55 44 -18 36V17H18V36Q55 44 56 68" fill="${skinColors[h.skin][1]}" stroke="#1e1110" stroke-width="4"/>${drawFace(lookOf(h))}</svg>`;
}
function makeControls() {
  $('options').innerHTML=[
    palette('skin','Kolor skóry',skinColors),
    selector('style'),palette('hair','Kolor włosów',hairColors),
    selector('beard'),palette('beardColor','Kolor zarostu',hairColors),
    selector('mood'),selector('detail'),palette('cloth','Kolor przepaski',clothColors)
  ].join('');
  $('stats').innerHTML=attributes.map((attr,i)=>{
    const btn=d=>`<button class="round" data-attr="${i}" data-step="${d}" aria-label="${attr} ${d<0?'minus':'plus'}">${d<0?'−':'+'}</button>`;
    return `<div class="stat"><svg aria-hidden="true"><use href="#${['sword','wing','heart'][i]}"/></svg><strong>${attr}</strong>
      ${btn(-1)}<output id="points${i}">0</output>${btn(1)}
      <div class="bar" id="bar${i}" style="--color:${['#c86b20','#3291ab','#bf3e29'][i]}">${'<i></i>'.repeat(BUDGET)}</div></div>`;
  }).join('');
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
function paint(){
  const {dims,weights,left,label}=proportions(hero.points);
  $('figure').innerHTML=drawBody(lookOf(hero),dims);
  $('figure').setAttribute('aria-label','Sylwetka gladiatora — '+label.toLowerCase());
  for(const key of Object.keys(choices))$(key).textContent=choices[key][1][hero[key]];
  for(const b of document.querySelectorAll('[data-tone]'))b.setAttribute('aria-pressed',+b.dataset.index===hero[b.dataset.tone]);
  $('left').textContent=left;
  for(const b of document.querySelectorAll('[data-attr]'))b.disabled=b.dataset.step>0 ? !left : !hero.points[b.dataset.attr];
  hero.points.forEach((v,i)=>{
    $('points'+i).textContent=v;
    [...$('bar'+i).children].forEach((el,j)=>el.classList.toggle('filled',j<v));
  });
  $('reset').disabled=left===BUDGET;
  $('kind').textContent=label;
  for (const [j,key] of ['cx','cy'].entries()){
    const n=weights.reduce((sum,w,i)=>sum+w*hexPoint(i)[j],0)/BUDGET;
    $('position').setAttribute(key,n);
  }
  $('position').style.visibility=left===BUDGET?'hidden':'visible';
}
function resizeName(){
  $('name').style.fontSize=hero.name.length>15?'17rem':hero.name.length>11?'21rem':'';
}
function setHero(value,id){
  hero={...value,points:value.points.slice()};
  playerId=id;
  $('name').value=hero.name;
  resizeName();
  paint();
}
$('name').addEventListener('input',e=>{hero.name=e.target.value;resizeName()});
$('name').addEventListener('focus',e=>e.target.select());
$('name').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
$('app').addEventListener('click',event=>{
  const b=event.target.closest('button');
  if(!b||b.disabled)return;
  const {tone,index,feature,step,attr,page}=b.dataset;
  if(page) {
    $('app').classList.toggle('stats-page',page==='stats');
    document.querySelectorAll('[data-page]').forEach(t=>t.setAttribute('aria-pressed',b===t));
    return;
  }
  if(tone)hero[tone]=+index;
  else if(feature) {
    const n=choices[feature][1].length;
    hero[feature]=(hero[feature]+n+Number(step))%n;
  }
  else if(attr!==undefined)hero.points[attr]+=Number(step);
  else if(b.id==='reset')hero.points=[0,0,0];
  else if(b.id==='save')return saveHero();
  else if(b.id==='list')return showSaves();
  else return;
  paint();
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
   h.points.reduce((a,b)=>a+b,0)<=BUDGET;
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
  area.replaceChildren();
  const heading=document.createElement('h2');
  heading.textContent=title;heading.id='dialogTitle';area.append(heading);
  if(info){const msg=document.createElement('p');msg.textContent=info;area.append(msg)}
  $('book').setAttribute('aria-labelledby','dialogTitle');
  if(!$('book').open)$('book').showModal();
  return area;
}
function problem(){
  dialog('Brak zapisu','Przeglądarka zablokowała zapis albo nie udało się odczytać danych. Otwórz plik w zwykłym oknie z włączonym przechowywaniem danych. Twój gladiator pozostaje w edytorze.');
}
function saveHero(){
  hero.name=hero.name.trim();
  $('name').value=hero.name;
  if(!hero.name){notify('Wpisz imię gladiatora.');$('name').focus();return}
  if(!valid(hero))return notify('Sprawdź dane postaci.');
  const list=readSaves();
  if(!list)return problem();
  const old=list.find(entry=>entry.id===playerId);
  const write=id=>{
    const fresh=readSaves();
    if(!fresh)return problem();
    const next=[{id,data:hero},...fresh.filter(row=>row.id!==id)];
    if(!storeSaves(next))return problem();
    playerId=id;
    $('book').close();
    notify('Zapisano postać „'+hero.name+'” w tej przeglądarce.');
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
    const open=action('Wczytaj',()=>{setHero(data,id);$('book').close()});
    const del=action('×',()=>{
      const area=dialog('Usuń postać','Usunąć zapis „'+data.name+'”?');
      const buttons=document.createElement('div');buttons.className='dialogActions';
      buttons.append(action('Anuluj',showSaves,'action wood'),action('Usuń',()=>{
        const fresh=readSaves();
        if(!fresh||!storeSaves(fresh.filter(row=>row.id!==id)))return problem();
        if(playerId===id)playerId=null;
        showSaves();
      },'action wood'));area.append(buttons);
    },'round');
    del.setAttribute('aria-label','Usuń zapis '+data.name);
    row.append(portrait,info,open,del);area.append(row);
  }
  area.append(action('Nowa postać',()=>{setHero(initial(),null);$('book').close()},'action wood'));
}
$('close').onclick=()=>$('book').close();
$('book').addEventListener('click',e=>{
  if(e.target!==$('book'))return;
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)$('book').close();
});
makeControls();
setHero(initial(),null);
