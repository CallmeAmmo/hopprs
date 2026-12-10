import { useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import GuestPreview from './GuestPreview.jsx';

export default function PublicCampaign({ slug }) {
  const [campaign,setCampaign]=useState(null);
  const [guestSession,setGuestSession]=useState(null);
  const [error,setError]=useState('');
  const [actionError,setActionError]=useState('');
  useEffect(()=>{
    let active=true;
    const refresh=()=>api.publicCampaign(slug).then(data=>{if(active){setCampaign(data);setError('');}}).catch(err=>{if(active)setError(err.message);});
    refresh();const timer=window.setInterval(refresh,10000);
    return()=>{active=false;window.clearInterval(timer);};
  },[slug]);
  useEffect(()=>{if(campaign?.id){api.guestSession(slug).then(session=>{setGuestSession(session);return api.event(slug,'campaign_open',campaign.operations?.phase);}).catch(err=>setActionError(err.message));}},[campaign?.id,slug]);
  const event=(type,phase)=>campaign&&api.event(slug,type,phase).catch(()=>{});
  const action=async(type,choice)=>{const result=await api.guestAction(slug,type,choice);if(result.guest)setGuestSession(result.guest);if(result.grant)setGuestSession(current=>({...current,grant:result.grant}));setActionError('');return result;};
  if((!campaign||!guestSession&&!actionError)&&!error) return <main className="public-loading">Loading restaurant experience…</main>;
  if(!campaign) return <main className="public-not-found"><b>HOPPRS<span>.</span></b><h1>This campaign isn’t available.</h1><p>{error} Ask the restaurant for the current event link.</p></main>;
  return <div className="public-guest-page"><header><a href="/">HOPPRS<span>.</span></a><small>A HOPPRS guest experience</small></header>{actionError&&<div className="guest-action-error" role="alert">{actionError}</div>}<GuestPreview campaign={campaign} values={campaign} phase={campaign.operations.phase} operations={campaign.operations} guestSession={guestSession} onGuestAction={action} onEvent={event} publicMode/></div>;
}
