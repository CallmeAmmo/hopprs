import {useEffect,useState} from 'react';
import {api} from '../lib/api.js';
import './game-banner.css';

export default function ServiceOrders({campaignId}) {
  const [service,setService]=useState(null), [error,setError]=useState('');
  const [clock,setClock]=useState(Date.now);
  useEffect(()=>{
    let active=true;
    const refresh=()=>api.service(campaignId).then(data=>{if(active){setService(data);setError('');}}).catch(e=>{if(active)setError(e.message);});
    refresh();const timer=setInterval(refresh,5000);
    return ()=>{active=false;clearInterval(timer);};
  },[campaignId]);
  useEffect(()=>{const timer=setInterval(()=>setClock(Date.now()),1000);return()=>clearInterval(timer);},[]);
  const timeLeft=endsAt=>{const seconds=Math.max(0,Math.ceil((Date.parse(endsAt)-clock)/1000));return `${String(Math.floor(seconds/60)).padStart(2,'0')}:${String(seconds%60).padStart(2,'0')}`;};
  async function closeVisit(visit) {
    if (!window.confirm('Confirm the bill has been settled and clear '+visit.table+'? New guests can use the table after it is cleared.')) return;
    try { await api.closeTable(campaignId,visit.id);setService(await api.service(campaignId));setError(''); } catch (err) { setError(err.message); }
  }
  async function markPlayed(poll=service?.songPoll) {
    if(!poll?.nextSong)return;
    try { await api.markSongPlayed(campaignId,poll.id,poll.nextSong.songId);await refreshService();setError(''); }
    catch(err) { setError(err.message); }
  }
  async function refreshService() { const data=await api.service(campaignId);setService(data); }
  return <section className="gb-detail service-orders"><header className="service-orders-heading"><div><small>LIVE EVENT FEED</small><h2>Guest activity & table orders</h2></div><span>Auto-refreshes every 5 sec</span></header>
    {error&&<p role="alert">{error}</p>}
    {!service?<p>Loading receipts…</p>:<>
      {service.songPoll&&<section className="host-song-queue"><div className="host-game-heading"><div><small>LIVE SONG POLL</small><h3>{service.songPoll.status==='live'?'Poll is live':'Next poll'}</h3></div><strong className="host-live-vote-count">{service.songPoll.totalVotes||0}<small>votes</small></strong></div>
        <div className="host-poll-timing"><span>{service.songPoll.status==='live'?`Live now · closes ${service.songPoll.end} IST`:`${service.songPoll.start} IST · ${service.songPoll.status}`}</span><span>{service.songPoll.demoRound?'Accelerated sample round':''}</span></div>
        {service.songPoll.nextSong?<><p className="host-next-song"><small>NEXT IN HOST QUEUE</small><b>{service.songPoll.nextSong.title}</b><span>{service.songPoll.nextSong.artist} · {service.songPoll.nextSong.votes} votes</span></p><button onClick={markPlayed}>Mark played & queue the next leader</button></>:<p>No unplayed song has votes yet.</p>}
        {service.songPoll.playedSongs?.length>0&&<small>Marked played: {service.songPoll.playedSongs.map(song=>song.title).join(' · ')}</small>}
        <details open><summary>Song leaderboard · {service.songPoll.totalVotes||0} total votes</summary><ol className="host-poll-leaderboard">{service.songPoll.leaderboard.map(row=><li key={row.songId}><span><b>{row.title}</b><small>{row.artist}</small></span><strong>{row.votes}</strong><i><em style={{width:`${service.songPoll.leaderboard[0]?.votes?row.votes/service.songPoll.leaderboard[0].votes*100:0}%`}}/></i></li>)}</ol></details>
        {service.songPolls?.length>1&&<details className="host-poll-schedule"><summary>Today’s poll schedule & results</summary>{service.songPolls.map(poll=><article key={poll.id}><div><b>{poll.start}–{poll.end} IST · {poll.status}</b><span>{poll.totalVotes||0} votes</span></div>{poll.nextSong&&<p>Leading: {poll.nextSong.title} · {poll.nextSong.votes} votes</p>}{poll.nextSong&&<button onClick={()=>markPlayed(poll)}>Mark this leader played</button>}</article>)}</details>}
        <small>Playback is handled by the venue host; this demo does not control a music service.</small></section>}
      {service.shoutOutAvailable&&<section className="host-shoutout-inbox"><div className="host-game-heading"><div><small>GUEST MESSAGES</small><h3>Host shout-out inbox</h3></div><strong className="host-live-vote-count">{service.shoutouts.length}<small>messages</small></strong></div>{service.shoutouts.length?service.shoutouts.map(row=><article key={row.id}><div><b>{row.guestName}</b><time>{new Date(row.createdAt).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'})} IST</time></div><p>{row.message}</p><small>{row.tokens} demo tokens · {row.status}</small></article>):<p>No messages yet. Guest shout-outs will appear here in real time.</p>}</section>}
      {service.rounds.map(round=><details key={round.id}><summary>Beer Run · {round.start}–{round.end} IST · {round.status}</summary>
        {round.leaderboard.length?round.leaderboard.map(row=><p key={row.table}>#{row.rank} · {row.table} · {row.points} beers</p>):<p>No tables registered for this round.</p>}</details>)}
      {service.visits?.length>0&&<div className="service-visits">{service.visits.map(visit=><article key={visit.id}><b>{visit.table}</b><span>₹{service.orders.filter(order=>order.visitId===visit.id).reduce((sum,order)=>sum+order.total,0)}</span><button onClick={()=>closeVisit(visit)}>Mark settled & clear</button></article>)}</div>}
      {!service.orders.length?<p>Placed guest orders will appear here.</p>:<div className="service-scroll"><table><thead><tr><th>Placed (IST)</th><th>Receipt / table / guest</th><th>Items</th><th>Total</th></tr></thead><tbody>{[...service.orders].sort((a,b)=>a.table.localeCompare(b.table) || b.createdAt.localeCompare(a.createdAt)).map(o=><tr key={o.id}><td>{new Date(o.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}</td><td>{o.id} · {o.table} · {o.guestName || 'Guest'}</td><td>{o.items.map(i=>i.quantity+' × '+i.name).join(', ')}</td><td>₹{o.total}</td></tr>)}</tbody></table></div>}
    </>}
  </section>;
}
