import ServiceOrders from './components/ServiceOrders.jsx';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ExternalLink, Radio, Save, LogOut, LayoutDashboard, Megaphone, Activity, BarChart3, ArrowUpRight, Gamepad2, Table2, CalendarDays } from 'lucide-react';
import CampaignEditor from './components/CampaignEditor.jsx';
import GuestPreview from './components/GuestPreview.jsx';
import OperationsPanel from './components/OperationsPanel.jsx';
import PublicCampaign from './components/PublicCampaign.jsx';
import RestaurantGames from './components/RestaurantGames.jsx';
import TableOrders from './components/TableOrders.jsx';
import { api } from './lib/api.js';
import { campaigns as seedCampaigns } from './data/campaigns.js';
import { workspaceGameCatalog } from './data/games.js';
import { Button } from './components/ui/button.jsx';
import './studio.css';
import './merchant-games.css';
import './auth.css';
import './label.css';
import './flow.css';
import './flow-extra.css';
import './guest-clean.css';
import './design-system.css';
import './redesign.css';
import './consumer-refinement.css';

function defaultOperations(campaign) {
  return campaign.operations || { phase:'arrival', paused:false, sold:false, rush:false, quota:false, signals:false, verified:false };
}

export default function App() {
  const path=window.location.pathname;
  const publicMatch = window.location.pathname.match(/^\/c\/([^/]+)/);
  if (publicMatch) return <PublicCampaign slug={publicMatch[1]}/>;
  if(path==='/preview')return <EmbeddedGuestPreview/>;
  if(path==='/merchant'||path.startsWith('/merchant/'))return <AuthenticatedApp/>;
  return <GuestHome/>;
}

function EmbeddedGuestPreview(){
  const [preview,setPreview]=useState(null);
  useEffect(()=>{
    const receive=event=>{if(event.origin===window.location.origin&&event.data?.type==='hopprs-guest-preview')setPreview(event.data.payload);};
    window.addEventListener('message',receive);
    return()=>window.removeEventListener('message',receive);
  },[]);
  if(!preview)return <main className="public-loading">Loading guest preview…</main>;
  return <div className="public-guest-page merchant-preview-page"><header><a href="/">HOPPRS<span>.</span></a><small>A HOPPRS guest experience</small></header><GuestPreview campaign={preview.campaign} values={preview.values} phase={preview.phase} operations={preview.operations} workspaceGames={preview.workspaceGames} studioPreview embeddedPreview/></div>;
}

function MerchantGuestFrame({campaign,values,phase,operations,workspaceGames}){
  const frame=useRef(null);
  const payload={campaign,values,phase,operations,workspaceGames};
  const send=()=>frame.current?.contentWindow?.postMessage({type:'hopprs-guest-preview',payload},window.location.origin);
  useEffect(send,[campaign,values,phase,operations,workspaceGames]);
  return <div className="merchant-phone-frame"><div className="merchant-phone-screen"><iframe ref={frame} title="Guest page preview at phone size" src="/preview" onLoad={send}/></div></div>;
}

