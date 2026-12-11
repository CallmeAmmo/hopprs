import ReservationForm, { indiaToday, displayReservationDate } from './ReservationForm.jsx';
import { useGuestNavigation } from '../lib/guest-navigation.js';
import { dessertDiscount } from '../data/rewards.js';
import TonightProgramme from './TonightProgramme.jsx';
import RestaurantMenu from './RestaurantMenu.jsx';
import GameBanner from './GameBanner.jsx';
import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Beer, CalendarDays, Check, ChevronRight, Disc3, MapPin, MoreHorizontal, ShoppingBag, UtensilsCrossed, X } from 'lucide-react';
import { menuForCampaign } from '../data/menus.js';
import { api } from '../lib/api.js';
import { demonstrationLineupFor } from '../data/tonight-lineup.js';
import { workspaceGameCatalog } from '../data/games.js';

const tabs = [['programme',CalendarDays,'Tonight'],['home',MapPin,'Venue'],['menu',UtensilsCrossed,'Menu'],['order',ShoppingBag,'Cart'],['more',MoreHorizontal,'More']];

export default function GuestPreview({ campaign, values, phase, operations, guestSession: persistedSession, onGuestAction, onEvent, publicMode = false, studioPreview = false, embeddedPreview = false, workspaceGames = null }) {
  const publicLayout = publicMode || studioPreview;
  const guestView = publicMode || studioPreview;
  const [tab, setTab, roundId] = useGuestNavigation(campaign.slug, publicMode);
  const [rewards, setRewards] = useState([]);
  const [reservation,setReservation] = useState(null);
  const [reservationDate,setReservationDate] = useState(indiaToday);
  const [reservationTime,setReservationTime] = useState('19:00');
  const [reservationError,setReservationError] = useState('');
  const [reservationBusy,setReservationBusy] = useState(false);
  useEffect(()=>setReservation(persistedSession?.reservation || null),[persistedSession,campaign.id]);
  const [sheet, setSheet] = useState(null);
  const [choice, setChoice] = useState('');
  const [localSubmitted, setLocalSubmitted] = useState(false);
  const [localSettled, setLocalSettled] = useState(false);
  const [localSkipped, setLocalSkipped] = useState(false);
  const [localGrant, setLocalGrant] = useState(null);
  const [actionError, setActionError] = useState('');
  const [tableMembers,setTableMembers]=useState([]);
  const [hasReservation,setHasReservation]=useState(false);
  const [visitId,setVisitId]=useState('');
  const [pendingTable,setPendingTable]=useState(false);
  const [inviteError,setInviteError]=useState('');
  const [joinReservationId,setJoinReservationId]=useState('');
  const [inviteNotice,setInviteNotice]=useState('');
  const inviteId=useRef(publicMode ? new URL(window.location.href).searchParams.get('invite') : null);
  const [guestName,setGuestName]=useState('');const [joinName,setJoinName]=useState('');const [joinError,setJoinError]=useState('');const [joinBusy,setJoinBusy]=useState(false);
  const [table,setTable]=useState('');const [tableInput,setTableInput]=useState('');const [cart,setCart]=useState([]);const [orderBusy,setOrderBusy]=useState(false);const [placedOrder,setPlacedOrder]=useState(null);const [orderError,setOrderError]=useState('');const [menuCategory,setMenuCategory]=useState('All');
  const [itemNote,setItemNote]=useState('');const [scanning,setScanning]=useState(false);const [scanError,setScanError]=useState('');
  const [orderHistory,setOrderHistory]=useState([]);const [billedTotal,setBilledTotal]=useState(0);
  const scanVideo=useRef(null);
  const submitting=useRef(false), lastRequest=useRef({});
  const ops = operations || { paused:false, sold:false, rush:false, quota:false, verified:false };
  const paused = ops.paused || ops.rush || phase === 'main';
  const campaignId = campaign?.id;
  useEffect(()=>{
    if(!sheet)return;
    const previous=document.activeElement;
    const dialog=document.querySelector('.guest-sheet[role="dialog"], .table-select-card[role="dialog"]');
    const focusable=()=>[...dialog?.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')||[]];
    const first=dialog?.querySelector('[autofocus]')||focusable()[0];
    first?.focus();
    const onKeyDown=event=>{
      if(event.key==='Escape'){event.preventDefault();setSheet(null);return;}
      if(event.key==='Tab'){
        const nodes=focusable();if(!nodes.length)return;
        if(event.shiftKey&&document.activeElement===nodes[0]){event.preventDefault();nodes.at(-1).focus();}
        else if(!event.shiftKey&&document.activeElement===nodes.at(-1)){event.preventDefault();nodes[0].focus();}
      }
    };
    document.addEventListener('keydown',onKeyDown);
    return()=>{document.removeEventListener('keydown',onKeyDown);if(previous?.isConnected)previous.focus?.();};
  },[sheet?.type]);
  useEffect(() => { setSheet(null); setChoice(''); setLocalSubmitted(false); setLocalSettled(false); setLocalSkipped(false); setLocalGrant(null); setActionError('');setTable('');setCart([]);setPlacedOrder(null); }, [campaignId, publicMode]);


  useEffect(() => { if (publicMode) window.scrollTo(0, 0); }, [publicMode, tab]);

  const track = type => onEvent?.(type, phase);
  const settled = persistedSession?.settled || localSettled;
  const submitted = Boolean(persistedSession?.activity || localSubmitted);
  const activityDismissed = Boolean(persistedSession?.activitySkipped || localSkipped);
  const grant = persistedSession?.grant || localGrant;
  const performAction = async (type, choiceValue) => {
    setActionError('');
    try {
      if(onGuestAction) await onGuestAction(type,choiceValue);
      else if(type==='settle') setLocalSettled(true);
      else if(type==='activity_submit') setLocalSubmitted(true);
      else if(type==='activity_skip') setLocalSkipped(true);
      else if(type==='return_claim') setLocalGrant({grantId:`DEMO-LOCAL-${Date.now()}`,benefit:values.benefit,terms:values.terms,version:campaign.version||0,demo:true});
      else if(type==='return_interest') track('return_interest');
      return true;
    } catch(error) { setActionError(error.message||'That action is not available right now.'); return false; }
  };
  const showSheet = (type, data) => { setSheet({type,data}); track(type === 'package' ? 'package_open' : type === 'item' ? 'item_open' : type === 'activity' ? 'activity_open' : 'phase_view'); };
  

  const bookingLabel = values.bookingMode === 'rsvp' ? 'RSVP' : values.bookingMode === 'walkin' ? 'Plan your visit' : 'Book a table';
  const booking = values.bookingUrl ? <a className="guest-primary" href={values.bookingUrl} target="_blank" rel="noreferrer" onClick={()=>track('booking_click')}>{bookingLabel} <ArrowRight size={14}/></a> : <button className="guest-primary" onClick={()=>showSheet('booking',null)}>{bookingLabel} <ArrowRight size={14}/></button>;
  const menuAction = values.menuUrl ? <a className="guest-secondary" href={values.menuUrl} target="_blank" rel="noreferrer" onClick={()=>track('menu_open')}>Open existing menu <ArrowRight size={13}/></a> : null;
  const itemImage = index => values.itemImages?.[index] || '';
  const catalog=menuForCampaign(campaign).map(([id,name,price,desc,category])=>({id,name,price,desc,category,amount:price}));
  (values.items||[]).forEach((item,index)=>catalog.push({id:`featured-${index}`,name:item.name,price:item.price,desc:item.desc,category:'Featured',image:itemImage(index),amount:Number((item.price.match(/[\d,]+/)||['0'])[0].replaceAll(',',''))||0}));
  const itemQuantity=id=>cart.find(row=>row.id===id)?.quantity||0;
  const adjustMenuItem=(item,delta)=>{setPlacedOrder(null);setCart(current=>{const match=current.find(row=>row.id===item.id);if(match)return current.map(row=>row.id===item.id?{...row,quantity:Math.max(0,Math.min(20,row.quantity+delta))}:row).filter(row=>row.quantity>0);return delta>0?[...current,{lineId:`${Date.now()}-${Math.random()}`,id:item.id,name:item.name,price:item.price,amount:item.amount,quantity:1,options:['Regular'],note:''}]:current;});};
  const subtotal=cart.reduce((sum,item)=>sum+item.amount*item.quantity,0);
  const cartReward = dessertDiscount(rewards,cart,table);
  const placeOrder=async()=>{
    if(submitting.current || !publicMode || !table || !cart.length) return;
    const items=cart.map(({id,quantity,options,note})=>({id,quantity,options,note}));
    const signature=JSON.stringify([campaign.slug,table,items]);
    if(lastRequest.current.signature!==signature) lastRequest.current={signature,id:crypto.randomUUID()};
    submitting.current=true;setOrderBusy(true);setOrderError('');
    try {
      const {order}=await api.placeDemoOrder(campaign.slug,{table,items,requestId:lastRequest.current.id});
      lastRequest.current={};setPlacedOrder(order);setCart([]);
      setOrderHistory(rows=>[order,...rows.filter(row=>row.id!==order.id)]);
      await loadOrders();
    } catch(error){setOrderError(error.message);}
    finally{submitting.current=false;setOrderBusy(false);}
  };
  const loadOrders=async()=>{if(!publicMode)return;try{const result=await api.orderHistory(campaign.slug);setOrderHistory(result.orders);setBilledTotal(result.billedTotal);setHasReservation(!!result.hasReservation);setTableMembers(result.visit?.members||[]);setVisitId(result.visit?.id||'');setPendingTable(!!result.visit?.pending);setTable(result.visit?.pending?'':result.visit?.table||'');setGuestName(result.visit?.name||'');}catch{}};
  useEffect(()=>{setOrderHistory([]);setBilledTotal(0);if(!publicMode||!persistedSession)return;loadOrders();const timer=setInterval(loadOrders,2500);return ()=>clearInterval(timer);},[campaignId,publicMode,persistedSession]);
  useEffect(()=>{if(!publicMode||!persistedSession||!inviteId.current)return;let active=true;api.inviteInfo(campaign.slug,inviteId.current).then(info=>{if(active){setInviteError('');setSheet({type:'invite-join',data:info});}}).catch(error=>{if(active){setInviteError(error.message);setSheet({type:'invite-join',data:null});}});return()=>{active=false;};},[campaignId,publicMode,persistedSession]);
  const inviteLink = visitId ? new URL('/c/'+encodeURIComponent(campaign.slug)+'?invite='+encodeURIComponent(visitId),window.location.origin).href : '';
  const joinInvitation=async(event)=>{event.preventDefault();setJoinBusy(true);setInviteError('');try{const result=await api.joinInvite(campaign.slug,sheet?.type==='invite-join'?inviteId.current:'',joinName);setVisitId(result.visit.id);setPendingTable(!!result.visit.pending);setTable(result.visit.pending?'':result.visit.table);setGuestName(result.visit.name);setJoinName(result.visit.name);inviteId.current=null;setSheet(null);await loadOrders();setTab('home');}catch(error){setInviteError(error.message);}finally{setJoinBusy(false);}};
  const joinReservation=async(event)=>{event.preventDefault();setJoinBusy(true);setInviteError('');try{const result=await api.joinReservation(campaign.slug,joinReservationId,joinName);setVisitId(result.visit.id);setPendingTable(!!result.visit.pending);setTable(result.visit.pending?'':result.visit.table);setGuestName(result.visit.name);setJoinName(result.visit.name);setSheet(null);await loadOrders();setTab('home');}catch(error){setInviteError(error.message);}finally{setJoinBusy(false);}};
  const shareInvite=async()=>{setInviteNotice('');try{if(navigator.share){await navigator.share({title:'Join my table at '+values.venue,url:inviteLink});}else{await navigator.clipboard.writeText(inviteLink);setInviteNotice('Link copied.');}}catch(error){if(error.name!=='AbortError')setInviteNotice('Copy the link below to share it.');}};
  const joinTable=async(value)=>{setJoinError('');setJoinBusy(true);try{const result=await api.joinTable(campaign.slug,value,joinName);setTable(result.visit.table);setGuestName(result.visit.name);setJoinName(result.visit.name);setTableInput(result.visit.table);setSheet(null);setPlacedOrder(null);setOrderHistory([]);setBilledTotal(0);await loadOrders();}catch(error){setJoinError(error.message);}finally{setJoinBusy(false);}};
  useEffect(()=>{if(!scanning)return;let stream,active=true,frame;const start=async()=>{try{if(!('BarcodeDetector'in window))throw new Error('QR scanning is not supported in this browser. Enter the table number below.');stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'}});if(!active)return;scanVideo.current.srcObject=stream;await scanVideo.current.play();const detector=new window.BarcodeDetector({formats:['qr_code']});const tick=async()=>{if(!active)return;try{const codes=await detector.detect(scanVideo.current);if(codes.length){const raw=codes[0].rawValue;let value=raw;try{const url=new URL(raw);value=url.searchParams.get('table')||url.searchParams.get('tableId')||url.pathname.split('/').filter(Boolean).at(-1)||raw;}catch{}value=String(value).match(/[A-Za-z]*\d+[A-Za-z0-9-]*/)?.[0]||'';if(value){setTableInput(value.toUpperCase());setScanning(false);return;}}}catch{}frame=requestAnimationFrame(tick);};tick();}catch(error){setScanError(error.message||'Camera access unavailable. Enter the table number instead.');setScanning(false);}};start();return()=>{active=false;cancelAnimationFrame(frame);stream?.getTracks().forEach(track=>track.stop());};},[scanning]);


  const promoAllowed = values.offers && !paused && !ops.sold && ['preview','arrival','wait'].includes(phase);
  const heroTitle = phase==='after'?'Hello, 2027.':phase==='wrap'?'What a night.':values.title;
  const heroSubtitle = phase==='main'?'The physical celebration comes first. Put the phone away when you’re ready.':phase==='wrap'?'Thank you for being part of the evening.':values.subtitle;
  const primaryAction = phase==='preview' ? booking : phase==='main' ? <button className="guest-primary" onClick={()=>setTab('programme')}>See programme <ArrowRight size={14}/></button> : phase==='wrap'||phase==='after' ? <button className="guest-primary" onClick={()=>showSheet('return',null)}>View recap & return <ArrowRight size={14}/></button> : values.menuMode==='link'&&values.menuUrl ? <a className="guest-primary" href={values.menuUrl} target="_blank" rel="noreferrer" onClick={()=>track('menu_open')}>Open restaurant menu <ArrowRight size={14}/></a> : <button className="guest-primary" onClick={()=>setTab('menu')}>{values.menuMode==='none'?'Food & package help':'View menu & packages'} <ArrowRight size={14}/></button>;
  const guestNavigation=<nav className="guest-bottom-nav" aria-label="Guest navigation">{tabs.map(([key,Icon,label])=><button key={key} className={tab===key?'current':''} aria-current={tab===key?'page':undefined} onClick={()=>{setTab(key);if(key==='order')loadOrders();}}><strong><Icon aria-hidden="true"/></strong><span>{label}{key==='order'&&cart.length?` · ${cart.reduce((sum,line)=>sum+line.quantity,0)}`:''}</span></button>)}</nav>;

  const previewGameImages={beerRun:'/assets/pub.jpg',spinWheel:'/assets/brownie.jpg',tableTrivia:'/assets/community.jpg',musicBingo:'/assets/tonight-live-band.jpg',mysteryDraw:'/assets/gala.jpg',lastCallDraw:'/assets/tonight-afterhours.jpg'};
  const enabledPreviewGames=studioPreview?workspaceGameCatalog.filter(game=>workspaceGames?.[game.key]):[];
  return <div className={embeddedPreview||publicMode?'public-guest-shell':'phone'} style={{'--guest-accent':campaign.accent,'--guest-soft':campaign.soft,'--guest-bg':campaign.bg,'--guest-hero-image':`url("${values.asset||campaign.asset||'/assets/gala.jpg'}")`}}>
    <div className="guest-device">
      <header className="guest-header"><div><b>{campaign.venue}</b><small>{campaign.kind}</small></div><span className="guest-event-badge">NYE 2027</span></header>
      {publicLayout&&guestNavigation}
      <main className="guest-viewport">
        {publicMode && persistedSession && <GameBanner slug={campaign.slug} table={table} revision={orderHistory.length} venueImage={values.asset} wheelImage={values.itemImages?.[0]||'/assets/brownie.jpg'}
          tab={tab} roundId={roundId} navigate={setTab} onRewards={setRewards} hasReservation={hasReservation} onNeedReservation={()=>setSheet({type:'game-access'})} onChooseTable={()=>setSheet({type:'table'})}
          onMenu={category=>{setSheet(null);setMenuCategory(category);setTab('menu');}}/>}
        {studioPreview&&enabledPreviewGames.length>0&&<section className={`game-strip gb-banner game-count-${Math.min(6,enabledPreviewGames.length)}`} aria-label="Enabled game previews">{enabledPreviewGames.map(game=><div className={`studio-preview-game ${game.key==='beerRun'||game.key==='spinWheel'?'available-game':'demo-game-tile'}`} key={game.key} style={{'--guest-game-image':`url("${previewGameImages[game.key]}")`}}><span className="game-mark">{game.key==='beerRun'?<Beer/>:<Disc3/>}</span><span className="tile-text"><strong>{game.title}</strong><small>{game.kind==='preview'?'Preview · coming soon':'Restaurant game'}</small></span></div>)}</section>}
        {tab==='home' && <>
          <section className="venue-intro"><h1>{heroTitle}</h1><p>{heroSubtitle}</p></section>{reservation&&<div className="reservation-confirmed"><strong>Reservation confirmed</strong><span>{displayReservationDate(reservation)} · {reservation.time} IST<br/>{reservation.id}</span><small>Local demo reservation</small></div>}
          {guestView&&(reservation||visitId)&&<section className="table-invitation"><h2>Invite your table</h2>{visitId?<><p>Share this link with your friends.</p><button className="guest-secondary" onClick={shareInvite}>Invite to table <ArrowRight size={14}/></button><label>Invitation link<input readOnly value={inviteLink} onClick={e=>e.currentTarget.select()}/></label>{inviteNotice&&<small role="status">{inviteNotice}</small>}</>:<><p>Start your group and share an invitation.</p><button className="guest-secondary" onClick={()=>{setInviteError('');setSheet({type:'invite-host'});}}>Invite to table <ArrowRight size={14}/></button></>}</section>}
          {guestView&&<button className="guest-table-prompt" onClick={()=>setSheet({type:'table'})}><b>{table?`Ordering for ${table}`:'Select your table'}</b><em>{table?'Change table':'Scan QR or enter number'} <ArrowRight size={12}/></em></button>}
          {guestView&&visitId&&<section className="table-members"><div className="table-members-header"><div><small>YOUR TABLE</small><h2>Good company</h2></div><span>{pendingTable?'Table to be selected':table}</span></div><ul>{tableMembers.map((member,index)=><li key={index}><span className="member-avatar" aria-hidden="true">{member.name.trim().charAt(0).toUpperCase()}</span><span>{member.name}{member.isYou&&<small> · You</small>}</span></li>)}</ul></section>}
          {guestView&&values.activityEnabled&&phase==='wait'&&!ops.paused&&!ops.rush&&<section className={`consumer-moment${submitted?' is-complete':''}`} aria-labelledby="consumer-moment-title"><span>OPTIONAL · WHEN YOUR TABLE IS READY</span><h2 id="consumer-moment-title">{submitted?'Your table moment is saved.':activityDismissed?'You skipped this moment.':settled?'A small moment for the table.':'Take a moment to settle in.'}</h2><p>{submitted?'Thanks for sharing a choice with your table.':activityDismissed?'You can keep enjoying the evening; nothing else is needed.':settled?values.question:'Put your phone down, get comfortable and let us know when your table is ready.'}</p>{!settled&&!submitted&&!activityDismissed&&<button className="guest-secondary" onClick={async()=>{if(await performAction('settle'))setLocalSettled(true);}}>We’re settled <ArrowRight size={14}/></button>}{settled&&!submitted&&!activityDismissed&&<button className="guest-primary" onClick={()=>showSheet('activity',null)}>Choose together <ArrowRight size={14}/></button>}{actionError&&<p className="guest-action-inline-error" role="alert">{actionError}</p>}</section>}
          {primaryAction}
          {guestView&&phase!=='preview'&&<button className="guest-secondary venue-booking-entry" onClick={()=>setSheet({type:'reservation'})}>Book a reservation <ArrowRight size={14}/></button>}
          {guestView&&promoAllowed&&values.offers&&<section className="campaign-features"><header><span>FEATURED BY THE CAMPAIGN</span><h2>For the table</h2></header><div className="campaign-feature-list">{(values.items||[]).map((item,index)=><button className="guest-item-card" key={item.name+'-'+index} onClick={()=>showSheet('item',{item})}><span className="guest-item-image" aria-hidden="true" style={itemImage(index)?{backgroundImage:`linear-gradient(140deg,#183b3040,#183b30a0),url("${itemImage(index)}")`}:{}}/><span className="guest-item-copy"><small>{item.type==='included'?'PACKAGE ITEM':'RESTAURANT FEATURE'}</small><b>{item.name}</b><span>{item.price}</span><em>Details <ArrowRight size={12}/></em></span></button>)}</div></section>}
          <button className="package-card" onClick={()=>showSheet('package',null)}><span><small>ENTRY & PACKAGE DETAILS</small><b>Know what’s included.</b><em>{values.packageTerms}</em></span><ChevronRight size={16}/></button>
          {promoAllowed && <button className="guest-secondary" onClick={()=>{setMenuCategory('All');setTab('menu');}}>Today’s specials</button>}
        </>}
        {tab==='menu'&&<RestaurantMenu catalog={catalog} specials={catalog.filter(item=>item.category==='Featured' && !(ops.sold&&item.id==='featured-0'))}
          category={menuCategory} setCategory={setMenuCategory} quantity={itemQuantity} adjust={adjustMenuItem}
          count={cart.reduce((sum,line)=>sum+line.quantity,0)} subtotal={subtotal} checkout={()=>setTab('order')} values={values} menuAction={menuAction}/>}
        {tab==='order'&&<><h1 className="guest-page-title">Your cart</h1>{table && !placedOrder && <button className="guest-text-button" onClick={()=>setSheet({type:'table'})}>{guestName} · {table} · Change table</button>}{!table&&!placedOrder&&<div className="guest-info-card"><b>Select a table for this order.</b><button className="guest-primary" onClick={()=>setSheet({type:'table'})}>Scan QR or enter table <ArrowRight size={13}/></button></div>}{placedOrder&&!cart.length?<div className="order-confirmation"><span>✓</span><small>DEMO ORDER RECEIVED</small><h2>{placedOrder.id}</h2><p>Order for {placedOrder.table} · {placedOrder.venue}</p><b>₹{placedOrder.total}</b>{placedOrder.discount&&<div className="receipt-discount">{placedOrder.discount.source==='beer-run'?'Beer Run reward':'Wheel reward'} · {placedOrder.discount.percent}% off dessert · −₹{placedOrder.discount.amount}</div>}<div>Saved to your demo bill.</div><button className="guest-primary" onClick={()=>{setPlacedOrder(null);setTab('menu');}}>Order another round</button></div>:<>{!cart.length?<div className="guest-info-card"><b>Your cart is empty.</b><p>Browse the menu and add dishes to start an order{table?` for ${table}`:''}.</p><button className="guest-primary" onClick={()=>setTab('menu')}>Browse menu <ArrowRight size={13}/></button></div>:<><div className="order-cart-list">{cart.map(item=><article key={item.lineId}><div><b>{item.name}</b><small>{item.options.join(' · ')||'Standard'} · ₹{item.amount} each</small>{item.note&&<small>{item.note}</small>}<button onClick={()=>{setChoice(item.options[0]||'Regular');setItemNote(item.note||'');setSheet({type:'customize',data:{item}});}}>Edit</button><button onClick={()=>setCart(current=>current.filter(row=>row.lineId!==item.lineId))}>Remove</button></div><div className="order-quantity"><button onClick={()=>setCart(current=>current.map(row=>row.lineId===item.lineId?{...row,quantity:Math.max(1,row.quantity-1)}:row))}>−</button><b>{item.quantity}</b><button onClick={()=>setCart(current=>current.map(row=>row.lineId===item.lineId?{...row,quantity:Math.min(20,row.quantity+1)}:row))}>+</button></div><strong>₹{item.amount*item.quantity}</strong></article>)}</div><div className="order-subtotal"><span>Subtotal</span><b>₹{subtotal}</b></div>{cartReward&&<p className="earned-reward">{cartReward.source==='beer-run'?'Beer Run':'Wheel'} · {cartReward.percent}% off one dessert · −₹{cartReward.amount}</p>}{orderError&&<div className="guest-action-inline-error">{orderError}</div>}<button className="guest-primary" disabled={orderBusy||!table||!publicMode} onClick={placeOrder}>{!table?'Choose a table to continue':orderBusy?'Placing demo order…':`Place demo order · ₹${subtotal-(cartReward?.amount||0)}`} <ArrowRight size={14}/></button><p className="dietary-note">Demo checkout · No charge or kitchen ticket.</p></>}</>}</>}
        {tab==='order'&&guestView&&<section className="guest-order-history"><div><h2>Your orders & bill so far</h2></div><strong>₹{billedTotal}</strong>{orderHistory.length?orderHistory.map(order=><article key={order.id}><div><b>{order.id} · {order.guestName || 'Guest'} · {order.table}{order.status==='demo_cancelled'?' · Cancelled':order.status==='demo_corrected'?' · Corrected':''}</b><small>{new Date(order.createdAt).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST'} · {order.items.map(item=>`${item.name} ×${item.quantity}`).join(', ')}</small></div><strong>₹{order.total}</strong></article>):<p>No orders placed during this visit yet.</p>}<small>Local demo bill total. Taxes, service charges and payment are not included.</small></section>}        {tab==='programme' && <><TonightProgramme slots={values.times || []} placement={values.tonightPlacement} venueImage={values.asset} venueName={values.venue} sample={["cafe","pub","community","premium","family"].includes(campaign.id)} performances={guestView ? demonstrationLineupFor(campaign.id) : []} onSelectPerformance={performance=>showSheet('performance',performance)}/>{guestView&&<div className="tonight-reservation-actions"><button className="guest-secondary" onClick={()=>{setInviteError("");setSheet({type:"reservation-join"});}}>Join a reservation <ArrowRight size={14}/></button></div>}</>}
        {tab==='more' && <><h1 className="guest-page-title">Venue details</h1><button className="more-row" onClick={()=>showSheet('package',null)}><span><small>ENTRY & PACKAGE</small><b>What’s included?</b></span><ChevronRight size={15}/></button><button className="more-row" onClick={()=>setTab('programme')}><span><small>EVENT TIMES</small><b>See the programme</b></span><ChevronRight size={15}/></button>{values.address&&<div className="guest-info-card"><b>Find {values.venue}</b><p>{values.address}</p>{values.mapUrl&&<a className="guest-inline-link" href={values.mapUrl} target="_blank" rel="noreferrer">Open directions <ArrowRight size={12}/></a>}</div>}{values.phone&&<a className="more-row" href={`tel:${values.phone}`}><span><small>CONTACT THE VENUE</small><b>{values.phone}</b></span><ChevronRight size={15}/></a>}{(phase==='wrap'||phase==='after')&&<button className="more-row" onClick={()=>{track('recap_open');showSheet('return',null);}}><span><small>YOUR RECAP</small><b>{campaign.returnTitle}</b></span><ChevronRight size={15}/></button>}{values.returns&&<button className="more-row" onClick={()=>showSheet('return',null)}><span><small>JANUARY</small><b>{grant?'View your issued benefit':'Return benefit & terms'}</b></span><ChevronRight size={15}/></button>}<div className="guest-info-card"><b>Need a hand?</b><p>Our restaurant team can confirm availability, package details and dietary requirements.</p></div></>}
      </main>
      {!publicLayout&&guestNavigation}
      {sheet?.type==='table'&&<div className="table-select-backdrop"><section className="table-select-card" role="dialog" aria-modal="true" aria-label="Choose your table"><button className="table-modal-close" aria-label="Close table selection" onClick={()=>setSheet(null)}>×</button><h2>Choose your table</h2><p>Enter your name and choose your table to share orders and games.</p><label className="table-guest-name">Your name<input value={joinName} maxLength={60} onChange={event=>setJoinName(event.target.value)} placeholder="Your name"/></label>{joinError&&<p role="alert">{joinError}</p>}{scanning&&<video className="table-scan-video" ref={scanVideo} playsInline muted/>}{scanError&&<div className="guest-action-inline-error">{scanError}</div>}<button className="table-scan-button" onClick={()=>{setScanError('');setScanning(value=>!value);}}>{scanning?'Cancel scan':'▦ Scan table QR'}</button><form onSubmit={event=>{event.preventDefault();if(tableInput.trim())joinTable(tableInput);}}><label>Table number<input value={tableInput} onChange={event=>setTableInput(event.target.value)} placeholder="e.g. T12" autoFocus/></label><button className="guest-primary" disabled={!tableInput.trim()||!joinName.trim()||joinBusy}>Set table <ArrowRight size={14}/></button></form><div className="table-shortcuts">{['T1','T2','T3','T4'].map(number=><button key={number} onClick={()=>setTableInput(number)}>{number}</button>)}</div></section></div>}
      {sheet && sheet.type!=="table" && <div className="guest-sheet-backdrop" onClick={()=>setSheet(null)}><section className="guest-sheet" role="dialog" aria-modal="true" onClick={event=>event.stopPropagation()}><div className="sheet-handle"/><div className="sheet-head"><span>TONIGHT · DETAILS</span><button aria-label="Close" onClick={()=>setSheet(null)}><X size={16}/></button></div>
{['invite-host','invite-join'].includes(sheet.type)&&<form className="invite-form" onSubmit={joinInvitation}><h2>{sheet.type==='invite-host'?'Start your table':'Join your friends'}</h2>{sheet.type==='invite-join'&&sheet.data&&<p>{sheet.data.table?'Joining table '+sheet.data.table:'Your table will be selected at the venue.'}</p>}{inviteError&&<p role="alert">{inviteError}</p>}{(sheet.type==='invite-host'||sheet.data)&&<><label>Your name<input value={joinName} onChange={e=>setJoinName(e.target.value)} maxLength={60} required autoFocus placeholder="Your name"/></label><button className="guest-primary" disabled={joinBusy||!joinName.trim()}>{joinBusy?'Joining…':sheet.type==='invite-host'?'Create invitation':'Join table'}</button></>}</form>}
        {sheet.type==='game-access'&&<div className="game-access"><h2>Join the experience</h2><p>Book a reservation or join your friends’ reservation, then select your table to take part.</p><button className="guest-primary" onClick={()=>setSheet({type:'reservation'})}>Book a reservation <ArrowRight size={14}/></button><button className="guest-secondary" onClick={()=>{setInviteError('');setSheet({type:'reservation-join'});}}>Join a reservation <ArrowRight size={14}/></button></div>}
        {sheet.type==='reservation-join'&&<form className="invite-form" onSubmit={joinReservation}><h2>Join a reservation</h2><p>Enter the reservation ID shared by your friend.</p><label>Reservation ID<input value={joinReservationId} onChange={event=>setJoinReservationId(event.target.value)} required autoFocus placeholder="RSV-…"/></label><label>Your name<input value={joinName} onChange={event=>setJoinName(event.target.value)} required maxLength={60} placeholder="Your name"/></label>{inviteError&&<p role="alert">{inviteError}</p>}<button className="guest-primary" disabled={joinBusy||!joinReservationId.trim()||!joinName.trim()}>{joinBusy?'Joining…':'Join reservation'}</button></form>}
        {sheet.type==='reservation'&&<ReservationForm venue={values.venue} date={reservationDate} setDate={setReservationDate} time={reservationTime} setTime={setReservationTime} busy={reservationBusy} error={reservationError} onSubmit={async e=>{e.preventDefault();setReservationBusy(true);setReservationError('');try{const result=await api.reserve(campaign.slug,reservationDate,reservationTime);setReservation(result.reservation);setSheet(null);setTab('home');}catch(error){setReservationError(error.message);}finally{setReservationBusy(false);}}}/>}
        {sheet.type==='customize'&&<><span className="sheet-eyebrow">CUSTOMIZE YOUR DISH</span><h2>{sheet.data.item.name}</h2><b className="sheet-price">₹{sheet.data.item.amount}</b><p>{sheet.data.item.desc}</p>{!['Beer','Drinks','Coffee','Dessert'].includes(catalog.find(dish=>dish.id===sheet.data.item.id)?.category)&&<div className="guest-info-card"><b>Preparation</b><div className="choice-list">{['Regular','Mild spice','Extra spice','No onion'].map(option=><button key={option} onClick={()=>setChoice(option)} className={choice===option?'selected':''}>{option}</button>)}</div></div>}<label className="order-note-label">Special request<input maxLength="160" placeholder="Optional note for the kitchen" value={itemNote} onChange={event=>setItemNote(event.target.value)}/></label><button className="guest-primary" onClick={()=>{setCart(current=>current.map(row=>row.lineId===sheet.data.item.lineId?{...row,options:[choice||'Regular'],note:itemNote}:row));setSheet(null);}}>Save changes <ArrowRight size={14}/></button></>}
        {sheet.type==='item' && <><span className="sheet-eyebrow">{sheet.data.item.type==='included'?'PACKAGE ITEM · CONFIRM':'RESTAURANT-APPROVED FEATURE'}</span><h2>{sheet.data.item.name}</h2><b className="sheet-price">{sheet.data.item.price}</b><p>{sheet.data.item.desc}</p><div className="guest-info-card">Confirm availability, package inclusion, ingredients and allergens with the restaurant team.</div><button className="guest-primary" onClick={()=>{setSheet(null);setTab('menu');}}>Continue to menu <ArrowRight size={14}/></button></>}
        {sheet.type==='package' && <><span className="sheet-eyebrow">ENTRY & PACKAGE DETAILS</span><h2>Know what’s included.</h2><p>{values.packageTerms}</p>{booking}</>}
        {sheet.type==='booking' && <><span className="sheet-eyebrow">PLAN YOUR VISIT</span><h2>{values.bookingMode==='rsvp'?'RSVP with the venue':'Ask the restaurant team'}</h2><p>{values.bookingMode==='walkin'?'This venue shares walk-in information only. Contact the restaurant directly for seating availability.':'Continue to the restaurant’s existing booking route or ask staff to confirm the details.'}</p>{values.bookingUrl?<a className="guest-primary" href={values.bookingUrl} target="_blank" rel="noreferrer" onClick={()=>track('booking_click')}>{bookingLabel} <ArrowRight size={14}/></a>:<div className="guest-info-card">The restaurant has not configured an online {values.bookingMode} link. Please contact the venue directly.</div>}</>}
        {sheet.type==='performance' && sheet.data && <div className="performance-detail">
          <div className="performance-detail-art"><img src={sheet.data.image} alt={sheet.data.imageAlt} onError={event=>{event.currentTarget.src=values.asset||'/assets/pub.jpg';}}/><span>Illustrative performance image</span></div>
          <span className="sheet-eyebrow">{sheet.data.category} · DEMONSTRATION LISTING</span>
          <h2>{sheet.data.title}</h2><strong className="performance-detail-artist">{sheet.data.performer}</strong>
          <p>{sheet.data.description}</p>
          <div className="performance-detail-facts"><span><small>TIME</small><b>{sheet.data.start}–{sheet.data.end} IST</b></span><span><small>GENRE</small><b>{sheet.data.genre}</b></span><span><small>VENUE</small><b>{values.venue}</b></span><span><small>AREA</small><b>{sheet.data.area}</b></span></div>
          <p className="performance-demo-disclaimer">Illustrative schedule and artwork only. Confirm performers, timings and availability with the venue.</p>
          <button className="guest-secondary" onClick={()=>{setSheet(null);setTab('home');}}>View venue details <ArrowRight size={14}/></button>
        </div>}
        {sheet.type==='activity' && <><span className="sheet-eyebrow">OPTIONAL · TABLE MOMENT</span><h2>{values.question}</h2><p>{campaign.activity}. You can skip this at any time.</p><div className="choice-list">{values.choices.map(value=><button key={value} onClick={()=>setChoice(value)} className={choice===value?'selected':''}>{value}</button>)}</div><div className="guest-info-card">{values.follow}</div><button className="guest-primary" disabled={!choice} onClick={async()=>{if(await performAction('activity_submit',choice)){setLocalSubmitted(true);setSheet(null);}}}>Save my choice <ArrowRight size={14}/></button><button className="guest-text-button" onClick={async()=>{if(await performAction('activity_skip')){setLocalSkipped(true);setSheet(null);}}}>Skip</button>{actionError&&<div className="guest-action-inline-error">{actionError}</div>}</>}
        {sheet.type==='return' && <><span className="sheet-eyebrow">OPTIONAL JANUARY RETURN</span><h2>{campaign.returnTitle}</h2>{grant?<><p>{grant.benefit}</p><div className="guest-info-card"><b>Issued benefit · demo only</b><p>{grant.terms}</p><strong className="demo-grant-code">{grant.grantId}</strong><small>This local demo code is not a valid voucher. A production benefit needs venue authorization and redemption verification.</small></div></>:<><p>{values.proof&&!ops.verified?'This benefit is available only after the venue records trusted bill verification.':values.benefit}</p><div className="guest-info-card"><b>Terms</b><p>{values.terms}</p><small>Terms are pinned to the published campaign version. Viewing this page does not issue a benefit.</small></div></>}{phase==='wrap'&&!grant&&values.returns&&!ops.paused&&!ops.rush&&!ops.quota&&(!values.proof||ops.verified)?<button className="guest-primary" onClick={async()=>{if(await performAction('return_claim'))setSheet(null);}}>Claim return benefit <Check size={14}/></button>:!grant&&values.returns&&phase==='after'?<button className="guest-secondary" onClick={async()=>{if(await performAction('return_interest'))setSheet(null);}}>Save return interest <ArrowRight size={13}/></button>:!grant&&<div className="guest-info-card">{ops.quota?'The venue allocation is exhausted.':ops.paused||ops.rush?'The venue has paused benefit claims during service.':values.proof&&!ops.verified?'Bill verification is required for this offer.':phase!=='wrap'?'An eligible return benefit can be claimed at wrap-up.':'This benefit is not available.'}</div>}{actionError&&<div className="guest-action-inline-error">{actionError}</div>}</>}
      </section></div>}
    </div>
  </div>;
}
