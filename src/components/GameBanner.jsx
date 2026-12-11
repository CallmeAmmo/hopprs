import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Beer, ChevronRight, Disc3, X } from 'lucide-react';
import { api } from '../lib/api.js';
import { wheelPercentages, wheelThreshold } from '../data/games.js';
import './game-banner.css';

function timeLeft(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return [Math.floor(seconds/3600), Math.floor(seconds/60)%60, seconds%60]
    .map(n=>String(n).padStart(2,'0')).join(':');
}

function timing(game, now) {
  const start = Date.parse(game.startAt), end = Date.parse(game.endAt);
  if (now < start) return {state:'upcoming',label:'Starts in',time:timeLeft(start-now)};
  if (now < end) return {state:'live',label:'Ends in',time:timeLeft(end-now)};
  return {state:'ended',label:'Round complete',time:''};
}

function RoundChoice({rounds, game, onChange}) {
  if (rounds.length < 2) return null;
  return <label className="round-choice">Round <select value={game.id} onChange={e=>onChange(e.target.value)}>
    {rounds.map(row=><option key={row.id} value={row.id}>{row.start} – {row.end} · {row.status}{row.registered?' · Joined':''}</option>)}
  </select></label>;
}

function WheelDialog({children, close}) {
  const ref = useRef(null);
  useEffect(()=>{
    const dialog = ref.current;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  return <dialog ref={ref} className="wheel-dialog" aria-labelledby="wheel-title" onCancel={close}
    onClick={e=>{if(e.target===ref.current) close();}}>
    <div className="wheel-content"><button className="wheel-close" aria-label="Close wheel" onClick={close}><X size={18}/></button>{children}</div>
  </dialog>;
}

export default function GameBanner({slug,table,revision,onChooseTable,onNeedReservation,hasReservation,onMenu,tab,roundId,navigate,onRewards,venueImage,wheelImage}) {
  const [games,setGames] = useState([]);
  const [wheelId,setWheelId] = useState('');
  const [busy,setBusy] = useState(false);
  const [feedback,setFeedback] = useState('');
  const [loadError,setLoadError] = useState('');
  const [offset,setOffset] = useState(0);
  const [tick,setTick] = useState(Date.now);
  const lastFetch = useRef(0);
  const refresh = useCallback(async()=>{
    const request = ++lastFetch.current;
    const result = await api.games(slug);
    if (request !== lastFetch.current) return;
    setGames(result.games);
    onRewards(result.games.map(game=>game.award).filter(Boolean));
    setOffset(result.serverTime-Date.now());
    setTick(Date.now());
    setLoadError('');
  },[slug,onRewards]);
  useEffect(()=>{
    const load = ()=>refresh().catch(e=>setLoadError(e.message));
    load();
    const poll = setInterval(load,2000), timer = setInterval(()=>setTick(Date.now()),1000);
    return ()=>{lastFetch.current++; clearInterval(poll);clearInterval(timer);};
  },[refresh,revision,table]);
  const beerRounds = games.filter(g=>g.kind==='relay');
  const wheelRounds = games.filter(g=>g.kind==='spin');
  const previewGames = games.filter(g=>g.kind==='preview');
  const available = games.find(g=>g.award && !g.award.redeemed && (!g.award.table || g.award.table===table));
  const beer = beerRounds.find(g=>g.id===roundId) || beerRounds[0];
  const wheel = wheelRounds.find(g=>g.id===wheelId) || wheelRounds[0];
  const previewImage = { 'table-trivia':'/assets/community.jpg', 'music-bingo':'/assets/tonight-live-band.jpg', 'mystery-draw':'/assets/gala.jpg', 'last-call-draw':'/assets/tonight-afterhours.jpg' };
  if (!beer && !wheel && previewGames.length) return <section className={`game-strip gb-banner game-count-${Math.min(6,previewGames.length)}`} aria-label="Game previews">{previewGames.map(game=><div className="demo-game-tile" key={game.id} style={{'--guest-game-image':`url("${previewImage[game.id]||'/assets/pub.jpg'}")`}}><span className="game-mark"><Disc3/></span><span className="tile-text"><strong>{game.title}</strong><small>Preview · coming soon</small><small>Demo only · not playable yet</small></span></div>)}</section>;
  if (!games.length) return null;
  if (tab==='beer-run'&&!beer) return <aside role="status" className="gb-placeholder">Beer Run is not currently available at this restaurant.</aside>;
  const now = tick + offset;
  const game = wheelId && wheel ? wheel : (beer || wheel);
  const {state,label,time} = timing(game,now);
  const spinning = game.kind==='spin';
  const wheelProgress=Math.max(0,Math.min(wheel?.beerUnits||0,wheelThreshold));
  async function action() {
    if (!hasReservation) { onNeedReservation(); return; }
    if (state==='upcoming' && !table) { onChooseTable(); return; }
    setBusy(true); setFeedback('');
    try {
      if (state==='upcoming') await api.registerGame(slug,game.id,table);
      else await api.playGame(slug,game.id);
      await refresh();
    } catch(e) { setFeedback(e.message); }
    finally { setBusy(false); }
  }
  function openBeer(id) {setFeedback('');navigate('beer-run',id);}
  function openWheel(id) {setFeedback('');if(!hasReservation){onNeedReservation();return;}if(!table){onChooseTable();return;}setWheelId(id);}
  function menu(category) {setWheelId('');onMenu(category);}
  const controls = <>
    {!hasReservation && <button className="play-action" onClick={onNeedReservation}>Book or join a reservation</button>}
    {hasReservation && state==='upcoming' && !game.registered && <button className="play-action" disabled={busy} onClick={action}>{!table?'Choose a table':'Register for this round'}</button>}
    {!hasReservation && <p>Watch the standings here. Book or join a reservation to participate.</p>}
    {game.registered && <p className="joined">{spinning?'Registered for this round':'Registered with '+game.registeredTable}</p>}
    {state==='live' && !game.registered && <p>Registration closed at the start of this round.</p>}
    {(feedback||loadError) && <p role="alert">{feedback||loadError}</p>}
  </>;
  const reward = game.award && <p className="earned-reward">{game.award.percent}% off one {game.award.dessertName} · {game.award.redeemed?'Used':'Available today'}</p>;
  const tile = round => {
    const clock = timing(round,now);
    return <><span className="game-mark">{round.kind==='spin'?<Disc3/>:<Beer/>}</span><span className="tile-text">
      <strong>{round.title}</strong><small>{clock.label} {clock.time}</small><small>{round.start} – {round.end} IST</small>
    </span><ChevronRight className="tile-arrow" size={17}/></>;
  };
  const lineupCount = [beer, wheel, ...previewGames].filter(Boolean).length;
  const lineupClass = `game-count-${Math.min(6,lineupCount)}`;
  return <>
    {tab!=='beer-run' ? <section className={`game-strip gb-banner ${lineupClass}`} aria-label="Today’s games">
      {beer&&<a style={{'--guest-game-image':`url("${venueImage||'/assets/pub.jpg'}")`}} href={'/c/'+slug+'/games/beer-run?round='+encodeURIComponent(beer.id)} onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();openBeer(beer.id);}}}>{tile(beer)}</a>}
      {wheel&&<button style={{'--guest-game-image':`url("${wheelImage||'/assets/brownie.jpg'}")`}} onClick={()=>openWheel(wheel.id)}>{tile(wheel)}</button>}
      {previewGames.map(preview=><div className="demo-game-tile" key={preview.id} style={{'--guest-game-image':`url("${previewImage[preview.id]||'/assets/pub.jpg'}")`}}><span className="game-mark"><Disc3/></span><span className="tile-text"><strong>{preview.title}</strong><small>Preview · coming soon</small><small>Demo only · not playable yet</small></span></div>)}
    </section> : <section className="race-page gb-detail" aria-labelledby="race-title">
      <button className="race-back" onClick={()=>navigate('programme')}>‹ Tonight</button>
      <header className="race-heading race-graphic" style={{'--guest-game-image':`url("${venueImage||'/assets/pub.jpg'}")`}}><div><small>{game.demoRound?'Practice round':'Today’s challenge'}</small><h1 id="race-title">Beer Run</h1></div><Beer size={36}/></header>
      <div className="race-clock"><div><small>{label}</small><strong>{time || 'Final standings'}</strong></div><span>{game.start} – {game.end} IST</span></div>
      <RoundChoice rounds={beerRounds} game={beer} onChange={openBeer}/>
      {controls}
      <h2>Table leaderboard</h2>
      <table><caption>{beer.leaderboard.length} enrolled tables · updates every 2 seconds</caption><thead><tr><th>Rank</th><th>Table</th><th>Beers ordered</th></tr></thead><tbody>
        {beer.leaderboard.map(row=><tr key={row.table}><td>#{row.rank}</td><td>{row.table}{row.table===table?' · Yours':''}</td><td><span>{row.points}</span><span className="race-points-meter" style={{'--points-width':`${beer.leaderboard[0]?.points?row.points/beer.leaderboard[0].points*100:0}%`}} aria-hidden="true"><i/></span></td></tr>)}
      </tbody></table>
      {!beer.leaderboard.length&&<p>No tables enrolled yet.</p>}
      {beer.winner && <p className="earned-reward">Table {beer.winner} wins 30% off one dessert.</p>}{reward}
      <p>Each beer placed on an enrolled table’s order during play earns one point. First place wins 30% off one dessert. Ties go to the table that reached that total first.</p>
      <button className="play-link" onClick={()=>menu(game.award&&!game.award.redeemed?'Dessert':'Drinks')}>{game.award&&!game.award.redeemed?'View dessert menu':'View beer menu'} <ArrowUpRight size={14}/></button>
    </section>}
    {tab!=='beer-run' && available && <button className="available-prize" onClick={()=>menu('Dessert')}>
      {available.title} · {available.award.percent}% off one {available.award.dessertName} <ArrowUpRight size={14}/>
    </button>}
    {wheelId && wheel && hasReservation && table && <WheelDialog close={()=>setWheelId('')}>
      <small>{wheel.demoRound?'Practice round':'Today’s game'} · {wheel.start} – {wheel.end} IST</small>
      <div className="wheel-graphic" style={{'--guest-game-image':`url("${wheelImage||'/assets/brownie.jpg'}")`}} aria-hidden="true"></div><h2 id="wheel-title">Spin the Wheel</h2><p>{label} {time}</p>
      <RoundChoice rounds={wheelRounds} game={wheel} onChange={openWheel}/>
      <div className="wheel-pointer" aria-hidden="true"><span/></div>
      <div className="gb-wheel" style={{transform:'rotate('+(wheel.award?1035-wheelPercentages.indexOf(wheel.award.percent)*90:0)+'deg)'}}>
        {wheelPercentages.map(percent=><b key={percent}>{percent}%</b>)}
      </div>
      <div className="wheel-progress"><div><span>Table progress</span><strong>{wheel.beerUnits} / {wheelThreshold} beers</strong></div><div className="wheel-progress-track" role="progressbar" aria-label="Beers ordered by your table" aria-valuemin={0} aria-valuemax={wheelThreshold} aria-valuenow={wheelProgress}><i style={{width:`${wheelProgress/wheelThreshold*100}%`}}/></div><small>{wheelProgress===wheelThreshold?'Milestone reached · your spin is ready':`${wheelThreshold-wheelProgress} more ${wheelThreshold-wheelProgress===1?'beer':'beers'} to unlock one spin`}</small></div>
      <p>Register before the start. Your table orders 10 beers during play to spin once for a discount on one dessert.</p>
      {controls}{reward}
      {state==='live' && wheel.registered && !wheel.award && <button className="play-action" disabled={busy||wheel.beerUnits<wheelThreshold} onClick={action}>Spin the wheel</button>}
      <button className="play-link" onClick={()=>menu(wheel.award?'Dessert':'Drinks')}>{wheel.award?'View dessert menu':'View beer menu'} <ArrowUpRight size={14}/></button>
    </WheelDialog>}
  </>;
}