function GuestHome(){
  const [slide,setSlide]=useState(0);
  const [campaigns,setCampaigns]=useState([]);const [loading,setLoading]=useState(true);const [query,setQuery]=useState('');
  useEffect(()=>{api.publicCampaigns().then(setCampaigns).catch(()=>setCampaigns([])).finally(()=>setLoading(false));},[]);
  useEffect(()=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;const timer=setInterval(()=>setSlide(value=>value+1),4000);return ()=>clearInterval(timer);},[]);
  const visible=campaigns.filter(item=>`${item.venue} ${item.kind} ${item.title}`.toLowerCase().includes(query.toLowerCase()));
  return <main className="guest-home min-h-screen bg-ivory text-ink"><header className="guest-home-nav"><a className="guest-home-logo" href="/">HOPPRS<span>.</span></a><a className="merchant-entry" href="/merchant">Restaurant partners <ArrowUpRight size={14}/></a></header><section className="discovery-heading"><div className="discovery-cover"><div className="discovery-copy"><span className="discovery-eyebrow">GOOD FOOD. GOOD COMPANY.</span><h1>Make tonight<br/><em>one to remember.</em></h1><p>Find the places bringing people together, one table at a time.</p></div></div><label className="discovery-search"><span className="discovery-search-kicker">YOUR NEXT TABLE</span><strong>Find a place<br/>to make a night of it.</strong><span className="discovery-search-copy">Browse restaurants, live music and experiences happening around you.</span><span className="guest-search"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={event=>{setQuery(event.target.value);setSlide(0);}} placeholder="Search restaurants or experiences"/></span></label></section><section id="guest-experiences" className="guest-experiences"><div className="guest-section-head"><div><span className="discovery-eyebrow">OUT IN THE NEIGHBOURHOOD</span><h2>Places with something happening</h2></div><span>{loading?'Loading…':`${visible.length} available`}</span></div>{loading?<div className="guest-empty">Finding live restaurant experiences…</div>:visible.length?<div className="restaurant-carousel"><div className="restaurant-track" style={{transform:`translateX(calc(-${slide%visible.length} * (var(--card-width) + 14px)))`}}>{visible.map(item=><a className="restaurant-card group" key={item.id} href={`/c/${item.slug}`}><img src={item.asset} alt=""/><div><small>{item.kind}</small><h2>{item.venue}</h2><span>Explore →</span></div></a>)}</div><button className="carousel-arrow carousel-previous" type="button" aria-label="Previous restaurant" onClick={()=>setSlide(current=>(current%visible.length+visible.length-1)%visible.length)}>‹</button><button className="carousel-arrow carousel-next" type="button" aria-label="Next restaurant" onClick={()=>setSlide(current=>(current+1)%visible.length)}>›</button><div className="carousel-dots">{visible.map((item,index)=><button key={item.id} aria-label={'Show '+item.venue} aria-pressed={index===slide%visible.length} onClick={()=>setSlide(index)}/>)}</div></div>:<div className="guest-empty"><b>Your next experience starts at the restaurant.</b><p>Live experiences appear here when a restaurant publishes one. Scan a HOPPRS QR at the venue to jump straight into its guest page.</p></div>}</section></main>;
}

function AuthenticatedApp(){
  const [auth,setAuth]=useState(null);const [loading,setLoading]=useState(true);
  useEffect(()=>{api.me().then(setAuth).catch(()=>setAuth({authenticated:false})).finally(()=>setLoading(false));},[]);
  if(loading)return <div className="auth-loading"><b>HOPPRS<span>.</span></b><p>Opening your restaurant workspace…</p></div>;
  if(!auth?.authenticated)return <AuthScreen onAuthenticated={setAuth}/>;
  return <Studio auth={auth} onAuthChange={setAuth} onLogout={async()=>{await api.logout();setAuth({authenticated:false});}}/>;
}

function AuthScreen({onAuthenticated}){
  const [mode,setMode]=useState('login');const [name,setName]=useState('');const [workspace,setWorkspace]=useState('');const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  const submit=async event=>{event.preventDefault();setBusy(true);setError('');try{const result=mode==='login'?await api.login(email,password):await api.register({name,workspace,email,password});onAuthenticated(result);}catch(err){setError(err.message);}finally{setBusy(false);}};
  const demo=async()=>{setBusy(true);setError('');try{onAuthenticated(await api.demo());}catch(err){setError(err.message);}finally{setBusy(false);}};
  return <main className="auth-shell"><section className="auth-card"><a className="auth-brand" href="/">HOPPRS<span>.</span></a><div className="auth-kicker">RESTAURANT CAMPAIGN STUDIO</div><h1>{mode==='login'?'Welcome back':'Build your workspace'}</h1><p className="auth-copy">Run guest experiences, manage live campaign moments and understand what guests engage with.</p><form onSubmit={submit}>
    {mode==='register'&&<><label>Your name<input required minLength="2" maxLength="80" autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Aman Kumar"/></label><label>Restaurant or workspace<input required minLength="2" maxLength="100" value={workspace} onChange={e=>setWorkspace(e.target.value)} placeholder="Sunday Coffee House"/></label></>}
    <label>Email<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@restaurant.com"/></label>
    <label>Password<input required type="password" minLength={mode==='register'?12:1} maxLength="128" autoComplete={mode==='register'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)} placeholder={mode==='register'?'At least 12 characters':'Your password'}/></label>
    {error&&<div className="auth-error" role="alert">{error}</div>}<Button className="auth-submit" size="lg" disabled={busy}>{busy?'Please wait…':mode==='login'?'Sign in':'Create workspace'}</Button>
  </form>
  <button className="auth-switch" onClick={()=>{setMode(mode==='login'?'register':'login');setError('');}}>{mode==='login'?"New to HOPPRS? Create a workspace":"Already have a workspace? Sign in"}</button>
  <div className="auth-divider"><span>OR</span></div>
  <Button className="auth-demo" variant="outline" onClick={demo} disabled={busy}>Explore the sample restaurant workspace <span>→</span></Button>
  <small className="auth-foot">Local studio · Your workspace data is stored on this computer</small>
  </section>
  
  </main>;
}

