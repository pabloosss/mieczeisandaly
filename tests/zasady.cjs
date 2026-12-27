// Sprawdza zasady walki bez przeglądarki: node tests/zasady.cjs
const assert = require('node:assert/strict');
const Walka = require('../kreator/rules.js');
const {rivals} = require('../kreator/rivals.js');
const make = (points=[4,4,4], skills=[2,2,2,2,2], extra) => Walka.fighter({name:'Test',points,skills}, extra);
const start = (a=make(), b=make(), rng=()=>0) => Walka.create(a, b, rng);
const option = (s,id,who=0) => Walka.options(s,who).find(o=>o.id===id);

// Atak wymaga zasięgu. Akcja poza turą lub niedostępna nie zmienia stanu.
let s=start();
const before=JSON.stringify(s);
assert.match(option(s,'normal').reason, /zasięgiem/);
assert.equal(Walka.act(s,0,'normal'), null);
assert.equal(Walka.act(s,1,'rest'), null);
assert.equal(JSON.stringify(s), before);

// Jedna akcja kończy turę, więc drugie kliknięcie jest odrzucone.
assert.equal(Walka.act(s,0,'charge').length, 1);
assert.equal(Walka.act(s,0,'charge'), null);

// Trzy ciosy różnią się celnością, siłą i kosztem.
s=start(); s.pos=[4,5];
const [q,n,h]=['quick','normal','heavy'].map(id=>option(s,id));
assert.ok(q.chance>n.chance && n.chance>h.chance);
assert.ok(q.damage[1]<n.damage[1] && n.damage[1]<h.damage[1]);
assert.ok(q.cost<n.cost && n.cost<h.cost);

// Siła daje obrażenia, atak celność, a wzrost postaci nie zmienia zasięgu.
const strong=start(make([12,0,0])), weak=start(make([0,0,0]));
strong.pos=[4,5]; weak.pos=[4,5];
assert.ok(option(strong,'normal').damage[0]>option(weak,'normal').damage[0]);
assert.equal(option(strong,'normal').chance, option(weak,'normal').chance);
assert.equal(Walka.reach(strong.f[0]), Walka.reach(weak.f[0]));

// Blok osłabia cios i daje kontrę, odpoczynek działa bez energii i odsłania.
s=start(make(),make(),()=>.999); s.pos=[4,5];
Walka.act(s,0,'block');
assert.ok(option(s,'normal',1).chance<n.chance);
Walka.act(s,1,'normal');
assert.ok(s.f[0].counter && !s.f[0].blocking);
s=start(); s.pos=[4,5]; s.f[0].energy=0;
assert.equal(option(s,'rest').reason, '');
Walka.act(s,0,'rest');
assert.ok(s.f[0].energy>0 && option(s,'normal',1).chance>n.chance);

// Odepchnięcie pod murem nie wyrzuca z areny. Magia wymaga punktów i ma limit użyć.
s=start(); s.pos=[8,9];
assert.ok(Walka.act(s,0,'push')[0].shove.wall);
assert.equal(s.pos[1], 9);
assert.match(option(start(make([0,0,0],[0,0,0,0,0])),'fire').reason, /magii/);
s=start(); Walka.act(s,0,'fire');
assert.equal(s.f[0].uses.fire, 1);

// Prowokacja omija pancerz, rośnie z charyzmą i może zabić. Nieudana nie rani.
assert.ok(option(start(make([4,4,4],[0,0,10,0,0])),'taunt').damage[0]>option(start(),'taunt').damage[1]);
s=start(); s.f[1].hp=2;
assert.equal(Walka.act(s,0,'taunt').at(-1).type, 'end');
assert.equal(s.winner, 0);
assert.equal(s.f[1].armor, s.f[1].maxArmor);
s=start(make(),make(),()=>.999);
Walka.act(s,0,'taunt');
assert.equal(s.f[1].hp, s.f[1].maxHp);

// Po nokaucie nie ma dodatkowego ciosu.
s=start(); s.pos=[4,5]; s.f[1].hp=1; s.f[1].armor=0;
assert.equal(Walka.act(s,0,'normal').at(-1).type, 'end');
assert.equal(s.winner, 0);
assert.equal(Walka.act(s,1,'normal'), null);
assert.equal(Walka.act(s,0,'normal'), null);

// Każda walka się kończy, a stan pozostaje w dozwolonych granicach.
let seed=11;
const rng=()=>(seed=(seed*16807)%2147483647)/2147483647;
for (const rival of rivals) for (const points of [[12,0,0],[0,12,0],[0,0,12],[4,4,4],[0,0,0]]) for (let i=0;i<60;i++) {
  s=start(make(points,[3,2,1,3,1]), Walka.fighter(rival,rival), rng);
  let turns=0;
  while (s.winner===null) {
    assert.ok(Walka.act(s, s.turn, Walka.choose(s,s.turn)));
    assert.ok(s.pos[0]>=0 && s.pos[1]<Walka.FIELDS && s.pos[0]<s.pos[1]);
    for (const f of s.f) assert.ok(f.hp>=0 && f.energy>=0 && f.energy<=f.maxEnergy && f.armor>=0);
    assert.ok(++turns<400, 'walka się zapętliła: '+rival.name);
  }
}
console.log('OK — zasady walki');
