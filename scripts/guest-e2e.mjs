import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { spawn } from 'node:child_process';
import { cp, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { resolve, join, sep } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright-core';
import { preview } from 'vite';

// Serve the built app against a disposable copy of the API and a controllable round clock.
const root = resolve('.');
const fixture = await mkdtemp(join(root, '.guest-e2e-'));
const apiPort = Number(process.env.HOPPRS_TEST_API_PORT || 4187);
const reservationDate = new Date(Date.now()+7*24*60*60*1000).toISOString().slice(0,10);
const clock = time => writeFile(join(fixture, 'time'), String(Date.parse('2026-12-09T10:' + time + 'Z')));
let api, web, browser, page;
try {
  await cp('server', join(fixture, 'server'), {recursive: true});
  await cp('src/data', join(fixture, 'src/data'), {recursive: true});
  await writeFile(join(fixture, 'package.json'), '{"type":"module"}');
  await clock('00:05');
  await writeFile(join(fixture, 'clock.mjs'), `
    import {readFileSync} from 'node:fs';
    const OriginalDate = Date;
    globalThis.Date = class extends OriginalDate {
      static now() { return Number(readFileSync(new URL('./time', import.meta.url), 'utf8')); }
      constructor(...args) { super(...(args.length ? args : [Date.now()])); }
    };
  `);
  api = spawn(process.execPath, ['--import', './clock.mjs', 'server/index.js'], {
    cwd:fixture, env:{...process.env, HOPPRS_API_PORT:String(apiPort)}, stdio:['ignore','pipe','inherit']
  });
  await new Promise((done, fail) => {
    api.stdout.once('data', done);
    api.once('exit', code => fail(new Error('Fixture API exited with ' + code)));
    api.once('error', fail);
  });
  web = await preview({configFile:false,preview:{host:'127.0.0.1',port:5186,strictPort:true,proxy:{'/api':'http://127.0.0.1:' + apiPort}}});
  const origin = 'http://127.0.0.1:5186';
  browser = await chromium.launch(process.env.HOPPRS_BROWSER ? {executablePath:process.env.HOPPRS_BROWSER} : {channel:'msedge'});

  {
    const host=await browser.newContext({viewport:{width:390,height:844}});
    const friend=await browser.newContext({viewport:{width:390,height:844}});
    const hostPage=await host.newPage(), friendPage=await friend.newPage();
    await hostPage.goto(origin+'/c/the-lantern-terrace');
    await hostPage.getByRole('button',{name:'Venue',exact:true}).click();
    await hostPage.getByRole('button',{name:'Book a reservation'}).click();
    await hostPage.locator('#reservation-name').fill('Host');
    await hostPage.locator('#reservation-date').fill(reservationDate);
    await hostPage.getByRole('button',{name:'Confirm reservation'}).click();
    const reservationText=await hostPage.locator('.reservation-confirmed').innerText();
    const reservationId=reservationText.match(/RSV-[A-F0-9-]+/)[0];
    await hostPage.getByRole('button',{name:'Invite to table'}).click();
    await hostPage.getByPlaceholder('Your name').fill('Host');
    await hostPage.getByRole('button',{name:'Create invitation'}).click();
    const link=await hostPage.getByLabel('Invitation link').inputValue();
    assert.match(link,/invite=/);
    await friendPage.goto(link);
    await friendPage.getByRole('heading',{name:'Join your friends'}).waitFor();
    await friendPage.getByPlaceholder('Your name').fill('Friend');
    await friendPage.getByRole('button',{name:'Join table',exact:true}).click();
    await friendPage.getByText('Friend · You').waitFor();
    await hostPage.getByText('Friend',{exact:true}).waitFor();
    await hostPage.getByRole('button',{name:/Select your table/}).click();
    await hostPage.getByPlaceholder('Your name').fill('Host');
    await hostPage.getByRole('button',{name:'T1',exact:true}).click();
    await hostPage.getByRole('button',{name:'Set table'}).click();
    await friendPage.getByText('T1',{exact:true}).waitFor();
    const third=await browser.newContext({viewport:{width:390,height:844}});
    const thirdPage=await third.newPage();
    await thirdPage.goto(origin+'/c/the-lantern-terrace');
    await thirdPage.getByRole('button',{name:'Join a reservation'}).click();
    await thirdPage.getByPlaceholder('RSV-…').fill('INVALID');
    await thirdPage.getByPlaceholder('Your name').fill('Guest by ID');
    await thirdPage.getByRole('button',{name:'Join reservation',exact:true}).click();
    await thirdPage.getByRole('alert').getByText('Reservation not found. Check the ID and restaurant.').waitFor();
    await thirdPage.getByPlaceholder('RSV-…').fill(reservationId.toLowerCase());
    await thirdPage.getByRole('button',{name:'Join reservation',exact:true}).click();
    await thirdPage.getByText('Guest by ID · You').waitFor();
    await thirdPage.getByText('T1',{exact:true}).waitFor();
    await hostPage.getByText('Guest by ID',{exact:true}).waitFor();
    const visit=(await (await host.request.get(origin+'/api/public/the-lantern-terrace/orders')).json()).visit;
    const admin=await browser.newContext();
    await admin.request.post(origin+'/api/auth/demo',{data:{}});
    await admin.request.post(origin+'/api/campaigns/terrace/table-visits/'+visit.id+'/close',{data:{}});
    const stale=await friend.request.post(origin+'/api/public/the-lantern-terrace/invite/'+visit.id,{data:{name:'Late'}});
    assert.equal(stale.status(),404);
    const closed=await third.request.post(origin+'/api/public/the-lantern-terrace/reservation-join',{data:{reservationId,name:'Late'}});
    assert.equal(closed.status(),409);
    await Promise.all([host.close(),friend.close(),third.close(),admin.close()]);
  }
  // Two independent guests share one visit and the visit ends only through the merchant.
  const one = await browser.newContext(), two = await browser.newContext(), merchant = await browser.newContext();
  const firstGuest = one.request, secondGuest = two.request;
  const path = origin+'/api/public/sunday-coffee-house';
  const joinVisit = async (client,name) => {
    await client.get(path+'/session');
    const response=await client.post(path+'/table',{data:{table:'T9',name}});
    assert.equal(response.status(),200);
    return (await response.json()).visit;
  };
  await firstGuest.get(path+'/session');
  const publicGames=(await (await firstGuest.get(path+'/games')).json()).games;
  assert.equal((await firstGuest.post(path+'/games/register',{data:{gameId:publicGames[0].id,table:'T9'}})).status(),403);
  const reservationResponse=await firstGuest.post(path+'/reservation',{data:{name:'Aman',date:reservationDate,time:'19:00'}});
  const reservationId=(await reservationResponse.json()).reservation.id;
  const visitA=await joinVisit(firstGuest,'Aman');
  const joined=(await secondGuest.post(path+'/reservation-join',{data:{reservationId,name:'Priya'}}));
  assert.equal(joined.status(),200);
  const visitB=(await joined.json()).visit;
  assert.equal(visitA.id,visitB.id);
  const people=(await (await firstGuest.get(path+'/orders')).json()).visit.members;
  assert.deepEqual(people.map(member=>member.name).sort(),['Aman','Priya']);
  assert.equal(people.find(member=>member.name==='Aman').isYou,true);
  const initial=(await (await firstGuest.get(path+'/games')).json()).games;
  const wheel=initial.find(game=>game.kind==='spin');
  assert.equal((await firstGuest.post(path+'/games/register',{data:{gameId:wheel.id}})).status(),200);
  assert.equal((await (await secondGuest.get(path+'/games')).json()).games.find(game=>game.id===wheel.id).registered,true);
  await clock('01:05');
  for (const client of [firstGuest,secondGuest]) {
    const response=await client.post(path+'/orders',{data:{table:'T9',requestId:randomUUID(),items:[{id:'house-lager',quantity:5}]}});
    assert.equal(response.status(),201);
  }
  const sharedHistory=await (await firstGuest.get(path+'/orders')).json();
  assert.equal(sharedHistory.orders.length,2);
  assert.deepEqual(new Set(sharedHistory.orders.map(order=>order.guestName)),new Set(['Aman','Priya']));
  assert.equal(sharedHistory.billedTotal,2950);
  assert.equal((await (await secondGuest.get(path+'/games')).json()).games.find(game=>game.id===wheel.id).beerUnits,10);
  assert.equal((await secondGuest.post(path+'/games/play',{data:{gameId:wheel.id}})).status(),200);
  const sharedAward=(await (await firstGuest.get(path+'/games')).json()).games.find(game=>game.id===wheel.id).award;
  assert.ok(sharedAward && !sharedAward.redeemed);
  const sharedDessert=await (await firstGuest.post(path+'/orders',{data:{table:'T9',requestId:randomUUID(),items:[{id:sharedAward.dessertId,quantity:2}]}})).json();
  assert.equal(sharedDessert.order.discount.percent,sharedAward.percent);
  assert.equal((await (await secondGuest.get(path+'/games')).json()).games.find(game=>game.id===wheel.id).award.redeemed,true);
  await merchant.request.post(origin+'/api/auth/demo',{data:{}});
  assert.equal((await merchant.request.post(origin+'/api/campaigns/cafe/table-visits/'+visitA.id+'/close',{data:{}})).status(),200);
  assert.equal((await (await firstGuest.get(path+'/orders')).json()).visit,null);
  const next=await joinVisit(firstGuest,'Next guest');
  assert.notEqual(next.id,visitA.id);
  const newVisit=await (await firstGuest.get(path+'/orders')).json();
  assert.equal(newVisit.orders.length,0);
  assert.deepEqual(newVisit.visit.members.map(member=>member.name),['Next guest']);
  assert.equal((await (await firstGuest.get(path+'/games')).json()).games.find(game=>game.id===wheel.id).registered,false);
  await Promise.all([one.close(),two.close(),merchant.close()]);
  await clock('00:05');
  page = await browser.newPage({viewport:{width:390,height:844}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('https://fonts.googleapis.com/**', route => route.abort());
  page.setDefaultTimeout(8000);
  const button = name => page.getByRole('button',{name,exact:true});
  const tab = name => page.getByRole('navigation',{name:'Guest navigation'}).getByRole('button',{name:new RegExp(name)});
  const add = async (name, count = 1) => {
    for(let i=0;i<count;i++) await button('Add one ' + name).click();
  };
  const checkout = async () => {
    await tab('Cart').click();
    await page.getByRole('button',{name:/Place order/}).click();
    await page.locator('.order-confirmation h2').waitFor();
    return page.locator('.order-confirmation h2').innerText();
  };
  const expectText = async (locator, text) => {await locator.filter({hasText:text}).first().waitFor();};
  const checkWidth = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Horizontal overflow on ' + page.url());
  await page.goto(origin);
  await page.locator('.restaurant-card').nth(7).waitFor();
  assert.equal(await page.locator('.restaurant-card').count(),16);
  const urls = await page.locator('.restaurant-card').evaluateAll(cards => cards.map(card=>card.href));
  await page.getByPlaceholder('Search restaurants or experiences').fill('HOPPRS Sample Restaurant');
  assert.equal(await page.locator('.restaurant-card').count(),8);
  await page.goto(origin+'/c/afterhours-social');
  const venueUrl = page.url();
  const spectatorGames=await (await page.request.get(origin+'/api/public/afterhours-social/games')).json();
  assert.equal((await page.request.post(origin+'/api/public/afterhours-social/games/register',{data:{gameId:spectatorGames.games[0].id,table:'T1'}})).status(),403);
  await page.locator('.game-strip a').click();
  await page.getByRole('heading',{name:'Table leaderboard'}).waitFor();
  await page.getByRole('button',{name:'Book or join a reservation'}).click();
  await page.getByRole('heading',{name:'Join the experience'}).waitFor();
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await page.getByRole('button',{name:'‹ Tonight'}).click();
  await page.locator('.game-strip button').click();
  await page.getByRole('heading',{name:'Join the experience'}).waitFor();
  assert.equal(await page.locator('.wheel-dialog').count(),0);
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await tab('Venue').click();
  await page.getByRole('button',{name:'Book a reservation',exact:true}).click();
  await page.locator('#reservation-name').fill('Game guest');
  await page.locator('#reservation-date').fill(reservationDate);
  await page.getByRole('button',{name:'Confirm reservation'}).click();
  await page.getByRole('navigation',{name:'Guest navigation'}).getByRole('button',{name:/Tonight/}).click();
  const strip = page.getByRole('region',{name:'Today’s games'});
  const openRace = async visitor => visitor.locator('.game-strip a').click();
  const openWheel = async () => strip.getByRole('button',{name:/Spin the Wheel/i}).click();
  const board = page.locator('.race-page tbody');
  await page.locator('.tonight-programme img').last().waitFor();
  await page.locator('.tonight-programme img').evaluateAll(images=>images.forEach(image=>image.loading='eager'));
  await page.waitForFunction(()=>[...document.querySelectorAll('.tonight-programme img')].every(image=>image.naturalWidth>0));
  for(const name of ['Venue','Menu','Cart','More','Tonight']) {
    await tab(name).click();
    await strip.waitFor();
    assert.equal(await page.locator('.gb-banner').count(),1);
    assert.equal(await page.locator('.guest-hero').count(),0);
  }
  await openRace(page);
  assert.match(page.url(),/\/games\/beer-run/);
  await page.reload();
  await page.getByRole('heading',{name:'Beer Run',exact:true}).waitFor();
  await button('Choose a table').click();
  await page.getByPlaceholder('Your name').fill('Aman');
  await button('T1').click();
  await button('Set table').click();
  await button('Register for this round').click();
  await expectText(page.locator('.joined'),'Registered with T1');
  await button('View beer menu').click();
  assert.equal(await button('Drinks').getAttribute('aria-pressed'),'true');
  for(const beer of ['House lager beer','Wheat beer','Zero-proof lager beer']) await button('Add one '+beer).waitFor();
  await button('All').click();
  await page.waitForFunction(()=>[...document.querySelectorAll('.specials-list img')].every(image=>image.naturalWidth>0));
  assert.equal(await page.locator('.specials-list article').count(),2);
  assert.equal(await page.locator('.restaurant-menu h2').first().innerText(),'Today’s specials');
  await button('Drinks').click();
  await openWheel();
  await button('Register for this round').click();
  await expectText(page.locator('dialog'),'Registered for this round');
  await page.keyboard.press('Escape');
  await add('House lager beer');
  const early = await checkout();
  await button('Order another round').click();
  await add('House lager beer',9);
  await button('Remove one House lager beer').click();
  await add('Zero-proof lager beer');
  await add('House citrus soda');
  await checkWidth();
  const other = await browser.newPage({viewport:{width:1366,height:900}});
  other.on('pageerror', e=>errors.push(e.message));
  await other.route('https://fonts.googleapis.com/**', route=>route.abort());
  await other.goto(venueUrl);
  await other.getByRole('button',{name:'Venue',exact:true}).click();
  await other.getByRole('button',{name:'Book a reservation',exact:true}).click();
  await other.locator('#reservation-name').fill('Guest two');
  await other.locator('#reservation-date').fill(reservationDate);
  await other.getByRole('button',{name:'Confirm reservation'}).click();
  await other.getByRole('navigation',{name:'Guest navigation'}).getByRole('button',{name:/Tonight/}).click();
  await openRace(other);
  const otherButton = name => other.getByRole('button',{name,exact:true});
  await otherButton('Choose a table').click();
  await other.getByPlaceholder('Your name').fill('Guest two');
  await otherButton('T2').click();
  await otherButton('Set table').click();
  await otherButton('Register for this round').click();
  await expectText(other.locator('.joined'),'Registered with T2');
  await clock('01:05');
  const first = await checkout();
  await openWheel();
  await expectText(page.locator('dialog'), '9 / 10 beers');
  assert.equal(await button('Spin the wheel').isDisabled(),true);
  await button('Close wheel').click();
  await button('Order another round').click();
  await add('Wheat beer');
  await clock('01:32');
  const second = await checkout();
  assert.notEqual(first,second);
  const history = page.locator('.guest-order-history');
  await expectText(history.locator(':scope > strong'),'₹3375');
  for(const receipt of [early,first,second]) await expectText(history.locator('article'),receipt);
  await page.reload();
  await expectText(history,second);
  assert.ok((await history.innerText()).includes('IST'));
  await expectText(other.locator('tbody tr').first().locator('td').last(), /^10$/);
  assert.deepEqual(await other.locator('tbody tr').first().locator('td').allTextContents(), ['#1','T1','10']);
  await openWheel();
  await expectText(page.locator('dialog'),'10 / 10 beers');
  await button('Spin the wheel').click();
  const award = page.locator('dialog .earned-reward');
  await expectText(award,'Available today');
  const percent = Number((await award.innerText()).match(/(\d+)%/)[1]);
  assert.ok([10,15,20,25].includes(percent));
  await button('View dessert menu').click();
  await add('Chocolate dessert bites',2);
  const dessert = await checkout();
  const discount = Math.floor(260*percent/100);
  await expectText(page.locator('.receipt-discount'),'−₹'+discount);
  await openRace(page);
  const raceUrl = page.url();
  assert.deepEqual(await board.locator('tr').first().locator('td').allTextContents(), ['#1','T1 · Yours','10']);
  assert.deepEqual(await board.locator('tr').nth(1).locator('td').allTextContents(), ['#2','T2','0']);
  await clock('06:05');
  await expectText(page.locator('.race-clock'),'Final standings');
  await expectText(page.locator('.race-page .earned-reward'),'30% off one Chocolate dessert bites');
  await expectText(other.locator('.race-page .earned-reward'),'Table T1 wins');
  assert.equal(await otherButton('View dessert menu').count(),0);
  await page.reload();
  await button('View dessert menu').click();
  await add('Chocolate dessert bites',2);
  const winningReceipt = await checkout();
  await expectText(page.locator('.receipt-discount'),'Beer Run reward · 30% off dessert · −₹78');
  await button('Order another round').click();
  await add('Chocolate dessert bites');
  await checkout();
  assert.equal(await page.locator('.receipt-discount').count(),0);
  await page.goto(raceUrl);
  await expectText(page.locator('.race-page .earned-reward'),'Used');
  for (const url of urls) {
    await page.goto(url);
    for (const name of ['Tonight','Venue','Menu','Cart','More']) {
      await tab(name).click();
      await strip.getByRole('link',{name:/Beer Run/}).waitFor();
      await strip.getByRole('button',{name:/Spin the Wheel/i}).waitFor();
      assert.equal(await page.locator('.gb-banner').count(),1);
      if(name==='Menu') {
        if(url.endsWith('/afterhours-social')) await expectText(page.locator('.specials h2'),'Trending today');
        await button('Drinks').click();
        await button('Add one Wheat beer').waitFor();
      }
      await checkWidth();
    }
  }
  await page.setViewportSize({width:1366,height:900});
  await page.goto(origin+'/merchant');
  await page.locator('.auth-demo').click();
  await button('Live operations').click();
  await page.locator('.page-heading select').selectOption('pub');
  const service = page.locator('.service-orders');
  for(const receipt of [early,first,second,dessert,winningReceipt]) await expectText(service.locator('tbody tr'),receipt);
  await service.locator('summary').filter({hasText:'ended'}).click();
  await expectText(service.locator('details p'),'#1 · T1 · 10 beers');
  assert.deepEqual(errors,[]);
  console.log('Passed 40 venue tabs, programme photos, food trends, beers in Drinks, two synchronized tables, round-only wheel eligibility, both single-unit discounts, repeat checkout and merchant receipts.');
} catch (error) {
  if (page && !page.isClosed()) console.error((await page.locator('body').innerText()).slice(0,2400));
  throw error;
} finally {
  await browser?.close();
  if (web) await new Promise(done => web.httpServer.close(done));
  if (api && api.exitCode === null && !api.signalCode) {
    const exited = new Promise(done=>api.once('exit',done));
    api.kill();
    await Promise.race([exited,delay(1000)]);
  }
  if (fixture.startsWith(root + sep + '.guest-e2e-')) await rm(fixture,{recursive:true,force:true,maxRetries:5,retryDelay:150});
}