function Studio({auth,onAuthChange,onLogout}) {
  const [area,setArea]=useState('overview');
  const [campaignList, setCampaignList] = useState([]);
  const [workspaceGames, setWorkspaceGames] = useState(null);
  const [adminWorkspaces,setAdminWorkspaces]=useState([]);
  const [campaignId, setCampaignId] = useState('cafe');
  const [metrics, setMetrics] = useState(null);
  const [versions,setVersions]=useState([]);
  const [operationsHistory,setOperationsHistory]=useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const campaign = useMemo(() => campaignList.find(item=>item.id===campaignId) || campaignList[0] || seedCampaigns[0], [campaignList,campaignId]);
  const operations = defaultOperations(campaign);
  const dirty = !campaign.published || JSON.stringify(campaign.draft)!==JSON.stringify(campaign.published.content);

  const loadCampaigns = async (selectId=campaignId) => {
    setLoading(true);
    try {
      const list = await api.listCampaigns();
      setCampaignList(list);
      if (list.some(item=>item.id===selectId)) setCampaignId(selectId);
      else setCampaignId(list[0]?.id || 'cafe');
      setError('');
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };
  const switchRestaurant = async workspaceId => {
    try {
      const result=await api.switchWorkspace(workspaceId);
      onAuthChange(current=>({...current,workspace:result.workspace}));
      setCampaignId('');
      await loadCampaigns('');
      const games=await api.workspaceGames();setWorkspaceGames(games.games);
      const admin=await api.adminWorkspaces();setAdminWorkspaces(admin.workspaces);
    } catch(error) { announce(error.message,true); }
  };
  useEffect(()=>{ loadCampaigns('cafe'); },[]);
  useEffect(()=>{ api.workspaceGames().then(result=>setWorkspaceGames(result.games)).catch(()=>{}); },[]);
  useEffect(()=>{
    if(!campaign?.id)return;
    let active=true;
    const refresh=()=>Promise.all([api.metrics(campaign.id),api.versions(campaign.id),api.operationsHistory(campaign.id)]).then(([m,v,h])=>{if(active){setMetrics(m);setVersions(v);setOperationsHistory(h);}}).catch(()=>{});
    refresh();const timer=window.setInterval(refresh,5000);
    return()=>{active=false;window.clearInterval(timer);};
  },[campaign?.id]);

  const announce = useCallback((text,isError=false) => {
    setToast(text); setError(isError?text:'');
    window.setTimeout(()=>setToast(''),3500);
  },[]);
  useEffect(()=>{if(auth.user.role==='superadmin')api.adminWorkspaces().then(result=>setAdminWorkspaces(result.workspaces)).catch(error=>announce(error.message,true));},[auth.user.role,announce]);
  const replaceCampaign = next => setCampaignList(current=>current.map(item=>item.id===next.id?next:item));
  const changeDraft = (path,value) => {
    setCampaignList(current=>current.map(item=>item.id===campaign.id?{...item,draft:{...item.draft,[path]:value}}:item));
  };
  const changeImage = (path,value) => {
    if(path==='asset') return changeDraft('asset',value);
    const [key,indexText]=path.split('.');
    const index=Number(indexText);
    const current=campaign.draft.itemImages || ['', ''];
    changeDraft(key,current.map((item,i)=>i===index?value:item));
  };
  const saveDraft = async () => {
    setBusy(true);
    try { const result=await api.saveDraft(campaign.id,campaign.draft); replaceCampaign(result); announce('Draft saved on this computer.'); }
    catch(err){ announce(err.message,true); }
    finally{ setBusy(false); }
  };
  const createCampaign = async name => {
    if(!name?.trim())return;
    setBusy(true);
    try{const created=await api.createCampaign(campaign.id,name.trim());setCampaignList(current=>[...current,created]);setCampaignId(created.id);announce('New campaign created from the selected business goal.');}
    catch(err){announce(err.message,true);}
    finally{setBusy(false);}
  };
  const publish = async () => {
    const d=campaign.draft;
    if(!d.title.trim() || !d.packageTerms.trim() || d.items.some(item=>!item.name.trim()||!item.price.trim())) return announce('Add a headline, package terms, and the name and price treatment for both featured items.',true);
    if(d.activityEnabled && (!d.question.trim() || d.choices.some(choice=>!choice.trim()))) return announce('Complete the optional moment question and its choices, or turn that module off.',true);
    if(d.returns && (!d.benefit.trim()||!d.terms.trim())) return announce('Complete return offer terms, or turn the return module off.',true);
    setBusy(true);
    try { await api.saveDraft(campaign.id,d); const result=await api.publish(campaign.id); replaceCampaign(result); setVersions(result.versions||[]); announce(`Published version ${result.published.version}.`); }
    catch(err){ announce(err.message,true); }
    finally{ setBusy(false); }
  };
  const unpublish = async () => {
    setBusy(true);
    try { const result = await api.unpublish(campaign.id); replaceCampaign(result); announce('Campaign unpublished. Its guest link is no longer live.'); }
    catch(err) { announce(err.message,true); }
    finally { setBusy(false); }
  };
  const updateOperations = async changes => {
    const next={...operations,...changes};
    setCampaignList(current=>current.map(item=>item.id===campaign.id?{...item,operations:next}:item));
    try { const saved=await api.operations(campaign.id,next); setCampaignList(current=>current.map(item=>item.id===campaign.id?{...item,operations:saved}:item));setOperationsHistory(await api.operationsHistory(campaign.id)); }
    catch(err){ announce(err.message,true); loadCampaigns(campaign.id); }
  };
  const rollback = async version => {
    if(!window.confirm(`Restore the content from version ${version}? This publishes a new version and keeps the existing history.`))return;
    setBusy(true);
    try{const result=await api.rollback(campaign.id,version);replaceCampaign(result);setVersions(result.versions||[]);announce(`Restored as version ${result.published.version}.`);}
    catch(err){announce(err.message,true);}
    finally{setBusy(false);}
  };
  const pathToPhase = phase => updateOperations({phase});
  const publicUrl=`${window.location.origin}/c/${campaign.slug}`;

  return <div className="studio-app">
    <header className="studio-header"><a className="studio-brand" href="/">HOPPRS<span>.</span></a><div className="studio-product"><b>{auth.workspace.name}</b><small>{auth.user.role==='superadmin'?'Super-admin workspace':'Restaurant experience platform'}</small></div>{auth.user.role==='superadmin'&&<label className="superadmin-workspace-picker"><span>Restaurant</span><select aria-label="Select restaurant workspace" value={auth.workspace.id} onChange={event=>switchRestaurant(event.target.value)}>{adminWorkspaces.map(workspace=><option key={workspace.id} value={workspace.id}>{workspace.name} · {workspace.campaignCount} campaigns</option>)}</select></label>}<div className="header-spacer"/><span className="local-pill"><i/>LOCAL WORKSPACE</span>{campaign.published&&<a className="header-link" href={publicUrl} target="_blank" rel="noreferrer"><ExternalLink size={14}/> Guest page</a>}<Button className="header-save" size="sm" onClick={saveDraft} disabled={busy}><Save size={14}/> Save draft</Button><button className="header-account" title={`${auth.user.name} · sign out`} onClick={onLogout}><span>{auth.user.name.split(/\s+/).map(part=>part[0]).join('').slice(0,2).toUpperCase()}</span><LogOut size={14}/></button></header>
    <nav className="workspace-nav" aria-label="Workspace navigation">{[["overview","Overview",LayoutDashboard],["campaigns","Campaigns",Megaphone],["games","Games",Gamepad2],["reservations","Reservations",CalendarDays],["tables","Tables & orders",Table2],["live","Live operations",Activity],["insights","Insights",BarChart3]].map(([key,label,Icon])=><button key={key} className={area===key?'active':''} onClick={()=>setArea(key)}><Icon size={15}/>{label}{key==='campaigns'&&<span>{campaignList.length}</span>}{key==='games'&&workspaceGames&&<span>{workspaceGameCatalog.filter(game=>workspaceGames[game.key]).length}</span>}</button>)}<div className="workspace-nav-spacer"/><span>{auth.user.name}</span></nav>
    {error&&<div className="studio-error" role="alert">{error}<button onClick={()=>loadCampaigns(campaign.id)}>Retry connection</button></div>}
    {loading?<div className="studio-loading">Loading your workspace…</div>:<main className="studio-main">
      {area==='overview'&&<section className="dashboard-page"><div className="dashboard-welcome"><div><span className="section-kicker">WORKSPACE OVERVIEW</span><h1>Good evening, {auth.user.name.split(' ')[0]}</h1><p>Your restaurant experiences, campaigns and live service status.</p></div><button className="dashboard-primary" onClick={()=>setArea('campaigns')}><Megaphone size={15}/> Manage campaigns</button></div><div className="dashboard-stats"><article><span>Campaigns</span><b>{campaignList.length}</b><small>In this workspace</small></article><article><span>Published</span><b>{campaignList.filter(item=>item.published).length}</b><small>Guest experiences live</small></article><article><span>Guest page opens</span><b>{campaignList.reduce((sum,item)=>sum+(item.eventCount||0),0)}</b><small>Recorded interactions</small></article><article><span>Current selection</span><b className="dashboard-small-value">{campaign.draft.venue}</b><small>{campaign.name}</small></article></div><div className="dashboard-lower"><section className="dashboard-card"><div className="dashboard-card-head"><div><span className="section-kicker">YOUR CAMPAIGNS</span><h2>Restaurant experiences</h2></div><button onClick={()=>setArea('campaigns')}>View all <ArrowUpRight size={14}/></button></div><div className="dashboard-campaigns">{campaignList.slice(0,4).map(item=><button key={item.id} onClick={()=>{setCampaignId(item.id);setArea('campaigns');}}><span className="choice-glyph" style={{background:item.soft,color:item.accent}}>{item.glyph}</span><span><b>{item.name}</b><small>{item.goal}</small></span><em className={item.published?'published':''}>{item.published?'LIVE':'DRAFT'}</em><ArrowUpRight size={14}/></button>)}</div></section><section className="dashboard-card live-card"><span className="section-kicker">SERVICE STATUS</span><h2>{campaign.operations.paused?'Campaign paused':campaign.operations.rush?'Service rush':campaign.operations.sold?'Featured item unavailable':'Campaign ready'}</h2><p>{campaign.draft.venue} · {campaign.operations.phase} phase</p><div className="live-indicator"><i/>{campaign.published?'Published guest page active':'No published guest page yet'}</div><button onClick={()=>setArea('live')}>Open live controls <ArrowUpRight size={14}/></button></section></div><footer className="studio-footer"><span>HOPPRS · {auth.workspace.name}</span><span>Workspace activity updates as guests interact.</span></footer></section>}
      {area==='campaigns'&&<div className="studio-grid"><CampaignEditor campaign={campaign} campaigns={campaignList} draft={campaign.draft} dirty={dirty} version={campaign.published?.version||0} versions={versions} publicUrl={publicUrl} onSelect={id=>setCampaignId(id)} onCreate={createCampaign} onChange={changeDraft} onImage={changeImage} onSave={saveDraft} onPublish={publish} onUnpublish={unpublish} onRollback={rollback} busy={busy} onPath={pathToPhase}/><section className="guest-column"><div className="column-heading"><div><span>GUEST EXPERIENCE</span><b>Live preview · draft changes</b></div><span className="screen-mode"><i/> {dirty?'Unpublished draft':'Published'}</span></div><MerchantGuestFrame campaign={{...campaign,venue:campaign.draft.venue,kind:campaign.draft.kind}} values={campaign.draft} phase={operations.phase} operations={operations} workspaceGames={workspaceGames}/><div className="preview-legend"><span>Preview interactions are excluded from campaign results.</span><span>Phase: {operations.phase}</span></div></section></div>}
      {area==='games'&&<RestaurantGames campaigns={campaignList} activeCampaignId={campaign.id} onNotice={announce} onGamesChange={setWorkspaceGames}/>}
      {area==='tables'&&<TableOrders key={`${auth.workspace.id}-tables`} workspaceId={auth.workspace.id} initialView="tables"/>}
      {area==='reservations'&&<TableOrders key={`${auth.workspace.id}-reservations`} workspaceId={auth.workspace.id} initialView="reservations"/>}
      {area==='live'&&<section className="operations-page"><div className="page-heading"><div><span className="section-kicker">SERVICE CONTROL</span><h1>Live operations</h1><p>Update the guest experience as service conditions change.</p></div><select value={campaign.id} onChange={event=>setCampaignId(event.target.value)}>{campaignList.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></div><ServiceOrders key={campaign.id} campaignId={campaign.id}/><OperationsPanel campaign={campaign} operations={operations} onChange={updateOperations} metrics={metrics} version={campaign.published?.version||0} history={operationsHistory}/></section>}
      {area==='insights'&&<section className="operations-page"><div className="page-heading"><div><span className="section-kicker">CAMPAIGN PERFORMANCE</span><h1>Insights</h1><p>Understand guest interest across your published restaurant experiences.</p></div><select value={campaign.id} onChange={event=>setCampaignId(event.target.value)}>{campaignList.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></div><div className="ops-rail insights-rail"><OperationsPanel campaign={campaign} operations={operations} onChange={updateOperations} metrics={metrics} version={campaign.published?.version||0} history={operationsHistory}/></div></section>}
    </main>}
    {toast&&<div className={`studio-toast ${error?'error':''}`} role="status">{error?null:<Check size={15}/>} {toast}</div>}
  </div>;
}
