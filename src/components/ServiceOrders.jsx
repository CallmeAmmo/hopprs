import {useEffect,useState} from 'react';
import {api} from '../lib/api.js';
import './game-banner.css';

export default function ServiceOrders({campaignId}) {
  const [service,setService]=useState(null), [error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    const refresh=()=>api.service(campaignId).then(data=>{if(active){setService(data);setError('');}}).catch(e=>{if(active)setError(e.message);});
    refresh();const timer=setInterval(refresh,5000);
    return ()=>{active=false;clearInterval(timer);};
  },[campaignId]);
  async function closeVisit(visit) {
    if (!window.confirm('Confirm the bill has been settled and clear '+visit.table+'? New guests can use the table after it is cleared.')) return;
    try { await api.closeTable(campaignId,visit.id);setService(await api.service(campaignId));setError(''); } catch (err) { setError(err.message); }
  }
  async function markPlayed() {
    if(!service?.songPoll?.nextSong)return;
    try { await api.markSongPlayed(campaignId,service.songPoll.id,service.songPoll.nextSong.songId);await refreshService();setError(''); }
    catch(err) { setError(err.message); }
  }
  async function refreshService() { const data=await api.service(campaignId);setService(data); }
  return <section className="gb-detail service-orders"><h2>Table orders</h2>
    {error&&<p role="alert">{error}</p>}
    {!service?<p>Loading receipts…</p>:<>
      {service.songPoll&&<section className="host-song-queue"><div><small>LIVE SONG POLL</small><h3>Next in the host queue</h3></div>{service.songPoll.nextSong?<><p><b>{service.songPoll.nextSong.title}</b> · {service.songPoll.nextSong.artist} · {service.songPoll.nextSong.votes} votes</p><button onClick={markPlayed}>Mark played & queue the next leader</button></>:<p>No unplayed song has votes yet.</p>}{service.songPoll.playedSongs?.length>0&&<small>Marked played: {service.songPoll.playedSongs.map(song=>song.title).join(' · ')}</small>}<details><summary>Full song leaderboard</summary>{service.songPoll.leaderboard.map(row=><p key={row.songId}>#{row.rank} · {row.title} · {row.votes} votes</p>)}</details><small>Playback is handled by the venue host; this demo does not control a music service.</small></section>}
      {service.shoutouts?.length>0&&<section className="host-shoutout-inbox"><div><small>GUEST MESSAGES</small><h3>Host shout-out inbox</h3></div>{service.shoutouts.map(row=><article key={row.id}><div><b>{row.guestName}</b><time>{new Date(row.createdAt).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata'})} IST</time></div><p>{row.message}</p><small>{row.tokens} demo tokens · {row.status}</small></article>)}</section>}
      {service.rounds.map(round=><details key={round.id}><summary>Beer Run · {round.start}–{round.end} IST · {round.status}</summary>
        {round.leaderboard.length?round.leaderboard.map(row=><p key={row.table}>#{row.rank} · {row.table} · {row.points} beers</p>):<p>No tables registered for this round.</p>}</details>)}
      {service.visits?.length>0&&<div className="service-visits">{service.visits.map(visit=><article key={visit.id}><b>{visit.table}</b><span>₹{service.orders.filter(order=>order.visitId===visit.id).reduce((sum,order)=>sum+order.total,0)}</span><button onClick={()=>closeVisit(visit)}>Mark settled & clear</button></article>)}</div>}
      {!service.orders.length?<p>Placed guest orders will appear here.</p>:<div className="service-scroll"><table><thead><tr><th>Placed (IST)</th><th>Receipt / table / guest</th><th>Items</th><th>Total</th></tr></thead><tbody>{[...service.orders].sort((a,b)=>a.table.localeCompare(b.table) || b.createdAt.localeCompare(a.createdAt)).map(o=><tr key={o.id}><td>{new Date(o.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})}</td><td>{o.id} · {o.table} · {o.guestName || 'Guest'}</td><td>{o.items.map(i=>i.quantity+' × '+i.name).join(', ')}</td><td>₹{o.total}</td></tr>)}</tbody></table></div>}
    </>}
  </section>;
}
