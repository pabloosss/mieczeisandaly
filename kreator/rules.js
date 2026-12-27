'use strict';
/* Zasady pojedynku bez grafiki. Wszystkie liczby próbne walki są w tym pliku.
   Stan zmienia wyłącznie act(). Zwraca zdarzenia, które arena odtwarza jako animacje. */
const Walka = (() => {
  const SKILL_BUDGET = 10;
  const skills = ['Atak', 'Obrona', 'Charyzma', 'Kondycja', 'Magia'];
  const FIELDS = 10, START = [2, 7], CHARGE_RANGE = 5;
  const weapons = {
    sword: {name:'Miecz', reach:1, dmg:[9,13], aim:0},
    spear: {name:'Włócznia', reach:2, dmg:[8,11], aim:0, close:-12},
    axe: {name:'Topór', reach:1, dmg:[12,16], aim:-8}
  };
  // aim: celność bazowa, power: mnożnik obrażeń, fame: reakcja widowni
  const actions = {
    back:   {name:'Cofnij się', group:'Ruch', cost:3},
    step:   {name:'Podejdź', group:'Ruch', cost:3},
    jump:   {name:'Skok', group:'Ruch', cost:10},
    charge: {name:'Szarża', group:'Ruch', cost:22, aim:64, power:1.25, fame:12},
    quick:  {name:'Szybki cios', group:'Atak', cost:8, aim:86, power:.7, fame:5},
    normal: {name:'Zwykły cios', group:'Atak', cost:14, aim:71, power:1, fame:7},
    heavy:  {name:'Mocny cios', group:'Atak', cost:24, aim:52, power:1.6, fame:13},
    push:   {name:'Odepchnij', group:'Atak', cost:9, aim:80, power:.25, fame:5},
    block:  {name:'Blok', group:'Obrona', cost:3},
    rest:   {name:'Odpocznij', group:'Obrona', cost:0},
    taunt:  {name:'Prowokuj', group:'Widownia', cost:7},
    cheer:  {name:'Porwij tłum', group:'Widownia', cost:6},
    fire:   {name:'Kula ognia', group:'Magia', cost:18, need:2},
    heal:   {name:'Leczenie', group:'Magia', cost:16, need:4},
    potion: {name:'Mikstura', group:'Magia', cost:0, need:1}
  };
  const clamp = (n,a,b) => Math.max(a, Math.min(b, n));

  function fighter(hero, extra={}) {
    const [str,agi,vit] = hero.points;
    const [atk,def,cha,sta,mag] = hero.skills;
    const hp = 60 + 7*vit, energy = 50 + 6*sta, armor = extra.armor ?? 30;
    return {
      name:hero.name, str, agi, vit, atk, def, cha, sta, mag,
      weapon:extra.weapon ?? 'sword', hp, maxHp:hp, energy, maxEnergy:energy, armor, maxArmor:armor,
      uses:{fire:mag>=7?3:2, heal:mag>=8?2:1, potion:1},
      blocking:false, open:false, angry:false, counter:false, lastAction:null
    };
  }
  function create(a, b, rng=Math.random) {
    const s = {f:[a,b], pos:[...START], turn:b.agi>a.agi ? 1 : 0, round:1, crowd:0, winner:null, rng};
    return s;
  }
  const distance = s => s.pos[1]-s.pos[0];
  const reach = f => weapons[f.weapon].reach;
  const stride = f => f.agi>=5 ? 2 : 1;
  const leap = f => f.agi>=6 ? 4 : 3;
  const favour = (s,who) => who ? -s.crowd : s.crowd;
  const support = (s,who) => favour(s,who)>=70 ? 2 : favour(s,who)>=30 ? 1 : 0;
  const restGain = f => 24+3*f.sta;
  const healGain = f => 14+2*f.mag;

  function hitChance(s, who, id) {
    const a=s.f[who], d=s.f[1-who], w=weapons[a.weapon];
    let n = actions[id].aim + 3*(a.atk-d.def) - (id==='push' ? 0 : d.agi) + (id==='charge' ? a.agi : 0)
      + 5*support(s,who);
    if (id!=='push') n += w.aim + (id!=='charge' && distance(s)<w.reach ? w.close??0 : 0);
    if (d.blocking) n -= id==='push' ? 0 : 25;
    if (d.open) n += 15;
    if (a.angry) n -= 15;
    if (a.counter) n += 15;
    return Math.round(clamp(n, 10, 96));
  }
  function damage(s, who, id) {
    const a=s.f[who], d=s.f[1-who];
    const m = actions[id].power * (1+.1*support(s,who)) * (d.blocking && id!=='push' ? .5 : 1);
    return weapons[a.weapon].dmg.map(n => Math.max(1, Math.round((n+a.str+a.agi*.4)*m)));
  }
  const fireDamage = f => [10+2*f.mag, 14+2*f.mag];
  // Słowa omijają pancerz i mogą dobić rywala.
  const tauntDamage = f => [2+Math.round(f.cha*.6), 4+Math.round(f.cha*.9)];
  // Ta sama sztuczka dwa razy z rzędu działa słabiej.
  const tauntChance = (s,who) => clamp(50+4*(s.f[who].cha-s.f[1-who].cha)+5*support(s,who)-(s.f[who].lastAction==='taunt' ? 15 : 0), 10, 80);
  const pushFields = (a,d) => clamp(2+Math.floor((a.str-d.str)/4), 1, 4);

  // Powód niedostępności albo pusty tekst.
  function blocked(s, who, id) {
    const a=s.f[who], def=actions[id], d=distance(s);
    if (s.winner!==null) return 'Walka skończona';
    if (def.need && a.mag<def.need) return 'Wymaga magii: '+def.need;
    if (def.need && !a.uses[id]) return 'Wykorzystane w tej walce';
    if ((id==='step'||id==='jump') && d<=1) return 'Rywal stoi tuż przed tobą';
    if (id==='jump' && d<3) return 'Za blisko na skok';
    if (id==='back' && (who ? s.pos[1]>=FIELDS-1 : s.pos[0]<=0)) return 'Za plecami masz mur';
    if (id==='charge' && d<2) return 'Za blisko, nie ma rozbiegu';
    if (id==='charge' && d>CHARGE_RANGE) return 'Za daleko na szarżę';
    if (['quick','normal','heavy'].includes(id) && d>reach(a)) return 'Rywal poza zasięgiem, podejdź bliżej';
    if (id==='push' && d>1) return 'Rywal poza zasięgiem, podejdź bliżej';
    if (id==='block' && a.angry) return 'Prowokacja: w złości nie blokujesz';
    if (id==='heal' && a.hp>=a.maxHp) return 'Masz pełne zdrowie';
    if (id==='potion' && a.energy>=a.maxEnergy) return 'Masz pełną energię';
    if (a.energy<def.cost) return 'Za mało energii';
    return '';
  }
  function options(s, who) {
    return Object.keys(actions).map(id => {
      const a=s.f[who], def=actions[id], o={id, ...def, reason:blocked(s,who,id)};
      if (def.aim) { o.chance=hitChance(s,who,id); o.damage=damage(s,who,id); }
      if (id==='fire') { o.chance=100; o.damage=fireDamage(a); }
      if (id==='taunt') { o.chance=tauntChance(s,who); o.damage=tauntDamage(a); }
      if (id==='rest') o.gain=restGain(a);
      if (id==='heal') o.gain=healGain(a);
      if (id==='potion') o.gain=40;
      if (id==='step'||id==='back') o.fields=stride(a);
      if (id==='jump') o.fields=leap(a);
      if (id==='push') o.fields=pushFields(a,s.f[1-who]);
      if (def.need) o.uses=a.mag>=def.need ? a.uses[id] : 0;
      return o;
    });
  }

  function act(s, who, id) {
    if (s.winner!==null || s.turn!==who || !actions[id] || blocked(s,who,id)) return null;
    const a=s.f[who], d=s.f[1-who], sign=who?-1:1, def=actions[id], events=[];
    const roll = p => s.rng()*100<p;
    const between = ([lo,hi]) => lo+Math.floor(s.rng()*(hi-lo+1));
    const cheer = n => { s.crowd=clamp(s.crowd+sign*n,-100,100); };
    const advance = n => {
      const from=s.pos[who];
      s.pos[who]+=sign*Math.min(n, distance(s)-1);
      return {from, to:s.pos[who]};
    };
    function wound(n, pierce) {
      const absorbed = pierce ? 0 : Math.min(d.armor, Math.round(n*.6));
      const hadArmor = d.armor>0;
      d.armor -= absorbed;
      d.hp = Math.max(0, d.hp-(n-absorbed));
      return {damage:n, absorbed, broke:hadArmor && d.armor===0};
    }
    function shove(n) {
      const from=s.pos[1-who], to=clamp(from+sign*n, 0, FIELDS-1);
      s.pos[1-who]=to;
      return {from, to, wall:Math.abs(to-from)<n};
    }
    a.energy -= def.cost;
    if (id==='step'||id==='jump') events.push({type:'move', who, id, ...advance(id==='step' ? stride(a) : leap(a))});
    else if (id==='back') {
      const from=s.pos[who], to=clamp(from-sign*stride(a), 0, FIELDS-1);
      s.pos[who]=to; cheer(-5);
      events.push({type:'move', who, id, from, to});
    } else if (def.aim) {
      const chance=hitChance(s,who,id), range=damage(s,who,id);
      const e={type:'attack', who, id, chance, blocked:d.blocking};
      if (id==='charge') e.move=advance(FIELDS);
      e.hit=roll(chance);
      if (e.hit) {
        Object.assign(e, wound(between(range)));
        cheer(def.fame);
        if (id==='push') {
          e.shove=shove(pushFields(a,d));
          if (e.shove.wall) { e.wallDamage=5; d.hp=Math.max(0,d.hp-5); }
        }
        if (id==='charge') e.shove=shove(1);
      } else cheer(-3);
      a.counter=false;
      // Rywal, który zatrzymał broń tarczą, dostaje premię do następnego ciosu.
      if (d.blocking && id!=='push') d.counter=true;
      events.push(e);
    } else if (id==='block') { a.blocking=true; events.push({type:'block', who}); }
    else if (id==='rest') {
      const gain=Math.min(restGain(a), a.maxEnergy-a.energy);
      a.energy+=gain; a.open=true; cheer(-4);
      events.push({type:'rest', who, gain});
    } else if (id==='taunt') {
      const hit=roll(tauntChance(s,who)), drain=hit ? Math.min(d.energy, 5) : 0;
      if (hit) { d.angry=true; d.blocking=false; d.energy-=drain; cheer(8); } else cheer(-4);
      events.push({type:'taunt', who, hit, drain, ...(hit ? wound(between(tauntDamage(a)), true) : {})});
    } else if (id==='cheer') { const n=16+3*a.cha; cheer(n); events.push({type:'cheer', who, gain:n}); }
    else if (id==='fire') { a.uses.fire--; cheer(8); events.push({type:'fire', who, hit:true, ...wound(between(fireDamage(a)), true)}); }
    else if (id==='heal') {
      a.uses.heal--;
      const gain=Math.min(healGain(a), a.maxHp-a.hp);
      a.hp+=gain; events.push({type:'heal', who, gain});
    } else if (id==='potion') {
      a.uses.potion--;
      const gain=Math.min(40, a.maxEnergy-a.energy);
      a.energy+=gain; events.push({type:'potion', who, gain});
    }
    a.lastAction=id; a.angry=false;
    if (d.hp<=0) { s.winner=who; events.push({type:'end', who}); return events; }
    // Początek tury rywala. Jego blok i odsłonięcie trwały do tej chwili.
    s.turn=1-who; s.round++;
    d.blocking=d.open=false;
    d.energy=Math.min(d.maxEnergy, d.energy+3+Math.floor(d.sta/3));
    return events;
  }

  // Rywal korzysta z tych samych opcji i szans, które widzi gracz.
  function choose(s, who) {
    const a=s.f[who], d=s.f[1-who], gap=distance(s);
    const list=options(s,who).filter(o=>!o.reason), can=id=>list.find(o=>o.id===id);
    const low=a.energy<a.maxEnergy*.3, near=gap<=Math.max(reach(a),1);
    const scores=list.map(o=>{
      let n=0;
      if (o.damage) {
        const avg=(o.damage[0]+o.damage[1])/2;
        n=avg*o.chance/100*2.2 - o.cost*.45;
        if (o.chance>45 && avg*.8>=d.hp) n+=40;
        if (o.id==='push') n = (low?13:3) + (d.blocking?8:0) + (gap<reach(a)?9:0);
        if (o.id==='fire') n = gap>2 ? 20 : 9;
      }
      if (o.id==='step') n=near ? -30 : 15;
      if (o.id==='jump') n=gap>=4 ? 16 : 4;
      if (o.id==='back') n=gap<reach(a) ? 11 : low&&near ? 5 : -10;
      if (o.id==='rest') n=low ? (gap>2?26:16) : a.energy<a.maxEnergy*.55&&gap>2 ? 12 : -20;
      if (o.id==='block') n=near&&a.lastAction!=='block' ? 7+(a.hp<a.maxHp*.35?4:0) : -20;
      if (o.id==='taunt') n+=(o.chance>45&&o.damage[0]>=d.hp ? 20 : 0) + (a.lastAction==='taunt' ? -4 : 3);
      if (o.id==='cheer') n=favour(s,who)>=70||a.lastAction==='cheer' ? -10 : 2+a.cha;
      if (o.id==='heal') n=a.hp<a.maxHp*.45 ? 34 : -20;
      if (o.id==='potion') n=low ? 28 : -20;
      return [o.id, n+s.rng()*9];
    });
    return scores.sort((x,y)=>y[1]-x[1])[0]?.[0] ?? (can('rest') ? 'rest' : 'step');
  }
  return {SKILL_BUDGET, FIELDS, skills, weapons, actions, fighter, create, distance, reach, favour, support, options, blocked, act, choose};
})();
if (typeof module!=='undefined') module.exports=Walka;
