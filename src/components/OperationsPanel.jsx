import { useState } from 'react';
import { Pause, Play, Radio, ShieldCheck } from 'lucide-react';
import { phases } from '../data/campaigns.js';

function Switch({ checked, onChange, label }) {
  return <label className="ops-switch-row"><span>{label}</span><input type="checkbox" checked={checked} onChange={event=>onChange(event.target.checked)}/><i aria-hidden="true"/></label>;
}

export default function OperationsPanel({ campaign, operations, onChange, metrics, version, history=[] }) {
  const [reason,setReason]=useState('Service update');
  const [ttl,setTtl]=useState('4');
  const update=value=>onChange({...value,reason,expiresAt:new Date(Date.now()+Number(ttl)*60*60*1000).toISOString()});
  const ops = operations;
  const phaseInfo = phases[ops.phase] || phases.arrival;
  const decisions = [
    ['Current phase', phaseInfo[0]],
    ['Promotional modules', ops.paused || ops.rush || ops.phase==='main' ? 'Suppressed' : 'Eligible by campaign rules'],
    ['Featured item', ops.sold ? 'Unavailable · staff route' : 'Available · confirm with staff'],
    ['Return benefit', !campaign.draft.returns ? 'Off' : campaign.draft.proof && !ops.verified ? 'Waiting for trusted bill proof' : ops.quota ? 'Allocation exhausted' : 'Optional · terms shown'],
    ['Activity', campaign.draft.activityEnabled && ops.phase==='wait' && !ops.paused && !ops.rush ? 'Eligible · settled phase' : 'Not eligible in this phase'],
  ];
  return <aside className="ops-rail">
    <section className="work-panel control-panel"><div className="section-kicker">03 · ON-THE-NIGHT CONTROL</div><h2>Live campaign console</h2><p className="panel-intro">Operational changes update the guest experience immediately.</p><div className="phase-control-grid">{Object.entries(phases).map(([key,value])=><button key={key} className={ops.phase===key?'current':''} onClick={()=>update({phase:key})}><b>{value[0]}</b><small>{value[1]}</small></button>)}</div><p className="phase-desc">{phaseInfo[2]}</p><div className="override-fields"><label>Reason for change<input value={reason} maxLength={120} onChange={event=>setReason(event.target.value)}/></label><label>Override expires<select value={ttl} onChange={event=>setTtl(event.target.value)}><option value="0.25">15 minutes</option><option value="1">1 hour</option><option value="4">4 hours</option><option value="24">24 hours</option></select></label></div><button className={`pause-campaign ${ops.paused?'resume':''}`} onClick={()=>update({paused:!ops.paused})}>{ops.paused?<Play size={14}/>:<Pause size={14}/>} {ops.paused?'Resume campaign prompts':'Pause campaign prompts'}</button>
      <div className="ops-switches"><Switch checked={ops.sold} onChange={value=>update({sold:value})} label="Featured item / add-on sold out"/><Switch checked={ops.rush} onChange={value=>update({rush:value})} label="Service rush / late running"/><Switch checked={ops.quota} onChange={value=>update({quota:value})} label="Return allocation exhausted"/><Switch checked={ops.signals} onChange={value=>update({signals:value})} label="Illustrative popularity signal (demo)"/></div>
      <button className="verify-demo" onClick={()=>update({verified:!ops.verified})}><ShieldCheck size={14}/>{ops.verified?'Clear synthetic proof':'Simulate bill verification (demo)'}</button><p className="ops-footnote">Demo only: this is not payment proof. Production proof must come from an authorized POS or payment source.</p>
      {history.length>0&&<div className="ops-audit"><b>Recent control changes</b>{history.slice(0,4).map((item,index)=><span key={`${item.at}-${index}`}>{new Date(item.at).toLocaleTimeString()} · {item.reason}{item.expiresAt?` · expires ${new Date(item.expiresAt).toLocaleTimeString()}`:''}</span>)}</div>}
    </section>
    <section className="work-panel decision-panel"><div className="section-kicker">04 · DECISION INSPECTOR</div><h2>Why this guest sees this</h2><div className="decision-list">{decisions.map(([label,value])=><div key={label}><span>{label}</span><b>{value}</b></div>)}</div><p>Rules use campaign phase and operator controls. They do not infer age, spend, identity or dietary requirements.</p></section>
    <section className="work-panel results-panel"><div className="section-kicker">05 · CAMPAIGN RESULTS</div><div className="panel-title-row"><h2>Session-level activity</h2><span className="version-badge">{version?`Published v${version}`:'Draft only'}</span></div><div className="result-grid">{[['Guest page opens',metrics?.counts.campaign_open],['Menu opens',metrics?.counts.menu_open],['Booking link clicks',metrics?.counts.booking_click],['Package details',metrics?.counts.package_open],['Item details',metrics?.counts.item_open],['Activity responses',metrics?.counts.activity_submitted],['Return interest',metrics?.counts.return_interest],['Benefits claimed',metrics?.counts.return_claimed],['Synthetic proof',metrics?.counts.proof_simulated]].map(([label,value])=><div key={label}><b>{value??0}</b><span>{label}</span></div>)}</div><div className="report-actions"><a href={`/api/campaigns/${campaign.id}/export.csv`}>Download event CSV</a><button onClick={()=>{window.open(`/api/campaigns/${campaign.id}/events`,'_blank','noopener,noreferrer');}}>View event log</button></div><p className="ops-footnote">Clicks, self-reported activity and synthetic proof are not bookings, orders, sales, attendance or redemption.</p><div className="metric-key"><Radio size={13}/> Business KPI hypothesis <b>{campaign.key}</b></div></section>
  </aside>;
}
