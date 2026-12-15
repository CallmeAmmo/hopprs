import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Gamepad2, Music2, RotateCw, Save, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api.js';
import { defaultSongVoteConfig, workspaceGameCatalog } from '../data/games.js';

const defaults = Object.fromEntries(workspaceGameCatalog.map(game => [game.key, true]));
const istDateTime = value => value ? new Date(value).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})+' IST' : 'Launch time unavailable';

export default function RestaurantGames({ onNotice, onGamesChange, campaigns = [], activeCampaignId }) {
  const [games, setGames] = useState(defaults), [saved, setSaved] = useState(defaults);
  const [songVoteConfig,setSongVoteConfig]=useState(defaultSongVoteConfig), [savedSongVoteConfig,setSavedSongVoteConfig]=useState(defaultSongVoteConfig);
  const [loading, setLoading] = useState(true), [busy, setBusy] = useState(false), [selectedGameKey,setSelectedGameKey]=useState('');
  const [detailCampaignId,setDetailCampaignId]=useState(activeCampaignId||campaigns[0]?.id||''), [service,setService]=useState(null), [serviceError,setServiceError]=useState('');
  const selectedGame=workspaceGameCatalog.find(game=>game.key===selectedGameKey);
  const detailCampaign=campaigns.find(item=>item.id===detailCampaignId)||campaigns.find(item=>item.id===activeCampaignId)||campaigns[0];

  useEffect(() => {
    let active = true;
    api.workspaceGames().then(result => {
      if (active) { const config={songs:result.songVoteConfig?.songs||defaultSongVoteConfig.songs};setGames({...defaults,...result.games});setSaved({...defaults,...result.games});setSongVoteConfig(config);setSavedSongVoteConfig(config);onGamesChange(result.games); }
    }).catch(error => onNotice(error.message, true)).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [onNotice,onGamesChange]);

  useEffect(()=>{if(activeCampaignId&&!selectedGameKey)setDetailCampaignId(activeCampaignId);},[activeCampaignId,selectedGameKey]);
  useEffect(()=>{
    if(!selectedGameKey||!detailCampaign?.id){setService(null);return;}
    let active=true;
    const refresh=()=>api.service(detailCampaign.id).then(data=>{if(active){setService(data);setServiceError('');}}).catch(error=>{if(active)setServiceError(error.message);});
    refresh();const timer=setInterval(refresh,5000);
    return()=>{active=false;clearInterval(timer);};
  },[selectedGameKey,detailCampaign?.id]);

  const dirty=JSON.stringify(games)!==JSON.stringify(saved)||JSON.stringify(songVoteConfig)!==JSON.stringify(savedSongVoteConfig);
  const validSongConfig=songVoteConfig.songs.length>=2&&songVoteConfig.songs.length<=10&&songVoteConfig.songs.every(song=>song.title.trim()&&song.title.length<=80&&song.artist.length<=80)&&new Set(songVoteConfig.songs.map(song=>song.title.trim().toLowerCase())).size===songVoteConfig.songs.length;
  const save=async()=>{
    if(!validSongConfig){onNotice('Use 2–10 unique song titles.',true);return;}
    setBusy(true);
    try{const result=await api.saveWorkspaceGames(games,songVoteConfig);const config={songs:result.songVoteConfig?.songs||songVoteConfig.songs};setGames(result.games);setSaved(result.games);setSongVoteConfig(config);setSavedSongVoteConfig(config);onGamesChange(result.games);onNotice('Restaurant games and song options saved.');}
    catch(error){onNotice(error.message,true);}finally{setBusy(false);}
  };
  const updateSong=(index,key,value)=>setSongVoteConfig(current=>({...current,songs:current.songs.map((song,songIndex)=>songIndex===index?{...song,[key]:value}:song)}));
  const history=service?.songPollHistory||[];
  const polls=useMemo(()=>{
    const combined=new Map(history.map(poll=>[poll.id,poll]));
    for(const poll of service?.songPolls||[]) if(poll.status==='live'||poll.totalVotes) if(!combined.has(poll.id)) combined.set(poll.id,{...poll,launchedAt:poll.startAt});
    return [...combined.values()].sort((a,b)=>Date.parse(b.launchedAt||0)-Date.parse(a.launchedAt||0));
  },[history,service]);

  if(loading)return <section className="operations-page restaurant-games-page"><div className="studio-loading">Loading restaurant games…</div></section>;
  if(selectedGame)return <section className="operations-page restaurant-games-page restaurant-game-detail">
    <div className="game-detail-top"><button className="game-detail-back" onClick={()=>setSelectedGameKey('')}><ArrowLeft size={15}/> All games</button><button className="dashboard-primary" onClick={save} disabled={busy||!dirty||!validSongConfig}><Save size={15}/>{busy?'Saving…':'Save changes'}</button></div>
    <header className="game-detail-heading"><div className="restaurant-game-icon"><Gamepad2 size={20}/></div><div><span className="section-kicker">{selectedGame.type} · GAME DETAILS</span><h1>{selectedGame.title}</h1><p>{selectedGame.description}</p></div><label className="restaurant-game-toggle"><input type="checkbox" checked={!!games[selectedGame.key]} onChange={event=>setGames(current=>({...current,[selectedGame.key]:event.target.checked}))}/><span aria-hidden="true"/><b>{games[selectedGame.key]?'Available':'Unavailable'}</b></label></header>
    {!games[selectedGame.key]&&<div className="restaurant-games-note"><ShieldCheck size={17}/><span><b>This game is unavailable to guests</b><small>Turn it on above and save to make it available on the restaurant’s guest campaigns.</small></span></div>}
    {selectedGame.kind==='song-vote'&&<>
      <section className="song-poll-settings" aria-labelledby="song-poll-settings-title">
        <header><div><span className="section-kicker">SONG OPTIONS</span><h2 id="song-poll-settings-title">Build the poll playlist</h2><p>Guests can vote for these tracks. The song with the most votes leads the host’s queue.</p></div><span className="song-poll-count">{songVoteConfig.songs.length}/10 songs</span></header>
        <div className="song-poll-options">{songVoteConfig.songs.map((song,index)=><article key={song.id||index}><span>{String(index+1).padStart(2,'0')}</span><label>Song title<input value={song.title} maxLength={80} onChange={event=>updateSong(index,'title',event.target.value)} placeholder="Enter a song title"/></label><label>Artist<input value={song.artist} maxLength={80} onChange={event=>updateSong(index,'artist',event.target.value)} placeholder="Artist name (optional)"/></label><button type="button" disabled={songVoteConfig.songs.length<=2} aria-label={`Remove ${song.title||`song ${index+1}`}`} onClick={()=>setSongVoteConfig(current=>({...current,songs:current.songs.filter((_,songIndex)=>songIndex!==index)}))}>Remove</button></article>)}</div>
        <button type="button" className="song-poll-add" disabled={songVoteConfig.songs.length>=10} onClick={()=>setSongVoteConfig(current=>({...current,songs:[...current.songs,{id:`custom-${Date.now()}`,title:'',artist:''}]}))}>＋ Add a song option</button>
        {!validSongConfig&&<p className="song-poll-validation" role="status">Add 2–10 unique song titles before saving.</p>}
      </section>
      <section className="game-poll-history"><header className="game-history-heading"><div><span className="section-kicker">LIVE RESULTS & HISTORY</span><h2>Poll leaderboard</h2><p>Live votes refresh every five seconds. Completed polls retain the song list and ranking from launch.</p></div><label>Campaign<select value={detailCampaign?.id||''} onChange={event=>{setDetailCampaignId(event.target.value);setService(null);}}>{campaigns.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label></header>
        {serviceError&&<p className="game-history-error" role="alert">{serviceError}</p>}
        {!service&&!serviceError?<p className="game-history-empty">Loading poll activity…</p>:!polls.length?<p className="game-history-empty">No polls have received votes for this campaign yet. New activity will appear here automatically.</p>:<div className="game-history-list">{polls.map(poll=><article className="game-poll-record" key={poll.id}><header><div><span className={`game-poll-status ${poll.status==='live'?'is-live':''}`}><i/>{poll.status==='live'?'LIVE POLL':'COMPLETED'}</span><time>{istDateTime(poll.launchedAt)}</time></div><strong>{poll.totalVotes||0}<small>votes</small></strong></header>
          <p className="game-poll-winner">{poll.winner?<><span>{poll.status==='live'?'Leading song':'Winning song'}</span><b>{poll.winner.title}</b><small>{poll.winner.artist}{poll.winner.votes===1?' · 1 vote':` · ${poll.winner.votes} votes`}</small></>:poll.tiedWinners?.length?<><span>Top songs (tie)</span><b>{poll.tiedWinners.map(row=>row.title).join(' · ')}</b><small>{poll.tiedWinners[0].votes} votes each</small></>:<><span>{poll.status==='live'?'Leading song':'Result'}</span><b>Waiting for votes</b><small>No votes in this poll yet</small></>}</p>
          <details><summary>Full ranking · {poll.leaderboard?.length||0} songs</summary><ol className="host-poll-leaderboard">{(poll.leaderboard||[]).map(row=><li key={row.songId}><span><b>{row.title}</b><small>{row.artist}</small></span><strong>{row.votes}</strong><i><em style={{width:`${poll.leaderboard?.[0]?.votes?row.votes/poll.leaderboard[0].votes*100:0}%`}}/></i></li>)}</ol></details>
        </article>)}</div>}
      </section>
    </>}
    {selectedGame.kind==='shout-out'&&<section className="game-poll-history"><header className="game-history-heading"><div><span className="section-kicker">LIVE HOST INBOX</span><h2>Guest shout-outs</h2><p>Messages sent by guests appear here as they come in.</p></div><label>Campaign<select value={detailCampaign?.id||''} onChange={event=>{setDetailCampaignId(event.target.value);setService(null);}}>{campaigns.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label></header>{serviceError&&<p className="game-history-error" role="alert">{serviceError}</p>}{!service?<p className="game-history-empty">Loading shout-outs…</p>:service.shoutouts?.length?<div className="game-shoutout-list">{service.shoutouts.map(row=><article key={row.id}><header><b>{row.guestName}</b><time>{istDateTime(row.createdAt)}</time></header><p>{row.message}</p><small>{row.tokens} demo tokens · {row.status}</small></article>)}</div>:<p className="game-history-empty">No shout-outs yet. New guest messages will appear here automatically.</p>}</section>}
    {selectedGame.kind==='relay'&&<section className="game-poll-history"><span className="section-kicker">ROUND RESULTS</span><h2>Beer Run leaderboard</h2>{service?.rounds?.length?service.rounds.map(round=><details key={round.id}><summary>{round.start}–{round.end} IST · {round.status}</summary>{round.leaderboard.length?round.leaderboard.map(row=><p key={row.table}>#{row.rank} · {row.table} · {row.points} beers</p>):<p>No tables registered for this round.</p>}</details>):<p className="game-history-empty">Round activity will appear here when available.</p>}</section>}
    {!['song-vote','shout-out','relay'].includes(selectedGame.kind)&&<section className="game-poll-history"><span className="section-kicker">GAME ACTIVITY</span><h2>{selectedGame.title}</h2><p>{selectedGame.kind==='spin'?'Guest rewards and wheel activity are managed by the campaign rules and appear in live operations.':'This game is a guest preview and is not available for play yet.'}</p></section>}
    <p className="editor-hint"><RotateCw size={13}/> Activity refreshes automatically. Campaign game results are demo data until connected to venue systems.</p>
  </section>;

  return <section className="operations-page restaurant-games-page">
    <div className="page-heading"><div><span className="section-kicker">RESTAURANT SETUP</span><h1>Games</h1><p>Enable a game, then open its details to manage options and follow activity.</p></div><button className="dashboard-primary" onClick={save} disabled={busy||!dirty||!validSongConfig}><Save size={15}/>{busy?'Saving…':'Save changes'}</button></div>
    <div className="restaurant-games-note"><ShieldCheck size={17}/><span><b>Shared restaurant settings</b><small>Game availability and poll songs apply across this restaurant’s campaigns.</small></span></div>
    <div className="restaurant-games-grid">{workspaceGameCatalog.map(game=><article className={`restaurant-game-card ${games[game.key]?'enabled':''}`} key={game.key}>
      <div className="restaurant-game-icon">{game.kind==='song-vote'?<Music2 size={20}/>:<Gamepad2 size={20}/>}</div><div className="restaurant-game-copy"><span className="section-kicker">{game.type}</span><button className="restaurant-game-open" onClick={()=>{setSelectedGameKey(game.key);setDetailCampaignId(activeCampaignId||campaigns[0]?.id||'');setService(null);}}><h2>{game.title}</h2><ArrowUpRight size={14}/></button><p>{game.description}</p>{game.kind==='preview'&&<small className="game-coming-soon">Guest preview · coming soon</small>}</div>
      <label className="restaurant-game-toggle"><input type="checkbox" checked={!!games[game.key]} onChange={event=>setGames(current=>({...current,[game.key]:event.target.checked}))}/><span aria-hidden="true"/><b>{games[game.key]?'Available':'Unavailable'}</b></label>
    </article>)}</div>
  </section>;
}
