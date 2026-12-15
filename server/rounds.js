import { randomInt, randomUUID } from 'node:crypto';
import { dailyGamePlans, songVoteOptionsFor, shoutOutCost, shoutOutStartingTokens, wheelPercentages, wheelThreshold } from '../src/data/games.js';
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

function songPollRounds(state,campaign,now) {
  const options=songVoteOptionsFor(state,campaign);
  const snapshots=state.games.songPolls||[];
  if(campaign.isSample) {
    const interval=6*minute,duration=5*minute;
    const cycle=Math.floor(now/interval)*interval;
    const starts=[cycle-interval,cycle,cycle+interval];
    return starts.map(start=>{const id=`song-vote@${start}`,snapshot=snapshots.find(row=>row.slug===campaign.slug&&row.gameId===id);
      return {id,type:'song-vote',title:'Vote for the Next Song',kind:'song-vote',demoRound:true,
      startAt:new Date(start).toISOString(),endAt:new Date(start+duration).toISOString(),start:clock.format(start),end:clock.format(start+duration),status:now<start?'upcoming':now<start+duration?'live':'ended',
      options:snapshot?.options||options};});
  }
  const day=dateAt(now),start=Date.parse(`${day}T18:00:00+05:30`),end=Date.parse(`${day}T23:00:00+05:30`),id=`song-vote@${start}`;
  const snapshot=snapshots.find(row=>row.slug===campaign.slug&&row.gameId===id);
  return [{id,type:'song-vote',title:'Vote for the Next Song',kind:'song-vote',demoRound:false,
    startAt:new Date(start).toISOString(),endAt:new Date(end).toISOString(),start:clock.format(start),end:clock.format(end),status:now<start?'upcoming':now<end?'live':'ended',
    options:snapshot?.options||options}];
}

export function songPollHistory(state,campaign,now=Date.now()) {
  const snapshots=(state.games.songPolls||[]).filter(row=>row.slug===campaign.slug);
  const votes=(state.games.songVotes||[]).filter(row=>row.slug===campaign.slug);
  const ids=new Set([...snapshots.map(row=>row.gameId),...votes.map(row=>row.gameId)]);
  const currentOptions=songVoteOptionsFor(state,campaign);
  return [...ids].map(gameId=>{
    const snapshot=snapshots.find(row=>row.gameId===gameId);
    const start=Number(gameId.split('@').at(-1));
    const launchedAt=snapshot?.launchedAt|| (Number.isFinite(start)?new Date(start).toISOString():null);
    const endAt=snapshot?.endAt|| (campaign.isSample&&Number.isFinite(start)?new Date(start+5*minute).toISOString():Number.isFinite(start)?new Date(start+5*60*minute).toISOString():null);
    const options=snapshot?.options||currentOptions;
    const rows=votes.filter(vote=>vote.gameId===gameId);
    const leaderboard=options.map(song=>({...song,songId:song.id,votes:rows.filter(vote=>vote.songId===song.id).length}))
      .sort((a,b)=>b.votes-a.votes||options.findIndex(song=>song.id===a.songId)-options.findIndex(song=>song.id===b.songId))
      .map((song,index)=>({...song,rank:index+1}));
    const totalVotes=rows.length,topVotes=leaderboard[0]?.votes||0;
    const leaders=topVotes?leaderboard.filter(row=>row.votes===topVotes):[];
    return {id:gameId,launchedAt,endAt,status:!endAt||now<Date.parse(endAt)?'live':'ended',demoRound:snapshot?.demoRound??!!campaign.isSample,
      totalVotes,winner:leaders.length===1?leaders[0]:null,tiedWinners:leaders.length>1?leaders:[],leaderboard};
  }).sort((a,b)=>Date.parse(b.launchedAt||0)-Date.parse(a.launchedAt||0));
}

