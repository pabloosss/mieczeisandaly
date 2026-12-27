// Przechodzi z kreatora na arenę i rozgrywa walki w osobnym profilu Chromium.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

async function test(page) {
  const file = process.argv[2] || path.join(__dirname, '../kreator/index.html');
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type()==='error') errors.push(message.text()); });
  const click = selector => page.locator(selector).click();
  const ready = () => page.waitForFunction(() => duel && (!duel.busy || !document.querySelector('#result').hidden));
  await page.addInitScript(() => { window.arenaSpeed=.04; });
  await page.goto(pathToFileURL(path.resolve(file)).href);
  // Bez imienia gracz zostaje w kreatorze.
  await click('#fight');
  assert.ok(await page.locator('#arena').isHidden());
  await page.locator('#name').fill('Flawiusz');
  await click('[data-pick="style"]');
  await page.locator('.sample').nth(5).click();
  for (let i=0;i<12;i++) await click(`[data-attr="${i%3}"][data-step="1"]`);
  await click('#fight');
  await page.getByRole('button',{name:'Rozdaj punkty'}).click();
  assert.equal(await page.locator('[data-pool="skills"]').getAttribute('aria-pressed'), 'true');
  for (let i=0;i<10;i++) await click(`[data-skill="${i%5}"][data-step="1"]`);
  await click('#fight');
  await ready();
  assert.ok(await page.locator('#app').isHidden());
  assert.deepEqual(await page.evaluate(() => ({name:arenaHero.name,style:arenaHero.style,points:arenaHero.points,saved:readSaves().length})),
    {name:'Flawiusz',style:5,points:[4,4,4],saved:1});
  // Niedostępna akcja wyjaśnia powód. Dwuklik rozlicza jedną akcję.
  await page.locator('[data-move="heavy"]').click({force:true});
  assert.match(await page.locator('#log').innerText(), /poza zasięgiem/);
  assert.equal(await page.evaluate(() => duel.state.round), 1);
  await page.locator('[data-move="step"]').dblclick();
  await ready();
  assert.equal(await page.evaluate(() => duel.state.round), 3);

  const fight = async () => {
    for (let i=0; i<150 && await page.locator('#result').isHidden(); i++) {
      await page.evaluate(() => tryMove(Walka.choose(duel.state,0)));
      await ready();
    }
    assert.ok(await page.locator('#result').isVisible());
  };
  await page.evaluate(() => { duel.state.f[1].hp=5; });
  await page.evaluate(() => { duel.state.rng=()=>0; });
  await fight();
  assert.match(await page.locator('#verdict').innerText(), /Zwycięstwo/);
  // Rewanż zaczyna od zera, kolejny rywal jest inny.
  await page.getByRole('button',{name:'Rewanż'}).click();
  await ready();
  assert.equal(await page.evaluate(() => duel.state.f[0].hp===duel.state.f[0].maxHp && rivalIndex), 0);
  await page.evaluate(() => { duel.state.f[0].hp=1; duel.state.f[0].armor=0; duel.state.rng=()=>.3; duel.state.f[1].atk=40; duel.state.f[1].maxHp=duel.state.f[1].hp=900; });
  await fight();
  assert.match(await page.locator('#verdict').innerText(), /Porażka/);
  // Po kolei wszyscy rywale, na trzech rozmiarach ekranu.
  const sizes=[{width:1366,height:768},{width:390,height:844},{width:844,height:390},{width:1366,height:768}];
  await page.getByRole('button',{name:'Rewanż'}).click();
  for (let i=0;i<4;i++) {
    await page.setViewportSize(sizes[i]);
    await ready();
    assert.equal(await page.evaluate(() => rivalIndex), i);
    const outside = await page.locator('.move').evaluateAll(list => list.filter(b => {
      const r=b.getBoundingClientRect(); return r.left<0||r.right>innerWidth||r.bottom>innerHeight||r.width<40;
    }).length);
    assert.equal(outside, 0);
    await page.evaluate(() => { duel.state.f[0].hp=duel.state.f[0].maxHp=9999; });
    await fight();
    if (i<3) await page.getByRole('button',{name:'Następny rywal'}).click();
  }
  assert.match(await page.locator('#verdict').innerText(), /Mistrz/);
  await page.getByRole('button',{name:'Wróć do kreatora'}).click();
  assert.equal(await page.locator('#name').inputValue(), 'Flawiusz');
  // Wyjście w trakcie walki i powrót.
  await click('#fight'); await ready();
  await click('#leave');
  await page.getByRole('button',{name:'Wyjdź',exact:true}).last().click();
  assert.ok(await page.locator('#app').isVisible());
  // Zablokowany zapis nie zatrzymuje walki.
  await page.evaluate(() => { Storage.prototype.setItem=()=>{throw Error('blokada')}; setHero({...hero,name:'Bez zapisu'},null); });
  await click('#fight'); await ready();
  assert.equal(await page.evaluate(() => duel.state.f[0].name), 'Bez zapisu');
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768}});
    page.setDefaultTimeout(15000);
    await test(page);
    console.log('OK — arena');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode=1; });
