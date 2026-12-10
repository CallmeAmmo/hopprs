import { randomInt } from 'node:crypto';
import { dailyGamePlans, wheelPercentages, wheelThreshold } from '../src/data/games.js';
import { menuForCampaign } from '../src/data/menus.js';
import { dessertDiscount } from '../src/data/rewards.js';

const minute = 60_000;
const clock = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Kolkata', hour:'2-digit', minute:'2-digit', second:'2-digit'});
const dateAt = ms => new Date(ms + 330 * minute).toISOString().slice(0, 10);
const fail = (status, message) => { throw Object.assign(new Error(message), {status}); };
const beers = order => order.items.reduce((sum, line) => sum + (line.category === 'Beer' ? line.quantity : 0), 0);

export function rounds(campaign, now = Date.now()) {
  return dailyGamePlans(campaign.menuKey || campaign.id, new Date(now)).map(plan => {
    let start = Date.parse(plan.startAt), end = Date.parse(plan.endAt);
    if (campaign.isSample) {
      const cycle = Math.floor(now / (6 * minute)) * 6 * minute;
      start = cycle + minute;
      end = cycle + 6 * minute;
    }
    return {...plan, id:plan.id + '@' + start, type:plan.id, demoRound:!!campaign.isSample,
      startAt:new Date(start).toISOString(), endAt:new Date(end).toISOString(),
      start:clock.format(start), end:clock.format(end),
      status:now < start ? 'upcoming' : now < end ? 'live' : 'ended'};
  });
}

function standings(entries, orders) {
  const tables = new Map(entries.map(row => [row.table,{table:row.table,points:0,lastBeer:Infinity}]));
  for (const [index, order] of orders.entries()) {
    const row = tables.get(order.table.toUpperCase());
    const units = beers(order);
    if (row && units && entries.some(entry=>entry.table===order.table.toUpperCase() && (!entry.visitId || entry.visitId===order.visitId))) {
      row.points += units;
      row.lastBeer = index;
    }
  }
  return [...tables.values()].sort((a,b) => b.points-a.points || a.lastBeer-b.lastBeer || a.table.localeCompare(b.table))
    .map(({points, table}, index) => ({rank:index+1, points, table}));
}

function scheduleForToday(campaign, entries, now) {
  const scheduled = rounds(campaign,now);
  if (!campaign.isSample) return scheduled;
  const today = dateAt(now);
  if (scheduled[0].status === 'live' && dateAt(now + 6*minute) === today) {
    scheduled.push(...rounds(campaign,now + 6*minute).map(game=>({...game,status:'upcoming'})));
  }
  const ids = new Set(entries.map(row=>row.gameId));
  for (const id of ids) {
    const start = Number(id.split('@')[1]);
    if (!Number.isFinite(start) || start+5*minute > now || dateAt(start) !== today) continue;
    const previous = rounds(campaign,start).find(game=>game.id === id);
    if (previous) scheduled.push({...previous,status:'ended'});
  }
  return scheduled;
}

export function todayGames(state, campaign, sessionId, now = Date.now()) {
  const entries = state.games.registrations.filter(row=>row.slug === campaign.slug);
  const orders = state.orders.filter(row=>row.slug === campaign.slug);
  const desserts = menuForCampaign(campaign).filter(item=>item[4] === 'Dessert');
  return scheduleForToday(campaign, entries, now).map(game=>{
    const enrolled = entries.filter(row=>row.gameId === game.id);
    const mine = enrolled.find(row=>row.sessionId === sessionId);
    const eligible = orders.filter(order=>order.createdAt >= game.startAt && order.createdAt < game.endAt);
    const leaderboard = game.kind === 'relay' ? standings(enrolled, eligible) : [];
    const winner = game.status === 'ended' && leaderboard[0]?.points > 0 ? leaderboard[0].table : null;
    const beerUnits = mine && game.kind === 'spin' ? eligible.reduce((sum,order)=>sum+(order.visitId===sessionId ? beers(order) : 0),0) : 0;
    let award = null;
    if (game.kind === 'spin') {
      const spin = state.games.spins.find(row=>row.slug===campaign.slug && row.sessionId===sessionId && row.gameId===game.id);
      if (spin) award = {source:'wheel',percent:spin.percent,dessertId:spin.dessertId,redeemed:!!spin.redeemedAt};
    } else if (winner && mine?.table === winner) {
      const redeemed = orders.some(order=>order.discount?.source==='beer-run' && order.discount.gameId===game.id && order.visitId===sessionId);
      award = {source:'beer-run',percent:30,table:winner,dessertId:desserts[0][0],redeemed};
    }
    if (award) {
      award.gameId = game.id;
      award.dessertName = desserts.find(item=>item[0]===award.dessertId)?.[1];
    }
    return {...game,registered:!!mine,registeredTable:mine?.table,beerUnits,leaderboard,winner,award};
  });
}

export function redeemReward(state, campaign, sessionId, table, lines) {
  const rewards = todayGames(state,campaign,sessionId).map(game=>game.award).filter(Boolean);
  // Honor already issued wheel awards from earlier versions of the menu.
  for (const spin of state.games.spins) {
    if (spin.slug===campaign.slug && spin.sessionId===sessionId && !spin.redeemedAt &&
        dateAt(Date.parse(spin.at))===dateAt(Date.now()) && !rewards.some(row=>row.gameId===spin.gameId)) {
      rewards.push({source:'wheel',gameId:spin.gameId,percent:spin.percent,dessertId:spin.dessertId});
    }
  }
  const discount = dessertDiscount(rewards,lines,table);
  if (discount?.source==='wheel') {
    const spin = state.games.spins.find(row=>row.slug===campaign.slug && row.sessionId===sessionId && row.gameId===discount.gameId);
    spin.redeemedAt = new Date().toISOString();
  }
  return discount;
}

export function gameAction(state,campaign,sessionId,action,input) {
  const game = todayGames(state,campaign,sessionId).find(game=>game.id===input.gameId);
  if (!game) fail(409,'This round has closed.');
  if (action === 'register') {
    if (game.status !== 'upcoming') fail(409,'Registration closed when this round started.');
    const table = String(input.table||'').trim().toUpperCase();
    if (!/^[A-Z0-9 -]{1,24}$/.test(table)) fail(400,'Choose your table first.');
    if (!game.registered) state.games.registrations.push({slug:campaign.slug,gameId:game.id,sessionId,visitId:sessionId,table,registeredAt:new Date().toISOString()});
    return {message:'Registered for this round.'};
  }
  if (action !== 'play' || game.kind !== 'spin') fail(400,'Beer Run scores come from placed beer orders.');
  if (game.status !== 'live' || !game.registered) fail(409,'Register before the round and spin during play.');
  if (game.award) return {award:game.award};
  if (game.beerUnits < wheelThreshold) fail(409,'Order 10 beers during this round to unlock your spin.');
  const desserts = menuForCampaign(campaign).filter(item=>item[4]==='Dessert');
  const dessert = desserts[randomInt(desserts.length)];
  const percent = wheelPercentages[randomInt(wheelPercentages.length)];
  state.games.spins.push({slug:campaign.slug,gameId:game.id,sessionId,percent,dessertId:dessert[0],at:new Date().toISOString()});
  return {award:{percent,dessertName:dessert[1]}};
}
