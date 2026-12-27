// Testuje lokalny kreator w osobnym profilu Chromium bez zapisów gracza.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

async function test(page) {
  const file = process.argv[2] || path.join(__dirname, '../kreator/index.html');
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  const click = selector => page.locator(selector).click();
  const data = () => page.evaluate(() => hero);
  const oldHero = {name:'Otto', skin:2, hair:4, style:4, beard:3, mood:2, detail:0, points:[0,0,12]};
  await page.goto(pathToFileURL(path.resolve(file)).href);
  const start = await data();
  assert.equal(start.name, '');
  assert.deepEqual(start.points, [0,0,0]);
  assert.equal(await page.locator('#left').innerText(), '12');
  await click('#hex');
  assert.deepEqual(await data(), start);
  await click('#save');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'name');
  await page.locator('#name').fill('Flawiusz');
  await page.keyboard.press('Enter');
  await click('#undo');
  assert.deepEqual(await data(), start);
  await click('#redo');

  // Warianty dotyczą wyłącznie edytowanej cechy.
  await click('#zoom');
  for (const [key,index] of Object.entries({style:7,beard:7,mood:6,detail:5})) {
    const before = await data();
    await click('[data-pick="'+key+'"]');
    await page.locator('.sample').nth(index).click();
    assert.deepEqual(await data(), {...before,[key]:index});
  }
  assert.ok(await page.locator('#closeup').isVisible());
  const face = await data();
  await click('#armor');
  assert.deepEqual(await data(), face);
  const figure = () => page.locator('#figure').innerHTML();
  const armored = await figure();
  await click('#armor');
  assert.notEqual(await figure(), armored);
  await click('#armor');
  for (const attr of [0,2]) {
    for (let i=0; i<6; i++) await click('[data-attr="'+attr+'"][data-step="1"]');
  }
  const built = {...face,points:[6,0,6]};
  assert.deepEqual(await data(), built);
  assert.equal(await page.locator('#kind').textContent(), 'Siłacz');
  assert.equal(await page.locator('[data-attr][data-step="1"]:disabled').count(), 3);
  // Cechy walki mają osobną pulę i nie zmieniają sylwetki.
  await click('[data-pool="skills"]');
  assert.equal(await page.locator('#left').innerText(), '10');
  await click('[data-skill="0"][data-step="1"]');
  assert.deepEqual(await data(), {...built,skills:[1,0,0,0,0]});
  await click('#reset');
  assert.deepEqual(await data(), built);
  await click('[data-pool="points"]');
  await click('#save');
  await click('#reset');
  await page.keyboard.press('Control+z');
  assert.deepEqual(await data(), built);
  await page.keyboard.press('Control+y');
  assert.deepEqual(await data(), face);

  for (const viewport of [{width:390,height:844}, {width:844,height:390}]) {
    await page.setViewportSize(viewport);
    await click('[data-page="stats"]');
    await click('[data-attr="1"][data-step="1"]');
    await click('[data-page="look"]');
    await click('#list');
    await click('.slot button.wood');
    assert.ok(await page.evaluate(() => {
      const book = document.querySelector('#book');
      return book.scrollWidth <= book.clientWidth;
    }));
    await page.getByRole('button', {name:'Wróć',exact:true}).click();
  }
  assert.deepEqual((await data()).points, [0,2,0]);
  await page.reload();
  await click('#list');
  await click('.slot button.wood');
  assert.deepEqual(await data(), built);
  assert.equal(await page.locator('#armor').getAttribute('aria-pressed'), 'false');
  await click('#list');
  await click('#content .action');
  assert.deepEqual(await data(), start);

  await page.evaluate(h => localStorage.setItem('gladiatorzy.creator.v1',
    JSON.stringify([{id:'old',data:h}])), oldHero);
  await click('#list');
  await click('.slot button.wood');
  assert.deepEqual(await data(), {...oldHero,beardColor:oldHero.hair,cloth:0,skills:[0,0,0,0,0]});
  assert.deepEqual(errors, []);
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768}, reducedMotion:'reduce'});
    page.setDefaultTimeout(5000);
    await test(page);
    console.log('OK — kreator gladiatora');
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error);process.exitCode=1});
