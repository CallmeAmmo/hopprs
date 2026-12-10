import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ImagePlus, QrCode, Save, UploadCloud } from 'lucide-react';
import { Button } from './ui/button.jsx';

const routes = [
  ['booking', 'Existing booking'],
  ['rsvp', 'Existing RSVP'],
  ['walkin', 'Walk-in information only'],
];

function setField(onChange, path, value) { onChange(path, value); }
function readImage(event, onImage, path) {
  const file = event.currentTarget.files?.[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 1024 * 1024) {
    window.alert('Choose a JPG, PNG, or WebP image under 1 MB.');
    event.currentTarget.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => onImage(path, String(reader.result));
  reader.readAsDataURL(file);
}

export default function CampaignEditor({ campaign, campaigns, draft, dirty, version, versions=[], publicUrl, onSelect, onCreate, onChange, onImage, onSave, onPublish, onRollback, busy, onPath }) {
  const [advanced, setAdvanced] = useState(false);
  const [qr,setQr]=useState('');
  const [copied,setCopied]=useState(false);
  const [showCreate,setShowCreate]=useState(false);
  const [newCampaignName,setNewCampaignName]=useState('');
  useEffect(()=>{if(!version){setQr('');return;}QRCode.toDataURL(publicUrl,{width:360,margin:1,errorCorrectionLevel:'M',color:{dark:'#143325',light:'#ffffff'}}).then(setQr).catch(()=>setQr(''));},[publicUrl,version]);
  const field = (name, label, max, placeholder = '') => <div className="editor-field" key={name}><label htmlFor={`field-${name}`}>{label}</label><input id={`field-${name}`} maxLength={max} value={draft[name] || ''} placeholder={placeholder} onChange={event => setField(onChange, name, event.target.value)}/></div>;
  const area = (name, label, max, rows = 2) => <div className="editor-field" key={name}><label htmlFor={`field-${name}`}>{label}</label><textarea id={`field-${name}`} maxLength={max} rows={rows} value={draft[name] || ''} onChange={event => setField(onChange, name, event.target.value)}/></div>;
  return <aside className="editor-rail">
    <section className="work-panel campaign-picker"><div className="section-kicker">01 · CAMPAIGN DESIGN</div><h2>Choose a business goal</h2><p className="panel-intro">Start from one of the restaurant campaign concepts.</p><div className="campaign-choice-list">{campaigns.map(item => <button key={item.id} onClick={() => onSelect(item.id)} className={`campaign-choice ${item.id === campaign.id ? 'chosen' : ''}`}><span className="choice-glyph" style={{background:item.soft,color:item.accent}}>{item.glyph}</span><span className="choice-text"><b>{item.name}</b><small>{item.kind}</small></span>{item.id === campaign.id && <span className="choice-check"><Check size={13}/></span>}</button>)}</div><button className="create-campaign-button" onClick={()=>setShowCreate(value=>!value)}>＋ Create campaign from this goal</button>{showCreate&&<form className="create-campaign-form" onSubmit={event=>{event.preventDefault();if(newCampaignName.trim()){onCreate(newCampaignName.trim());setNewCampaignName('');setShowCreate(false);}}}><label htmlFor="newCampaignName">Campaign name</label><input id="newCampaignName" autoFocus maxLength={80} value={newCampaignName} onChange={event=>setNewCampaignName(event.target.value)} placeholder={`${campaign.name} · New campaign`}/><div><button type="button" onClick={()=>setShowCreate(false)}>Cancel</button><button type="submit" disabled={!newCampaignName.trim()}>Create</button></div></form>}<div className="objective-note"><b>{campaign.goal}</b><small>{campaign.promise}</small></div></section>
    <section className="work-panel merchant-editor"><div className="section-kicker">02 · MERCHANT CONFIGURATION</div><div className="panel-title-row"><h2>Campaign content</h2><span className={`version-badge ${dirty?'draft-state':''}`}>{dirty?'Unpublished draft':version?`Published v${version}`:'Not published'}</span></div><div className="publish-actions"><Button variant="outline" onClick={onSave} disabled={busy} className="secondary-action"><Save size={14}/> Save draft</Button><Button onClick={onPublish} disabled={busy} className="primary-action"><UploadCloud size={14}/> {busy?'Saving…':'Publish draft'}</Button></div>
      <div className="published-share"><div><span className="section-kicker">PUBLISHED GUEST LINK</span><code>{version?publicUrl:'Publish this campaign to activate its guest link and QR code.'}</code>{version&&<button className="share-copy" onClick={async()=>{try{await navigator.clipboard.writeText(publicUrl);setCopied(true);window.setTimeout(()=>setCopied(false),1800);}catch{setCopied(false);}}}><Copy size={12}/>{copied?'Copied':'Copy link'}</button>}</div>{version&&qr&&<div className="qr-block"><img src={qr} alt="QR code for the published campaign"/><a href={qr} download={`${campaign.slug}-guest-qr.png`}><Download size={12}/> Download QR</a></div>}<QrCode className="share-icon" size={18}/></div>
      <div className="subsection-title">Venue information</div>
      <div className="editor-field"><label>Restaurant name</label><input maxLength={80} value={draft.venue} onChange={event=>onChange('venue',event.target.value)}/></div>
      <div className="editor-field"><label>Venue type</label><input maxLength={80} value={draft.kind} onChange={event=>onChange('kind',event.target.value)}/></div>
      <div className="editor-field"><label>Public address</label><input maxLength={180} placeholder="Street, city" value={draft.address} onChange={event=>onChange('address',event.target.value)}/></div>
      <div className="editor-field"><label>Public phone</label><input type="tel" maxLength={40} placeholder="Restaurant contact number" value={draft.phone} onChange={event=>onChange('phone',event.target.value)}/></div>
      <div className="editor-field"><label>Map / directions URL</label><input type="url" placeholder="https://maps.example/…" value={draft.mapUrl} onChange={event=>onChange('mapUrl',event.target.value)}/></div>
      <div className="editor-field"><label htmlFor="field-title">Hero headline</label><input id="field-title" maxLength={85} value={draft.title} onChange={event => setField(onChange,'title',event.target.value)}/><small>{draft.title.length}/85</small></div>
      {area('subtitle','Hero subheading',120)}
      <div className="editor-field"><label htmlFor="menuMode">Menu setup</label><select id="menuMode" value={draft.menuMode} onChange={event => setField(onChange,'menuMode',event.target.value)}><option value="native">Featured cards + existing ordering</option><option value="link">Existing menu link only</option><option value="none">No digital menu; ask staff</option></select></div>
      {draft.menuMode === 'link' && <div className="editor-field"><label htmlFor="menuUrl">Existing menu URL</label><input id="menuUrl" type="url" placeholder="https://…" value={draft.menuUrl} onChange={event => setField(onChange,'menuUrl',event.target.value)}/></div>}
      <div className="editor-field"><label htmlFor="bookingMode">Before-event route</label><select id="bookingMode" value={draft.bookingMode} onChange={event => setField(onChange,'bookingMode',event.target.value)}>{routes.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></div>
      {draft.bookingMode !== 'walkin' && <div className="editor-field"><label htmlFor="bookingUrl">Existing {draft.bookingMode} URL</label><input id="bookingUrl" type="url" placeholder="https://…" value={draft.bookingUrl} onChange={event => setField(onChange,'bookingUrl',event.target.value)}/></div>}
      <div className="image-editor"><div><b>Venue photo / campaign poster</b><small>Restaurant-owned or rights-cleared image · JPG, PNG, WebP · max 1 MB</small><small>Built-in photos are fictional visual mock assets for this local demo.</small></div><div className="image-control-row">{draft.asset && <img src={draft.asset} alt="Campaign preview"/>}<label className="upload-control"><ImagePlus size={14}/> {draft.asset?'Replace image':'Choose image'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>readImage(event,onImage,'asset')}/></label>{draft.asset&&<button onClick={()=>onImage('asset','')} className="remove-image">Remove</button>}</div></div>
      <button className="advanced-toggle" onClick={()=>setAdvanced(value=>!value)} aria-expanded={advanced}><span>More content & media settings</span><span>{advanced?'−':'+'}</span></button>
      {advanced && <div className="advanced-fields">
        {field('offerTitle','Feature headline',90)}{area('offerCopy','Offer details',250)}{area('packageTerms','Package terms',500,3)}
        <div className="subsection-title">Featured items · restaurant approved</div>
        {draft.items.map((item,index)=><div className="item-editor" key={index}><b>Featured item {index+1}</b>{['name','price','desc','tag'].map(key=><div className="editor-field" key={key}><label>{({name:'Name',price:'Display price / inclusions',desc:'Description / conditions',tag:'Approved dietary tag'})[key]}</label><input maxLength={200} value={item[key]} onChange={event=>onChange('items',draft.items.map((current,i)=>i===index?{...current,[key]:event.target.value}:current))}/></div>)}<div className="editor-field"><label>Commercial treatment</label><select value={item.type} onChange={event=>onChange('items',draft.items.map((current,i)=>i===index?{...current,type:event.target.value}:current))}><option value="paid">Paid extra</option><option value="included">Included / confirm package</option></select></div><div className="image-control-row">{draft.itemImages[index]&&<img src={draft.itemImages[index]} alt={`Featured item ${index+1}`}/>}<label className="upload-control"><ImagePlus size={13}/> {draft.itemImages[index]?'Replace item image':'Choose item image'}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>readImage(event,onImage,`itemImages.${index}`)}/></label>{draft.itemImages[index]&&<button className="remove-image" onClick={()=>onImage(`itemImages.${index}`,'')}>Remove</button>}</div></div>)}
        {field('question','Optional moment question',140)}
        {draft.choices.map((choice,index)=><div className="editor-field" key={index}><label>Moment choice {index+1}</label><input maxLength={80} value={choice} onChange={event=>onChange('choices',draft.choices.map((value,i)=>i===index?event.target.value:value))}/></div>)}
        {area('follow','Physical follow-through',250)}{field('benefit','Return benefit (short title)',100)}{area('terms','Return terms',350)}<div className="editor-field"><label htmlFor="returnLimit">Return allocation limit</label><input id="returnLimit" type="number" min="1" max="10000" value={draft.returnLimit} onChange={event=>onChange('returnLimit',Number(event.target.value))}/></div>
        <div className="subsection-title">Programme · local venue time</div>
        {draft.times.map((slot,index)=><div className="schedule-editor-row" key={index}><input type="time" aria-label={`Programme time ${index+1}`} value={slot[0]} onChange={event=>onChange('times',draft.times.map((row,i)=>i===index?[event.target.value,row[1],row[2]]:row))}/><input aria-label={`Programme item ${index+1}`} maxLength={100} value={slot[1]} onChange={event=>onChange('times',draft.times.map((row,i)=>i===index?[row[0],event.target.value,row[2]]:row))}/><input aria-label={`Programme details ${index+1}`} maxLength={100} value={slot[2]} onChange={event=>onChange('times',draft.times.map((row,i)=>i===index?[row[0],row[1],event.target.value]:row))}/></div>)}
        <p className="editor-hint">Schedule text does not switch the live campaign phase. Operations controls remain authoritative.</p>
      </div>}
      <div className="module-toggles"><label><input type="checkbox" checked={draft.offers} onChange={event=>onChange('offers',event.target.checked)}/> Feature approved campaign offers</label><label><input type="checkbox" checked={draft.activityEnabled} onChange={event=>onChange('activityEnabled',event.target.checked)}/> Enable one physical-event-linked moment</label><label><input type="checkbox" checked={draft.returns} onChange={event=>onChange('returns',event.target.checked)}/> Enable January return offer (capped)</label><label><input type="checkbox" checked={draft.proof} onChange={event=>onChange('proof',event.target.checked)}/> Require verified bill before return offer</label></div>
      <details className="version-history"><summary>Published versions · {versions.length}</summary>{versions.length?versions.slice().reverse().map(entry=><div className="version-row" key={entry.version}><span><b>Version {entry.version}</b><small>{new Date(entry.publishedAt).toLocaleString()}{entry.rollbackFrom?` · restored from v${entry.rollbackFrom}`:''}</small></span>{entry.version!==version&&<button onClick={()=>onRollback(entry.version)}>Restore this version</button>}</div>):<p>No published versions yet.</p>}</details>
      <p className="editor-hint">Drafts and uploads are stored locally in this build. Real production publishing needs venue review and a managed account.</p>
    </section>
    <section className="work-panel storyboard-panel"><div className="section-kicker">OPERATOR STORYBOARD</div><h2>Preview a guest context</h2><div className="storyboard-grid">{[['preview','Before event'],['arrival','Arrival'],['wait','Settled in'],['main','Main event'],['wrap','Wrap-up'],['after','January recap']].map(([key,label])=><button key={key} onClick={()=>onPath(key)}>{label}</button>)}</div></section>
  </aside>;
}
