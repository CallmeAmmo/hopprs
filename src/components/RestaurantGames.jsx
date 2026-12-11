import { useEffect, useState } from 'react';
import { Gamepad2, RotateCw, Save, ShieldCheck } from 'lucide-react';
import { api } from '../lib/api.js';
import { workspaceGameCatalog } from '../data/games.js';

const defaults = Object.fromEntries(workspaceGameCatalog.map(game => [game.key, true]));

export default function RestaurantGames({ onNotice, onGamesChange }) {
  const [games, setGames] = useState(defaults);
  const [saved, setSaved] = useState(defaults);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    api.workspaceGames().then(result => {
      if (active) { setGames(result.games); setSaved(result.games); onGamesChange(result.games); }
    }).catch(error => onNotice(error.message, true)).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [onNotice]);

  const dirty = JSON.stringify(games) !== JSON.stringify(saved);
  const hasEnabledGame = Object.values(games).some(Boolean);
  const save = async () => {
    setBusy(true);
    try {
      const result = await api.saveWorkspaceGames(games);
      setGames(result.games); setSaved(result.games); onGamesChange(result.games); onNotice('Restaurant games saved.');
    } catch (error) { onNotice(error.message, true); }
    finally { setBusy(false); }
  };

  return <section className="operations-page restaurant-games-page">
    <div className="page-heading"><div><span className="section-kicker">RESTAURANT SETUP</span><h1>Games</h1><p>Choose the games this restaurant can use across its campaigns.</p></div><button className="dashboard-primary" onClick={save} disabled={busy || loading || !dirty || !hasEnabledGame}><Save size={15}/>{busy ? 'Publishing…' : 'Publish games'}</button></div>
    <div className="restaurant-games-note"><ShieldCheck size={17}/><span><b>Restaurant-wide availability</b><small>These choices belong to this restaurant. Add a game to a campaign separately when setting up its guest experience.</small></span></div>
    {loading ? <div className="studio-loading">Loading restaurant games…</div> : <div className="restaurant-games-grid">{workspaceGameCatalog.map(game => <article className={`restaurant-game-card ${games[game.key] ? 'enabled' : ''}`} key={game.key}>
      <div className="restaurant-game-icon"><Gamepad2 size={20}/></div><div className="restaurant-game-copy"><span className="section-kicker">{game.type}</span><h2>{game.title}</h2><p>{game.description}</p>{game.kind==='preview'&&<small className="game-coming-soon">Guest preview · coming soon</small>}</div>
      <label className="restaurant-game-toggle"><input type="checkbox" checked={games[game.key]} onChange={event => setGames(current => ({ ...current, [game.key]: event.target.checked }))}/><span aria-hidden="true"/><b>{games[game.key] ? 'Available' : 'Unavailable'}</b></label>
    </article>)}</div>}
    <p className="editor-hint"><RotateCw size={13}/> Campaign schedules, eligibility, and game rewards remain controlled by each campaign and its live rules.</p>
  </section>;
}
