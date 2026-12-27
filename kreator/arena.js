'use strict';
/* Arena: rysuje scenę, odtwarza zdarzenia z rules.js i zbiera decyzje gracza.
   Wynik akcji jest znany przed animacją, więc tempo kliknięć nie wpływa na walkę. */
const GROUND=672, SCALE=.72;
let duel=null;          // bieżąca walka: stan zasad, zawodnicy, statystyki
let rivalIndex=0, arenaHero=null;
const arenaSpeed=()=>window.arenaSpeed ?? (reducedMotion.matches ? .45 : 1);

/* ---------- scena ---------- */
function drawScene(){
  const image=getComputedStyle(document.documentElement).getPropertyValue('--tlo').trim().replace(/^url\(["']?|["']?\)$/g,'');
  // Publiczność siedzi na narysowanych trybunach. Losowość jest stała, żeby widzowie nie zmieniali miejsc.
  let seed=7;
  const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const rowsOfFans=Array.from({length:6},()=>'');
  const tunics=['#c65a43','#d99a45','#6f9a72','#5f8fae','#9a6b9c','#efe0b8'], tones=['#f3bd91','#e0986a','#b8744f','#865039'];
  for(let row=0;row<3;row++)for(let x=14+row*9;x<1400;x+=27+rnd()*13){
    const ix=(x+728)/1.72, gap=[[547,590],[728,762],[898,930],[1068,1112]].some(([a,b])=>ix>a-6&&ix<b+6);
    if(gap||rnd()<.12)continue;
    const curve=((ix-830)/445)**2*30, y=(527+row*15-curve)*1.72-522, r=7.8+row*.6;
    const c=tunics[rnd()*6|0], s=tones[rnd()*4|0], up=rnd()<.25;
    rowsOfFans[rnd()*6|0]+=`<path d="M${x-r*1.35} ${y+r*2.6}Q${x-r*1.3} ${y+r*.7} ${x} ${y+r*.7}Q${x+r*1.3} ${y+r*.7} ${x+r*1.35} ${y+r*2.6}Z" fill="${c}"/>`
      +(up?`<path d="M${x-r} ${y+r*1.4}L${x-r*1.7} ${y-r*.9}M${x+r} ${y+r*1.4}L${x+r*1.7} ${y-r*.9}" stroke="${s}" stroke-width="4.4"/>`:'')
      +`<circle cx="${x}" cy="${y}" r="${r}" fill="${s}"/><path d="M${x-r} ${y-1}A${r} ${r} 0 0 1 ${x+r} ${y-1}Q${x} ${y-r*.6} ${x-r} ${y-1}Z" fill="${['#4b2c25','#7b4a2d','#d6a25c','#e9dcc3'][rnd()*4|0]}" stroke="none"/>`;
  }
  $('scene').innerHTML=`<rect x="-600" y="-1500" width="2600" height="1500" fill="#38a5cf"/><rect x="-600" y="900" width="2600" height="1500" fill="#f3b95c"/>
    <image id="backdrop" x="-728" y="-524" width="2876" height="1619" preserveAspectRatio="none"/>
    <g stroke="#7a4632" stroke-width="1.6" stroke-linecap="round" opacity=".9">${rowsOfFans.map(f=>`<g class="fans">${f}</g>`).join('')}</g>
    <g id="actors"></g><g id="effects"></g>`;
  $('backdrop').setAttribute('href',image);
}
const spot=(who,field)=>700+(field-4.5)*100+(who?58:-58);

/* ---------- ruch ---------- */
const ease={out:n=>1-(1-n)**3, in:n=>n**2.4, inOut:n=>n<.5?4*n**3:1-(-2*n+2)**3/2, line:n=>n};
let clock=0, lastFrame=0, frame=0, camera=null, shake=0;
let tweens=[], effects=[];
function tween(ms,fn,curve='out'){
  return new Promise(done=>tweens.push({start:clock,ms:Math.max(1,ms),fn,curve:ease[curve],done,owner:duel}));
}
const wait=ms=>tween(ms,()=>{},'line');
function toPose(actor,name,ms,curve){
  const from=actor.pose, to=typeof name==='string'?POSES[name]:name;
  const turn=actor.motion=(actor.motion||0)+1;
  return tween(ms,n=>{if(actor.motion===turn)actor.pose=mixPose(from,to,n)},curve);
}
const slide=(actor,x,ms,curve='inOut')=>{const from=actor.x;return tween(ms,n=>actor.x=from+(x-from)*n,curve)};
function stance(who){
  const f=duel.state.f[who];
  if(f.hp<=0)return 'down';
  if(f.blocking)return 'block';
  if(f.open)return 'rest';
  return f.hp<f.maxHp*.25 ? {...GUARD,crouch:27,lean:13,head:7,sA:112,sB:64,w:-20,hA:88,hB:12} : 'guard';
}
const settle=(who,ms=240)=>toPose(duel.actors[who],stance(who),ms,'inOut');

function loop(now){
  if(!duel){frame=0;return}
  frame=requestAnimationFrame(loop);
  const dt=Math.min(50,now-(lastFrame||now));
  lastFrame=now;
  clock+=dt/arenaSpeed();
  for(const t of tweens.slice()){
    if(t.owner!==duel)continue;
    const n=Math.max(0,Math.min(1,(clock-t.start)/t.ms));
    t.fn(t.curve(n));
    if(n===1){tweens.splice(tweens.indexOf(t),1);t.done()}
  }
  const calm=reducedMotion.matches?0:1;
  duel.actors.forEach((a,who)=>{
    a.rig.apply(a.pose,clock+who*700,duel.state.f[who].hp>0?calm:0);
    a.rig.el.setAttribute('transform',`translate(${a.x.toFixed(1)} ${GROUND+who*4}) scale(${who?-SCALE:SCALE} ${SCALE})`);
  });
  for(const e of effects.slice()){
    const n=(clock-e.start)/e.ms;
    if(n>=1){e.el.remove();effects.splice(effects.indexOf(e),1)} else if(n>=0)e.fn(n,e.el);
  }
  moveCamera(dt);
}
function moveCamera(dt){
  const box=$('scene'), aspect=box.clientWidth/Math.max(1,box.clientHeight);
  const [a,b]=duel.actors.map(x=>x.x), tall=aspect<1.35;
  const w=Math.min(1400,Math.max(tall?470:1080,b-a+(tall?330:700),tall?0:470*aspect));
  const cx=Math.max(w/2,Math.min(1400-w/2,(a+b)/2));
  const next=[cx,w], k=camera?1-Math.exp(-dt/170):1;
  camera=camera?camera.map((v,i)=>v+(next[i]-v)*k):next;
  shake*=Math.exp(-dt/90);
  const h=camera[1]/aspect, jolt=reducedMotion.matches?0:shake;
  box.setAttribute('viewBox',[camera[0]-camera[1]/2+Math.sin(clock/13)*jolt,GROUND-h*.87+Math.cos(clock/17)*jolt,camera[1],h].map(n=>n.toFixed(1)).join(' '));
}

/* ---------- efekty ---------- */
function effect(ms,markup,fn,delay=0){
  const el=document.createElementNS('http://www.w3.org/2000/svg','g');
  el.innerHTML=markup;$('effects').append(el);
  if(delay)el.setAttribute('opacity',0);
  effects.push({el,ms,fn,start:clock+delay});
  return el;
}
const chestY=who=>GROUND-duel.actors[who].rig.height*SCALE*.6;
// Napisy nie wchodzą pod panele zdrowia u góry ekranu.
function belowHud(y,margin){
  const scale=camera[1]/$('scene').clientWidth, h=$('scene').clientHeight*scale;
  return Math.max(y,GROUND-h*.87+$('card0').getBoundingClientRect().bottom*scale+margin);
}
function float(who,text,color='#fff6d3',lift=0){
  const x=duel.actors[who].x, y=belowHud(GROUND-duel.actors[who].rig.height*SCALE+22-lift,74-lift);
  effect(1300,`<text class="float" style="fill:${color}">${text}</text>`,(n,el)=>{
    el.setAttribute('transform',`translate(${x} ${y-40*ease.out(n)}) scale(${n<.12?.6+n*4:1.08})`);
    el.setAttribute('opacity',n>.7?(1-n)/.3:1);
  });
}
function sparks(x,y,color,count=9){
  for(let i=0;i<count;i++){
    const angle=Math.random()*6.28, v=40+Math.random()*75;
    effect(380+Math.random()*200,`<path d="M-9 0L0 -4 10 0 0 4Z" fill="${color}" stroke="#3a130a" stroke-width="2"/>`,(n,el)=>{
      const d=v*ease.out(n);
      el.setAttribute('transform',`translate(${x+Math.cos(angle)*d} ${y+Math.sin(angle)*d+50*n*n}) rotate(${angle*57}) scale(${1.4*(1-n)})`);
    });
  }
}
function flash(x,y){
  effect(170,'<path d="M0 -44L9 -13 38 -26 16 0 44 12 13 13 6 44 -8 15 -38 28 -17 3 -44 -10 -13 -12Z" fill="#fff6c4" stroke="#e0701f" stroke-width="5"/>',(n,el)=>
    el.setAttribute('transform',`translate(${x} ${y}) scale(${.5+.7*n}) rotate(${n*20})`));
}
function dust(x,count=5){
  for(let i=0;i<count;i++){
    const dx=(Math.random()-.5)*90;
    effect(520,'<circle r="13" fill="#eac07b" stroke="#a9743c" stroke-width="2"/>',(n,el)=>{
      el.setAttribute('transform',`translate(${x+dx*(.4+n)} ${GROUND+4-n*22}) scale(${.4+n})`);
      el.setAttribute('opacity',.8*(1-n));
    });
  }
}
function dropArmor(who){
  const a=duel.actors[who], x=a.x, y=chestY(who);
  a.rig.kit(false);
  ['M-22 -16Q0 -26 22 -16L17 14 0 22 -17 14Z','M-18 -12Q4 -20 20 4L12 12 -16 8Z','M-9 -22L9 -22 7 22 -7 22Z','M-9 -22L9 -22 7 22 -7 22Z'].forEach((d,i)=>{
    const dx=[-50,60,-90,30][i], spin=[-160,220,300,-250][i];
    effect(1500,`<path d="${d}" fill="${i%2?'#ffc34e':'#d97c2e'}" stroke="#1e1110" stroke-width="4"/>`,(n,el)=>{
      const m=Math.min(1,n*2.2), top=-90*4*m*(1-m)*.6;
      el.setAttribute('transform',`translate(${x+dx*m} ${y+(GROUND-y-4)*m*m+top}) rotate(${spin*m})`);
      el.setAttribute('opacity',n>.8?(1-n)*5:1);
    });
  });
}
function speech(who,text){
  const a=duel.actors[who], w=Math.max(130,text.length*10.4+34);
  const x=Math.max(camera[0]-camera[1]/2+w/2+8,Math.min(camera[0]+camera[1]/2-w/2-8,a.x+(who?-1:1)*30));
  const y=belowHud(GROUND-a.rig.height*SCALE-44,40), tail=Math.max(-w/2+18,Math.min(w/2-18,a.x-x));
  effect(1700,`<g class="speech"><path d="M${-w/2} -24Q${-w/2} -34 ${-w/2+12} -34H${w/2-12}Q${w/2} -34 ${w/2} -24V8Q${w/2} 18 ${w/2-12} 18H${tail+12}L${tail} 38L${tail-10} 18H${-w/2+12}Q${-w/2} 18 ${-w/2} 8Z" fill="#fffbe9" stroke="#1e1110" stroke-width="4" stroke-linejoin="round"/><text y="-1">${text}</text></g>`,
    (n,el)=>{el.setAttribute('transform',`translate(${x} ${y}) scale(${Math.min(1,.5+n*7)})`);el.setAttribute('opacity',n>.88?(1-n)/.12:1)});
}
let bannerTimer, wildTimer;
function banner(text,small='',ms=1100){
  const el=$('banner');
  el.textContent=text;
  if(small){const s=document.createElement('small');s.textContent=small;el.append(s)}
  el.classList.add('on');
  clearTimeout(bannerTimer);
  bannerTimer=setTimeout(()=>el.classList.remove('on'),ms*arenaSpeed());
}
function crowdGoesWild(ms=1200){
  $('scene').classList.add('wild');
  clearTimeout(wildTimer);
  wildTimer=setTimeout(()=>$('scene').classList.remove('wild'),ms);
}

/* ---------- odtwarzanie zdarzeń ---------- */
const pick=list=>list[Math.random()*list.length|0];
const plural=(n,one,few,many)=>n===1?one:n%10>1&&n%10<5&&(n%100<12||n%100>14)?few:many;
const nouns={push:'odepchnięcie',taunt:'prowokacja'};
const nameOf=id=>nouns[id]??Walka.actions[id].name.toLowerCase();
const steps=n=>`${n} ${plural(n,'krok','kroki','kroków')}`;
async function walk(who,to,backwards){
  const a=duel.actors[who], x=spot(who,to), count=Math.max(1,Math.round(Math.abs(x-a.x)/62));
  slide(a,x,count*150,'line');
  for(let i=0;i<count;i++){
    await toPose(a,backwards?(i%2?'guard':'backA'):(i%2?'runB':'runA'),150,'line');
    dust(a.x,1);
  }
}
async function runEvent(e){
  const {who}=e, me=duel.actors[who], foe=duel.actors[1-who], dir=who?-1:1;
  const foeState=duel.state.f[1-who];
  if(e.type==='move'){
    if(e.id==='jump'){
      await toPose(me,{...GUARD,crouch:52,lean:12},170);
      const far=slide(me,spot(who,e.to),430,'line');
      await toPose(me,'jump',215);
      await toPose(me,{...GUARD,crouch:46,lean:10},215,'in');
      await far;shake=7;dust(me.x,7);
    } else await walk(who,e.to,e.id==='back');
    refreshCards();
    return settle(who);
  }
  if(e.type==='attack')return playAttack(e);
  if(e.type==='block'){float(who,'Garda!','#bfe4ff');await toPose(me,'block',230);return}
  if(e.type==='rest'){
    toPose(me,'rest',330,'inOut');await wait(420);
    float(who,'+'+e.gain+' energii','#ffd75e');refreshCards();return wait(380);
  }
  if(e.type==='taunt'){
    speech(who,pick(who?rivals[rivalIndex].lines:heroLines));
    for(const p of ['taunt','taunt2','taunt','taunt2'])await toPose(me,p,190,'inOut');
    if(e.hit){
      crowdGoesWild();
      if(e.drain)setTimeout(()=>duel&&float(1-who,'−'+e.drain+' energii','#ffb35e',-34),180*arenaSpeed());
      await toPose(foe,{...POSES.cheer,sA:-60,hA:-20,lean:12},160);
      await strike(e,1-who);
      if(foeState.hp<=0)return settle(who);
    }
    else float(1-who,'Bez wrażenia','#e6d6b8');
    refreshCards();await wait(560);
    settle(1-who);return settle(who);
  }
  if(e.type==='cheer'){
    crowdGoesWild(1700);float(who,'Aplauz!','#ffd75e');
    for(const p of ['cheer','cheer2','cheer','cheer2'])await toPose(me,p,200,'inOut');
    refreshCards();return settle(who);
  }
  if(e.type==='fire'){
    await toPose(me,'cast',330);
    const from={x:me.x+dir*30,y:GROUND-me.rig.height*SCALE-40};
    sparks(from.x,from.y,'#ffb52e',8);await wait(180);
    toPose(me,'castOut',160);
    const to={x:foe.x-dir*20,y:chestY(1-who)}, ms=240+Math.abs(to.x-from.x)*.45;
    effect(ms,'<g><path d="M22 0Q18 20 -4 19Q-30 16 -66 4L-38 1 -72 -11 -34 -9 -52 -24Q-18 -24 4 -18Q20 -14 22 0Z" fill="#ee5a24" stroke="#3a130a" stroke-width="4"/><circle r="11" fill="#ffe06a"/></g>',(n,el)=>
      el.setAttribute('transform',`translate(${from.x+(to.x-from.x)*n} ${from.y+(to.y-from.y)*n-40*n*(1-n)}) scale(${dir} 1)`));
    await wait(ms);
    sparks(to.x,to.y,'#ff8a2e',16);
    await strike(e,1-who);
    return settle(who);
  }
  if(e.type==='heal'||e.type==='potion'){
    toPose(me,e.type==='heal'?'cast':'drink',300);await wait(450);
    const color=e.type==='heal'?'#8be07b':'#ffd75e';
    sparks(me.x,chestY(who),color,14);
    float(who,'+'+e.gain+(e.type==='heal'?' zdrowia':' energii'),color);
    refreshCards();await wait(380);return settle(who);
  }
  if(e.type==='end')return finish(e.who);
  async function strike(hit,target){
    const t=duel.actors[target], away=target?1:-1;
    flash(t.x-away*18,chestY(target));
    shake=Math.min(16,4+hit.damage*.4);
    float(target,'−'+hit.damage,hit.damage>=20?'#ff7b4d':'#fff6d3');
    if(hit.absorbed)setTimeout(()=>duel&&float(target,'pancerz −'+hit.absorbed,'#cfdde6',-34),180*arenaSpeed());
    if(hit.broke)dropArmor(target);
    refreshCards();
    if(hit.damage>=14)crowdGoesWild(900);
    await toPose(t,'hurt',110);
    if(hit.shove){
      await slide(t,spot(target,hit.shove.to),230,'out');dust(t.x,6);
      if(hit.shove.wall){shake=12;float(target,hit.wallDamage?'Mur! −'+hit.wallDamage:'Mur!','#ffb35e',36);dust(t.x,8)}
    }
    await wait(130);
    if(duel.state.f[target].hp>0)await settle(target);
  }
  async function playAttack(e){
    const w=duel.state.f[who].weapon, stab=w==='spear'||e.id==='quick';
    if(e.move){
      const x=spot(who,e.move.to);
      slide(me,x,Math.max(260,Math.abs(x-me.x)*.95),'in');
      const n=Math.max(2,Math.round(Math.abs(x-me.x)/75));
      for(let i=0;i<n;i++){await toPose(me,i%2?'runB':'runA',95,'line');dust(me.x,1)}
    }
    const wind=e.id==='push'?'bashBack':stab?'thrustBack':e.id==='heavy'?'heavyBack':'slashBack';
    const blow=e.id==='push'?'bash':stab?'thrust':e.id==='heavy'?'heavy':'slash';
    // Dłuższy wykrok, gdy broń nie sięgałaby celu z miejsca. Pole w zasadach się nie zmienia.
    const home=spot(who,duel.state.pos[who]), gap=Math.abs(foe.x-me.x);
    const near=foe.x-dir*Math.min(gap,w==='spear'&&e.id!=='push'?262:e.id==='push'?178:208);
    await toPose(me,wind,{quick:130,normal:230,heavy:400,push:200,charge:110}[e.id]);
    if(e.id==='heavy')await wait(110);
    // Rywal zaczyna unik, zanim ostrze dotrze do celu.
    if(!e.hit&&!e.blocked)toPose(foe,'dodge',130);
    slide(me,near,e.id==='heavy'?120:95,'in');
    await toPose(me,blow,e.id==='heavy'?120:95,'in');
    if(e.hit){
      if(e.blocked)float(1-who,'Osłabiony','#bfe4ff',40);
      sparks(foe.x-dir*22,chestY(1-who),e.absorbed?'#ffd75e':'#e8402c',e.id==='heavy'?14:8);
      await strike(e,1-who);
    } else {
      if(e.blocked){sparks(foe.x-dir*45,chestY(1-who),'#fff0a4',10);shake=5;float(1-who,'Zablokowane! Kontra','#bfe4ff')}
      else float(1-who,'Unik!','#e6f3c9');
      refreshCards();await wait(300);
      if(foeState.hp>0)settle(1-who);
    }
    slide(me,home,220);
    await settle(who,220);
  }
}
function describe(e){
  const me=duel.state.f[e.who].name, foe=duel.state.f[1-e.who].name, name=e.id?nameOf(e.id):'';
  switch(e.type){
    case 'move':return e.id==='back'?`${me} cofa się o ${steps(Math.abs(e.to-e.from))}.`:`${me} ${e.id==='jump'?'skacze':'podchodzi'} o ${steps(Math.abs(e.to-e.from))}.`;
    case 'attack':return `${me}: ${name}. `+(e.hit?`Trafia za ${e.damage}${e.absorbed?`, pancerz przyjmuje ${e.absorbed}`:''}.${e.broke?' Pancerz pękł!':''}${e.shove?.wall?' Rywal wpada na mur!':''}`:e.blocked?`${foe} blokuje i szykuje kontrę (+15% celności).`:`${foe} unika ciosu.`);
    case 'block':return `${me} podnosi gardę do następnej tury.`;
    case 'rest':return `${me} odpoczywa (+${e.gain} energii) i odsłania się na cios.`;
    case 'taunt':return e.hit?(duel.state.f[1-e.who].hp<=0?`${foe} pada od samych słów! Prowokacja za ${e.damage}.`:`Słowa bolą: ${foe} traci ${e.damage} zdrowia, ${e.drain} energii i 15% celności.`):`Prowokacja nie działa. ${foe} wzrusza ramionami.`;
    case 'cheer':return `${me} porywa widownię.`;
    case 'fire':return `${me} ciska kulę ognia za ${e.damage}. Pancerz nie pomaga.`;
    case 'heal':return `${me} leczy ${e.gain} zdrowia.`;
    case 'potion':return `${me} wypija miksturę (+${e.gain} energii).`;
  }
  return '';
}

/* ---------- interfejs ---------- */
function refreshCards(){
  const s=duel.state;
  s.f.forEach((f,who)=>{
    const card=$('card'+who);
    const put=(kind,label,now,max)=>{
      card.querySelector('.'+kind+' i').style.transform=`scaleX(${max?now/max:0})`;
      card.querySelector('.'+kind+' span').innerHTML=`<em style="font-style:normal">${label}</em>${now} / ${max}`;
    };
    put('hp','Zdrowie',f.hp,f.maxHp);put('armor','Pancerz',f.armor,f.maxArmor);put('energy','Energia',f.energy,f.maxEnergy);
    card.querySelector('.status').innerHTML=f.hp<=0?'':[f.blocking&&'Garda',f.open&&'Odsłonięty',f.angry&&'Wściekły',f.counter&&'Kontra +15%'].filter(Boolean).map(t=>`<b>${t}</b>`).join('');
    card.classList.toggle('active',s.turn===who&&s.winner===null);
  });
  $('crowd').style.left=50-s.crowd*.46+'%';
  const fans=Walka.support(s,0), against=Walka.support(s,1), bonus=n=>`+${n*5}% celności, +${n*10}% obrażeń`;
  $('crowdNote').textContent=fans?'Za tobą: '+bonus(fans):against?'Za rywalem: '+bonus(against):'Jeszcze nie wybrała ulubieńca';
  const d=Walka.distance(s);
  $('gap').textContent=`Dystans ${d} · zasięg ${Walka.reach(s.f[0])}`;
}
function hint(o){
  const cost=o.cost?` Koszt: ${o.cost} energii.`:'';
  if(o.reason)return `${o.name}: ${o.reason[0].toLowerCase()+o.reason.slice(1)}.${o.reason==='Za mało energii'?` Potrzeba ${o.cost}, odpocznij.`:''}`;
  if(o.id==='taunt')return `${o.name}: ${o.chance}% szans, ${o.damage[0]}–${o.damage[1]} obrażeń mimo pancerza. Rywal traci też energię i celność.${cost}`;
  if(o.damage)return `${o.name}: ${o.chance}% szans, ${o.damage[0]}–${o.damage[1]} obrażeń${o.id==='push'?`, odrzut do ${steps(o.fields)}`:''}${o.id==='fire'?', omija pancerz':''}.${cost}`;
  return `${o.name}: `+({
    step:`do ${steps(o.fields||1)} w stronę rywala.`, back:`do ${steps(o.fields||1)} od rywala. Tłum tego nie lubi.`, jump:`do ${steps(o.fields||1)} naraz.`,
    block:'do twojej następnej tury rywal ma −25% celności i zadaje połowę obrażeń. Udany blok daje kontrę.',
    rest:`+${o.gain} energii, ale rywal trafi cię łatwiej (+15%).`,
    cheer:'poparcie tłumu zwiększa celność i obrażenia.',
    heal:`+${o.gain} zdrowia.`, potion:`+${o.gain} energii.`
  })[o.id]+cost;
}
const hotkeys={ArrowLeft:'back',ArrowRight:'step',ArrowUp:'jump',q:'charge',1:'quick',2:'normal',3:'heavy',4:'push',b:'block',o:'rest',p:'taunt',t:'cheer',z:'fire',x:'heal',c:'potion'};
function renderMoves(){
  const options=Walka.options(duel.state,0), groups={};
  for(const o of options)(groups[o.group]??=[]).push(o);
  const key=id=>Object.keys(hotkeys).find(k=>hotkeys[k]===id).replace('ArrowLeft','←').replace('ArrowRight','→').replace('ArrowUp','↑').toUpperCase();
  const focused=document.activeElement?.dataset?.move;
  $('moves').innerHTML=Object.entries(groups).map(([name,list])=>`<div class="group" role="group" aria-label="${name}">${list.map(o=>{
    const main=o.chance&&o.id!=='fire'?o.chance+'%':o.need?(o.uses?'×'+o.uses:''):'';
    return `<button class="move" data-move="${o.id}" aria-disabled="${!!o.reason}" title="${hint(o)} [${key(o.id)}]"><svg aria-hidden="true"><use href="#i-${o.id}"/></svg><strong>${o.name}</strong>
      <small>${main}<span><svg aria-label="energia"><use href="#i-bolt"/></svg>${o.id==='rest'?'+'+o.gain:o.cost}</span></small></button>`}).join('')}</div>`).join('');
  if(focused)$('moves').querySelector(`[data-move=${focused}]`)?.focus({preventScroll:true});
}
let lastLog='';
function say(text){lastLog=text;$('log').textContent=text}
const optionOf=id=>Walka.options(duel.state,0).find(o=>o.id===id);

async function perform(who,id){
  const current=duel, events=Walka.act(current.state,who,id);
  if(!events)return false;
  current.busy=true;
  $('arena').classList.add('waiting');
  $('leave').disabled=current.state.winner!==null;
  for(const e of events){
    if(['attack','fire','taunt'].includes(e.type)){
      current.stats[who].hits+=e.hit?1:0;current.stats[who].damage+=(e.damage||0)+(e.wallDamage||0);
    }
    // Przy ataku i prowokacji wynik pojawia się dopiero po animacji.
    const text=describe(e), suspense=['attack','taunt'].includes(e.type);
    if(suspense)say(`${current.state.f[who].name}: ${nameOf(e.id??'taunt')}…`);
    else if(text)say(text);
    await runEvent(e);
    if(duel!==current)return true;
    if(suspense)say(text);
  }
  if(current.state.winner===null){refreshCards();nextTurn()}
  return true;
}
async function nextTurn(){
  const current=duel, who=current.state.turn;
  settle(who);
  if(who===0){
    current.busy=false;
    renderMoves();
    $('arena').classList.remove('waiting');
    return;
  }
  renderMoves();
  await wait(620);
  if(duel===current)perform(1,Walka.choose(current.state,1));
}
$('moves').addEventListener('click',event=>{
  const id=event.target.closest('[data-move]')?.dataset.move;
  if(id)tryMove(id);
});
function tryMove(id){
  if(!duel||duel.busy)return;
  const o=optionOf(id);
  if(o.reason)return $('log').textContent=hint(o);
  perform(0,id);
}
for(const type of ['pointerover','focusin'])$('moves').addEventListener(type,event=>{
  const id=event.target.closest('[data-move]')?.dataset.move;
  if(id&&duel&&!duel.busy&&event.pointerType!=='touch')$('log').textContent=hint(optionOf(id));
});
$('moves').addEventListener('pointerleave',()=>{if(duel&&!duel.busy)$('log').textContent=lastLog});
document.addEventListener('keydown',event=>{
  if(!duel||$('book').open||event.ctrlKey||event.metaKey||event.altKey||event.repeat)return;
  const id=hotkeys[event.key]??hotkeys[event.key.toLowerCase()];
  if(!id)return;
  event.preventDefault();tryMove(id);
});

/* ---------- początek i koniec ---------- */
function enterArena(hero){
  if(!$('scene').childElementCount)drawScene();
  arenaHero=snapshot(hero);rivalIndex=0;
  document.body.classList.add('fighting');
  $('arena').hidden=false;
  startDuel();
}
function leaveArena(){
  duel=null;tweens=[];effects=[];
  $('arena').hidden=true;$('result').hidden=true;
  $('banner').classList.remove('on');
  document.body.classList.remove('fighting');
  resizeName();
  $('fight').focus({preventScroll:true});
}
async function startDuel(){
  const rival=rivals[rivalIndex], fighters=[arenaHero,rival];
  $('result').hidden=true;$('actors').replaceChildren();$('effects').replaceChildren();
  $('scene').classList.remove('wild');
  tweens=[];effects=[];camera=null;shake=0;
  const state=Walka.create(Walka.fighter(arenaHero),Walka.fighter(rival,rival));
  const current=duel={state,busy:true,stats:[{hits:0,damage:0},{hits:0,damage:0}],
    actors:fighters.map((h,who)=>{
      const rig=createFighter(h,{weapon:state.f[who].weapon,armored:state.f[who].armor>0});
      return {rig,x:spot(who,state.pos[who])+(who?260:-260),pose:GUARD};
    })};
  $('actors').append(duel.actors[1].rig.el,duel.actors[0].rig.el);
  fighters.forEach((h,who)=>{
    $('card'+who).innerHTML=`<div class="portrait">${bust(h)}</div><h3></h3><div class="meters">${['hp','armor','energy'].map(k=>`<div class="meter ${k}"><i></i><span></span></div>`).join('')}</div><div class="status"></div>`;
    const title=$('card'+who).querySelector('h3'), weapon=document.createElement('small');
    title.textContent=h.name;weapon.textContent=Walka.weapons[state.f[who].weapon].name;title.append(weapon);
  });
  $('leave').disabled=false;
  $('arena').classList.add('waiting');
  refreshCards();renderMoves();
  say(`Rywal ${rivalIndex+1} z ${rivals.length}: ${rival.name}. ${rival.title}.`);
  lastFrame=0;
  if(!frame)frame=requestAnimationFrame(loop);
  banner(rival.name,rival.title,1500);
  await Promise.all([walk(0,state.pos[0]),walk(1,state.pos[1])]);
  if(duel!==current)return;
  settle(0);settle(1);
  speech(1,pick(rival.lines));
  await wait(900);
  if(duel!==current)return;
  banner('Walczcie!');crowdGoesWild();
  await wait(450);
  if(duel!==current)return;
  say(state.turn?`${rival.name} jest zręczniejszy i zaczyna.`:'Twój ruch. Wybierz akcję.');
  nextTurn();
}
async function finish(winner){
  const current=duel, loser=1-winner, a=duel.actors;
  refreshCards();crowdGoesWild(4000);
  a[loser].rig.el.classList.add('out');
  await toPose(a[loser],'knees',420,'in');shake=6;dust(a[loser].x,5);
  await wait(260);
  await toPose(a[loser],'down',430,'in');shake=11;dust(a[loser].x-(loser?-60:60),9);
  banner(winner?'Porażka':'Zwycięstwo!','',1500);
  for(const p of ['cheer','cheer2','cheer','cheer2','cheer'])await toPose(a[winner],p,230,'inOut');
  if(duel!==current)return;
  showResult(winner===0);
}
function showResult(won){
  const s=duel.state, champion=won&&rivalIndex===rivals.length-1, box=$('result'), mine=duel.stats[0], next=rivals[rivalIndex+1];
  const title=document.createElement('h2'), text=document.createElement('p'), buttons=document.createElement('div');
  title.id='verdict';title.textContent=champion?'Mistrz areny!':won?'Zwycięstwo!':'Porażka';
  text.textContent=(champion?`${s.f[0].name} pokonuje wszystkich rywali. Tłum skanduje imię mistrza.`
    :won?`${s.f[1].name} leży. Następny na liście: ${next.name}.`
    :`${s.f[1].name} okazuje się lepszy. Zmień taktykę albo punkty i spróbuj jeszcze raz.`)
    +` Tur: ${s.round}. Twoje trafienia: ${mine.hits}, obrażenia: ${mine.damage}.`;
  buttons.className='dialogActions';
  const again=action('Rewanż',startDuel,'action '+(won?'wood':'save'));
  const creator=action('Wróć do kreatora',leaveArena,'action wood');
  if(won){
    buttons.append(action(champion?'Od początku':'Następny rywal',()=>{rivalIndex=champion?0:rivalIndex+1;startDuel()},'action save'),again,creator);
  } else buttons.append(again,creator);
  box.replaceChildren(title,text,buttons);
  box.hidden=false;
  buttons.firstElementChild.focus({preventScroll:true});
}
$('leave').addEventListener('click',()=>{
  const area=dialog('Opuścić arenę?','Ta walka przepadnie. Postać pozostanie w kreatorze.');
  const buttons=document.createElement('div');buttons.className='dialogActions';
  buttons.append(action('Walczę dalej',()=>$('book').close(),'action save'),action('Wyjdź',()=>{$('book').close();leaveArena()},'action wood'));
  area.append(buttons);
});