export function todayGames(state, campaign, sessionId, now = Date.now()) {
  const entries = state.games.registrations.filter(row=>row.slug === campaign.slug);
  const orders = state.orders.filter(row=>row.slug === campaign.slug);
  const desserts = menuForCampaign(campaign).filter(item=>item[4] === 'Dessert');
  const schedule=scheduleForToday(campaign,entries,now).filter(game=>game.kind!=='song-vote');
  schedule.push(...songPollRounds(state,campaign,now));
  schedule.sort((a,b)=>Date.parse(a.startAt)-Date.parse(b.startAt));
  return schedule.map(game=>{
    const enrolled = entries.filter(row=>row.gameId === game.id);
    const mine = enrolled.find(row=>row.sessionId === sessionId);
    const eligible = orders.filter(order=>order.createdAt >= game.startAt && order.createdAt < game.endAt);
    const options=game.kind==='song-vote'?game.options:[];
    const leaderboard = game.kind === 'relay' ? standings(enrolled, eligible) : game.kind === 'song-vote' ? options.map(song=>({songId:song.id,title:song.title,artist:song.artist,votes:(state.games.songVotes||[]).filter(vote=>vote.slug===campaign.slug&&vote.gameId===game.id&&vote.songId===song.id).length})).sort((a,b)=>b.votes-a.votes||options.findIndex(song=>song.id===a.songId)-options.findIndex(song=>song.id===b.songId)).map((song,index)=>({...song,rank:index+1})) : [];
    const ownVote=(state.games.songVotes||[]).find(vote=>vote.slug===campaign.slug&&vote.gameId===game.id&&vote.sessionId===sessionId);
    const playedIds=new Set((state.games.playedSongs||[]).filter(row=>row.slug===campaign.slug&&row.gameId===game.id).map(row=>row.songId));
    const nextSong=leaderboard.find(song=>!playedIds.has(song.songId)&&song.votes)||null;
    const tokensUsed=(state.games.shoutouts||[]).filter(row=>row.slug===campaign.slug&&row.sessionId===sessionId).reduce((sum,row)=>sum+row.tokens,0);
    const tokenBalance=Math.max(0,shoutOutStartingTokens-tokensUsed);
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
    return {...game,registered:!!mine,registeredTable:mine?.table,beerUnits,leaderboard,totalVotes:game.kind==='song-vote'?leaderboard.reduce((sum,row)=>sum+row.votes,0):undefined,winner,award,options:game.kind==='song-vote'?options:undefined,myVote:ownVote?.songId||null,nextSong,playedSongs:game.kind==='song-vote'?[...(state.games.playedSongs||[]).filter(row=>row.slug===campaign.slug&&row.gameId===game.id)]:undefined,tokenBalance,shoutOutCost};
  });
}

export function submitSongVote(state,campaign,sessionId,input) {
  const game=todayGames(state,campaign,sessionId).find(row=>row.id===input.gameId&&row.kind==='song-vote');
  if(!game||game.status!=='live') fail(409,'Song voting is not open right now.');
  if(!game.options.some(song=>song.id===input.songId)) fail(400,'Choose one of the listed songs.');
  state.games.songPolls||=[];
  if(!state.games.songPolls.some(row=>row.slug===campaign.slug&&row.gameId===game.id)) state.games.songPolls.push({slug:campaign.slug,campaignId:campaign.id,gameId:game.id,launchedAt:game.startAt,endAt:game.endAt,demoRound:game.demoRound,options:game.options.map(({id,title,artist})=>({id,title,artist}))});
  state.games.songVotes||=[];
  const existing=state.games.songVotes.find(row=>row.slug===campaign.slug&&row.gameId===game.id&&row.sessionId===sessionId);
  if(existing){existing.songId=input.songId;existing.updatedAt=new Date().toISOString();}
  else state.games.songVotes.push({slug:campaign.slug,gameId:game.id,sessionId,songId:input.songId,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString()});
  const ranked=todayGames(state,campaign,sessionId).find(row=>row.id===game.id);
  return {message:'Your vote is in.',myVote:input.songId,leaderboard:ranked.leaderboard,nextSong:ranked.nextSong};
}

export function submitShoutOut(state,campaign,sessionId,input) {
  const game=todayGames(state,campaign,sessionId).find(row=>row.id===input.gameId&&row.kind==='shout-out');
  if(!game||game.status!=='live') fail(409,'Shout-outs are closed right now.');
  const message=String(input.message||'').trim().replace(/\s+/g,' ');
  if(message.length<2||message.length>180) fail(400,'Write a shout-out between 2 and 180 characters.');
  state.games.shoutouts||=[];
  const used=state.games.shoutouts.filter(row=>row.slug===campaign.slug&&row.sessionId===sessionId).reduce((sum,row)=>sum+row.tokens,0);
  const balance=Math.max(0,shoutOutStartingTokens-used);
  if(balance<shoutOutCost) fail(409,'You do not have enough demo tokens for a shout-out.');
  const shoutout={id:randomUUID(),slug:campaign.slug,campaignId:campaign.id,gameId:game.id,sessionId,tokens:shoutOutCost,message,createdAt:new Date().toISOString(),status:'new'};
  state.games.shoutouts.push(shoutout);
  return {message:'Your shout-out was sent to the host.',shoutout:{id:shoutout.id,tokens:shoutout.tokens,message:shoutout.message,createdAt:shoutout.createdAt},tokenBalance:balance-shoutOutCost};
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
