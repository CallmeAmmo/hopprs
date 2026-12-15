import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID, randomBytes, createHash, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { campaigns as seeds, phases } from '../src/data/campaigns.js';
import { publicCampaign, readStore, updateStore } from './store.js';
import { menuForCampaign } from '../src/data/menus.js';
import {gameAction,todayGames,redeemReward,submitSongVote,submitShoutOut,songPollHistory} from './rounds.js';
import { workspaceGameCatalog, shoutOutStartingTokens, defaultSongVoteConfig } from '../src/data/games.js';

const isHosted = Boolean(process.env.PORT);
const port = Number(process.env.PORT || process.env.HOPPRS_API_PORT || 4174);
const frontendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const contentTypes = { '.css':'text/css; charset=utf-8', '.html':'text/html; charset=utf-8', '.ico':'image/x-icon', '.jpeg':'image/jpeg', '.jpg':'image/jpeg', '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8', '.png':'image/png', '.svg':'image/svg+xml', '.webp':'image/webp', '.woff':'font/woff', '.woff2':'font/woff2' };
const phaseIds = Object.keys(phases);
const menuModes = ['native', 'link', 'none'];
const bookingModes = ['booking', 'rsvp', 'walkin'];
const eventTypes = ['campaign_open', 'menu_open', 'booking_click', 'package_open', 'item_open', 'activity_open', 'activity_submitted', 'activity_skipped', 'recap_open', 'return_interest', 'return_claimed', 'proof_simulated', 'phase_view'];
const assetPattern = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
const authAttempts=new Map();

function derivePassword(password,salt,length=64) {
  return new Promise((resolve,reject)=>scryptCallback(password,salt,length,(error,key)=>error?reject(error):resolve(key)));
}
function hashToken(token) { return createHash('sha256').update(token).digest('hex'); }
function indiaDay(value=new Date()) { return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value)); }
function cookieValue(req,name) { return (req.headers.cookie||'').split(';').map(item=>item.trim()).find(item=>item.startsWith(`${name}=`))?.slice(name.length+1); }
function setAuthCookie(res,token,maxAge=604800) {
  const secure=process.env.HOPPRS_COOKIE_SECURE==='1'?'; Secure':'';
  res.setHeader('Set-Cookie',`hopprs_auth=${token}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Strict${secure}`);
}
function clearAuthCookie(res) { const secure=process.env.HOPPRS_COOKIE_SECURE==='1'?'; Secure':'';res.setHeader('Set-Cookie',`hopprs_auth=; Path=/; Max-Age=0; HttpOnly; SameSite=Strict${secure}`); }
function rateLimited(req) {
  const key=req.socket.remoteAddress||'local';const now=Date.now();const current=authAttempts.get(key)||{count:0,resetAt:now+15*60*1000};
  if(current.resetAt<=now){current.count=0;current.resetAt=now+15*60*1000;}
  current.count++;authAttempts.set(key,current);return current.count>12;
}
async function currentUser(req) {
  const token=cookieValue(req,'hopprs_auth');if(!token||token.length>100)return null;
  const tokenHash=hashToken(token);const state=await readStore();
  const session=state.sessions.find(item=>item.tokenHash===tokenHash&&new Date(item.expiresAt).getTime()>Date.now());
  if(!session)return null;
  const workspace=state.workspaces.find(item=>item.id===session.workspaceId);if(!workspace)return null;
  const storedUser=state.users.find(item=>item.id===session.userId);
  if(!storedUser&&!session.demo)return null;
  return {id:session.userId,name:storedUser?.name||'Demo owner',email:storedUser?.email||'demo@hopprs.local',role:session.role,workspace,session};
}
async function createSession(workspaceId,userId,role,demo=false) {
  const token=randomBytes(32).toString('base64url');
  const session={tokenHash:hashToken(token),workspaceId,userId,role,demo,createdAt:new Date().toISOString(),expiresAt:new Date(Date.now()+7*24*60*60*1000).toISOString()};
  await updateStore(state=>{state.sessions=(state.sessions||[]).filter(item=>new Date(item.expiresAt).getTime()>Date.now());state.sessions.push(session);});
  return {token,session};
}

function json(res, status, value) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(value));
}

async function serveFrontend(req, res, pathname) {
  if (req.method !== 'GET' && req.method !== 'HEAD') return false;
  const pathName = decodeURIComponent(pathname);
  const requestedFile = path.resolve(frontendDir, `.${pathName === '/' ? '/index.html' : pathName}`);
  if (requestedFile !== frontendDir && !requestedFile.startsWith(`${frontendDir}${path.sep}`)) return false;
  let filePath = requestedFile;
  let body;
  try { body = await readFile(filePath); }
  catch {
    if (path.extname(pathName)) return false;
    filePath = path.join(frontendDir, 'index.html');
    try { body = await readFile(filePath); } catch { return false; }
  }
  const isHashedAsset = pathName.startsWith('/assets/');
  res.writeHead(200, {
    'Content-Type': contentTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
    'Cache-Control': isHashedAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
    'Content-Length': body.length,
  });
  res.end(req.method === 'HEAD' ? undefined : body);
  return true;
}

async function readBody(req) {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 7_000_000) throw Object.assign(new Error('Request body is too large'), { status: 413 });
  }
  return raw ? JSON.parse(raw) : {};
}

function validUrl(value) {
  if (!value) return true;
  try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
}

function validAsset(value) {
  return typeof value === 'string' && value.length <= 1_500_000 && (!value || assetPattern.test(value) || /^\/assets\/(?:(?:cafe|pub|community|gala|brownie|flatbread)\.jpg|(?:terrace|coast|hearth)\.png)$/.test(value));
}

function validDraft(value) {
  if (!value || typeof value !== 'object') return false;
  const strings = [['venue',80],['kind',80],['address',180],['phone',40],['title', 85], ['subtitle', 120], ['offerTitle', 90], ['offerCopy', 250], ['packageTerms', 500], ['question', 140], ['follow', 250], ['benefit', 100], ['terms', 350]];
  if (strings.some(([key, max]) => typeof value[key] !== 'string' || value[key].length > max)) return false;
  if (!menuModes.includes(value.menuMode) || !bookingModes.includes(value.bookingMode) || !validUrl(value.menuUrl) || !validUrl(value.bookingUrl) || !validUrl(value.mapUrl)) return false;
  if (!Array.isArray(value.items) || value.items.length !== 2 || !value.items.every(item => item && ['name', 'price', 'desc', 'tag'].every(key => typeof item[key] === 'string' && item[key].length <= 200) && ['paid', 'included'].includes(item.type))) return false;
  if (!Array.isArray(value.times) || value.times.length !== 3 || !value.times.every(row => Array.isArray(row) && row.length === 3 && row.every(cell => typeof cell === 'string' && cell.length <= 100))) return false;
  if (value.tonightPlacement !== undefined && (!value.tonightPlacement || typeof value.tonightPlacement !== 'object' || !['feature','programme','experiences'].every(key => typeof value.tonightPlacement[key] === 'boolean') || ![1,2].includes(value.tonightPlacement.featureCount))) return false;
  if (!Array.isArray(value.choices) || value.choices.length !== 3 || !value.choices.every(choice => typeof choice === 'string' && choice.length <= 80)) return false;
  if (!['offers', 'activityEnabled', 'returns', 'proof'].every(key => typeof value[key] === 'boolean') || !Number.isInteger(value.returnLimit) || value.returnLimit<1 || value.returnLimit>10000) return false;
  return validAsset(value.asset || '') && Array.isArray(value.itemImages) && value.itemImages.length === 2 && value.itemImages.every(validAsset);
}

function publishIssue(draft) {
  if(!validDraft(draft)) return 'Campaign fields are incomplete or invalid.';
  if(!draft.venue.trim()||!draft.title.trim()||!draft.subtitle.trim()||!draft.packageTerms.trim()) return 'Add the restaurant name, a headline, subheading and clear package terms.';
  if(draft.items.some(item=>!item.name.trim()||!item.price.trim()||!item.desc.trim())) return 'Each featured item needs a name, price/inclusion and conditions.';
  if(draft.times.some(row=>!row[0]||!row[1].trim())) return 'Every programme slot needs a time and title.';
  if(draft.offers&&(!draft.offerTitle.trim()||!draft.offerCopy.trim())) return 'Complete approved offer content or turn that module off.';
  if(draft.activityEnabled&&(!draft.question.trim()||draft.choices.some(choice=>!choice.trim())||!draft.follow.trim())) return 'Complete the optional activity or turn that module off.';
  if(draft.returns&&(!draft.benefit.trim()||!draft.terms.trim())) return 'Complete return benefit terms or turn that module off.';
  if(draft.menuMode==='link'&&!draft.menuUrl.trim()) return 'Add the existing menu URL or choose a different menu mode.';
  return '';
}

function idValid(value) { return typeof value === 'string' && /^[a-f0-9-]{36}$/i.test(value); }
function normalizePhone(value) {
  if(typeof value!=='string')return '';
  const phone=value.trim().replace(/[\s().-]/g,'');
  if(!phone)return '';
  return /^\+?\d{7,15}$/.test(phone)?phone:null;
}
function guestSession(req,res) {
  const current=(req.headers.cookie||'').split(';').map(item=>item.trim()).find(item=>item.startsWith('hopprs_guest='))?.slice('hopprs_guest='.length);
  if(idValid(current)) return current;
  const fresh=randomUUID();
  const secure=process.env.HOPPRS_COOKIE_SECURE==='1'?'; Secure':'';
  res.setHeader('Set-Cookie',`hopprs_guest=${fresh}; Path=/; Max-Age=7776000; HttpOnly; SameSite=Lax${secure}`);
  return fresh;
}
function appendEvent(campaign, type, sessionId, eventId, phase=campaign.operations.phase) {
  if (campaign.events.some(event=>event.eventId===eventId)) return false;
  campaign.events.push({ type, sessionId, eventId, at:new Date().toISOString(), version:campaign.published?.version||0, phase });
  return true;
}
function adminCampaign(campaign) {
  const {events,guestSessions,operationsHistory,...safe}=campaign;
  return {...safe,eventCount:events?.length||0};
}
function workspaceGameSettings(state, campaign) {
  const workspace = state.workspaces.find(item => item.id === campaign.workspaceId);
  return Object.fromEntries(workspaceGameCatalog.map(game => [game.key, workspace?.games?.[game.key] !== false]));
}
function normalizeSongVoteConfig(input) {
  if(!input||!Array.isArray(input.songs)||input.songs.length<2||input.songs.length>10) return null;
  const titles=new Set(),ids=new Set(),songs=[];
  for(const [index,row] of input.songs.entries()) {
    const title=String(row?.title||'').trim(),artist=String(row?.artist||'').trim();
    if(title.length<1||title.length>80||artist.length>80||titles.has(title.toLocaleLowerCase())) return null;
    const base=title.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48)||'song';
    let id=String(row?.id||`${base}-${index+1}`).toLowerCase();
    if(!/^[a-z0-9-]{1,64}$/.test(id)||ids.has(id)) id=`${base}-${index+1}`;
    if(ids.has(id)) return null;
    titles.add(title.toLocaleLowerCase());ids.add(id);songs.push({id,title,artist});
  }
  return {songs};
}

async function expireOperations(campaignId) {
  const snapshot=await readStore();
  const current=snapshot.campaigns.find(item=>item.id===campaignId)?.operations;
  if(!current?.expiresAt || new Date(current.expiresAt).getTime()>Date.now()) return;
  return updateStore(state=>{
    const campaign=state.campaigns.find(item=>item.id===campaignId);
    if(!campaign?.operations.expiresAt || new Date(campaign.operations.expiresAt).getTime()>Date.now()) return;
    const old=campaign.operations;
    campaign.operations={...old,paused:false,sold:false,rush:false,quota:false,signals:false,verified:false,expiresAt:null,updatedAt:new Date().toISOString()};
    campaign.operationsHistory.push({at:new Date().toISOString(),reason:'Automatic expiry',phase:old.phase,expiresAt:null});
  });
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const parts = url.pathname.split('/').filter(Boolean);
  try {
    if (!url.pathname.startsWith('/api') && await serveFrontend(req, res, url.pathname)) return;
    if (req.method === 'GET' && url.pathname === '/api/health') return json(res, 200, { ok: true, mode: 'local-app' });
    if(req.method==='GET'&&url.pathname==='/api/auth/me') {
      const user=await currentUser(req);
      return json(res,200,user?{authenticated:true,user:{id:user.id,name:user.name,email:user.email,role:user.role},workspace:user.workspace}:{authenticated:false});
    }
    if (url.pathname === '/api/admin/workspaces') {
      const actor=await currentUser(req);
      if(!actor)return json(res,401,{error:'Sign in to manage this workspace.'});
      if(actor.role!=='superadmin')return json(res,403,{error:'Super-admin access is required.'});
      if(req.method==='GET') {
        const state=await readStore();
        return json(res,200,{workspaces:state.workspaces.map(workspace=>({...workspace,campaignCount:state.campaigns.filter(campaign=>campaign.workspaceId===workspace.id).length})),activeWorkspaceId:actor.workspace.id});
      }
      if(req.method==='POST') {
        const input=await readBody(req);
        const changed=await updateStore(state=>{
          const workspace=state.workspaces.find(item=>item.id===input.workspaceId);
          const session=state.sessions.find(item=>item.tokenHash===hashToken(cookieValue(req,'hopprs_auth')||''));
          if(!workspace||!session||session.role!=='superadmin')return null;
          session.workspaceId=workspace.id;
          return workspace;
        });
        return changed?json(res,200,{workspace:changed}):json(res,404,{error:'Restaurant workspace not found.'});
      }
      return json(res,405,{error:'Method not allowed.'});
    }
    if (url.pathname === '/api/workspace/games') {
      const actor = await currentUser(req);
      if (!actor) return json(res, 401, { error: 'Sign in to manage this workspace.' });
      const defaults = Object.fromEntries(workspaceGameCatalog.map(game => [game.key, true]));
      if (req.method === 'GET') return json(res, 200, { games: { ...defaults, ...(actor.workspace.games || {}) }, songVoteConfig:actor.workspace.gameSettings?.songVote||defaultSongVoteConfig });
      if (req.method === 'PUT') {
        const input = await readBody(req);
        if (!input.games || workspaceGameCatalog.some(game => typeof input.games[game.key] !== 'boolean')) return json(res, 400, { error: 'Choose whether each restaurant game is available.' });
        const songVoteConfig=normalizeSongVoteConfig(input.songVoteConfig);
        if(!songVoteConfig)return json(res,400,{error:'Set 2–10 unique song titles.'});
        const saved = await updateStore(state => {
          const workspace = state.workspaces.find(item => item.id === actor.workspace.id);
          if (!workspace) return null;
          workspace.games = Object.fromEntries(workspaceGameCatalog.map(game => [game.key, input.games[game.key]]));
          workspace.gameSettings ||= {};
          workspace.gameSettings.songVote=songVoteConfig;
          return {games:workspace.games,songVoteConfig:workspace.gameSettings.songVote};
        });
        return saved ? json(res, 200, saved) : json(res, 404, { error: 'Workspace not found.' });
      }
      return json(res, 405, { error: 'Method not allowed.' });
    }
    if (url.pathname === '/api/workspace/table-orders' || (parts[0]==='api'&&parts[1]==='workspace'&&((parts[2]==='orders'&&parts[3])||(parts[2]==='reservations'&&parts[3])))) {
      const actor=await currentUser(req);
      if(!actor)return json(res,401,{error:'Sign in to manage this workspace.'});
      const workspaceId=actor.workspace.id;
      if(req.method==='GET'&&url.pathname==='/api/workspace/table-orders'){
        const state=await readStore();
        const campaignIds=new Set(state.campaigns.filter(item=>item.workspaceId===workspaceId).map(item=>item.id));
        const orders=(state.orders||[]).filter(order=>campaignIds.has(order.campaignId)).map(({sessionId,requestId,...safe})=>safe);
        const campaigns=new Map(state.campaigns.filter(item=>item.workspaceId===workspaceId).map(item=>[item.id,item]));
        const visits=(state.tableVisits||[]).filter(visit=>campaignIds.has(visit.campaignId)).map(visit=>{
          const campaign=campaigns.get(visit.campaignId);
          const members=Object.values(campaign?.guestSessions||{}).filter(guest=>guest.tableVisitId===visit.id).map(guest=>({name:guest.name||'Guest',reservationId:guest.reservation?.id||null,phone:guest.phone||guest.reservation?.phone||null}));
          return {...visit,members};
        });
        const reservations=[];
        for(const campaign of campaigns.values())for(const guest of Object.values(campaign.guestSessions||{}))if(guest.reservation){
          const visit=(state.tableVisits||[]).find(item=>item.id===guest.tableVisitId);
          reservations.push({id:guest.reservation.id,campaignId:campaign.id,venue:campaign.draft?.venue||campaign.venue,name:guest.reservation.name||guest.name||'Guest',phone:guest.reservation.phone||null,date:guest.reservation.date,time:guest.reservation.time,createdAt:guest.reservation.createdAt,table:visit&&!visit.pending?visit.table:'',settledAt:visit?.settledAt||null,visitStatus:visit?.settledAt?'paid':visit?.closedAt?'cleared':visit&&!visit.pending?'seated':'booked'});
        }
        const catalogByCampaign=Object.fromEntries(state.campaigns.filter(item=>item.workspaceId===workspaceId).map(campaign=>{
          const featured=(campaign.published?.content?.items||campaign.draft?.items||[]).map((item,index)=>[`featured-${index}`,item.name,Number((item.price?.match(/[\d,]+/)||['0'])[0].replaceAll(',',''))||0,item.desc,'Featured']);
          return [campaign.id,[...menuForCampaign(campaign),...featured].map(([id,name,price,description,category])=>({id,name,price,description,category}))];
        }));
        reservations.sort((a,b)=>a.date.localeCompare(b.date)||a.time.localeCompare(b.time));
        return json(res,200,{orders,visits,reservations,catalogByCampaign});
      }
      if(req.method==='POST'&&parts[2]==='reservations'&&parts[3]&&parts[4]==='assign-table'){
        const input=await readBody(req);
        const table=typeof input.table==='string'?input.table.trim().toUpperCase():'';
        if(!/^[A-Z0-9 -]{1,24}$/.test(table))return json(res,400,{error:'Enter a valid table number.'});
        const result=await updateStore(state=>{
          const campaigns=state.campaigns.filter(item=>item.workspaceId===workspaceId);
          let campaign,owner;
          for(const item of campaigns){const match=Object.values(item.guestSessions||{}).find(guest=>guest.reservation?.id===parts[3]);if(match){campaign=item;owner=match;break;}}
          if(!campaign||!owner)return {error:'Reservation not found in this workspace.',status:404};
          state.tableVisits||=[];
          let visit=state.tableVisits.find(row=>row.id===owner.tableVisitId&&row.campaignId===campaign.id);
          if(visit?.closedAt)return {error:'This reservation has already been cleared.',status:409};
          const occupied=state.tableVisits.find(row=>row.campaignId===campaign.id&&row.table?.toUpperCase()===table&&!row.closedAt&&!row.pending&&row.id!==visit?.id);
          if(occupied)return {error:`${table} is already occupied. Choose another table.`,status:409};
          if(!visit){
            visit={id:randomUUID(),campaignId:campaign.id,slug:campaign.slug,table,pending:false,assignedByMerchant:true,openedAt:new Date().toISOString(),closedAt:null};
            state.tableVisits.push(visit);
            owner.tableVisitId=visit.id;
          }else{
            visit.table=table;
            visit.pending=false;
            visit.assignedByMerchant=true;
            for(const order of state.orders||[])if(order.visitId===visit.id)order.table=table;
          }
          return {reservationId:parts[3],visitId:visit.id,table:visit.table};
        });
        return result.error?json(res,result.status,result):json(res,200,{assignment:result});
      }
      if(req.method==='PATCH'&&parts[2]==='orders'&&parts.length===4){
        const input=await readBody(req);
        const cancel=input.cancel===true;
        if(!cancel&&!Array.isArray(input.items))return json(res,400,{error:'Provide corrected menu items.'});
        const result=await updateStore(state=>{
          const campaignIds=new Set(state.campaigns.filter(item=>item.workspaceId===workspaceId).map(item=>item.id));
          const order=(state.orders||[]).find(item=>item.id===parts[3]&&campaignIds.has(item.campaignId));
          if(!order)return {error:'Order not found.',status:404};
          if(order.status==='demo_cancelled')return {error:'This order has already been cancelled.',status:409};
          const before={items:order.items.map(item=>({...item})),subtotal:order.subtotal,total:order.total,status:order.status};
          if(cancel){order.status='demo_cancelled';order.total=0;order.subtotal=0;}
          else{
            if(input.items.length>30||!input.items.length||input.items.some(line=>!line||typeof line.id!=='string'||!Number.isInteger(line.quantity)||line.quantity<0||line.quantity>20)||!input.items.some(line=>line.quantity>0))return {error:'Keep at least one item, with quantities from 0 to 20.',status:400};
            const campaign=state.campaigns.find(item=>item.id===order.campaignId);
            const featured=(campaign.published?.content?.items||campaign.draft?.items||[]).map((item,index)=>[`featured-${index}`,item.name,Number((item.price?.match(/[\d,]+/)||['0'])[0].replaceAll(',',''))||0,item.desc,'Featured']);
            const allowed=new Map([...menuForCampaign(campaign),...featured].map(([id,name,price,description,category])=>[id,{id,name,price,description,category}]));
            if(input.items.some(line=>!allowed.has(line.id)))return {error:'Choose items from this restaurant menu.',status:400};
            order.items=input.items.flatMap((line,index)=>{if(!line.quantity)return [];const old=before.items[index];return [{...allowed.get(line.id),quantity:line.quantity,options:old?.id===line.id?old.options||[]:[],note:old?.id===line.id?old.note||'':''}];});
            order.subtotal=order.items.reduce((sum,item)=>sum+item.price*item.quantity,0);
            if(order.discount)order.discount={...order.discount,amount:Math.min(order.discount.amount||0,order.subtotal)};
            order.total=Math.max(0,order.subtotal-(order.discount?.amount||0));
            order.status='demo_corrected';
          }
          order.updatedAt=new Date().toISOString();
          order.edits=[...(order.edits||[]),{at:order.updatedAt,by:actor.id,before,after:{items:order.items.map(item=>({...item})),subtotal:order.subtotal,total:order.total,status:order.status}}];
          const {sessionId,requestId,...safe}=order;return {order:safe};
        });
        return result.error?json(res,result.status,result):json(res,200,result);
      }
      return json(res,405,{error:'Method not allowed.'});
    }
    if(req.method==='POST'&&url.pathname==='/api/auth/demo') {
      const {token}=await createSession('demo-workspace','demo-owner','owner',true);setAuthCookie(res,token);
      const state=await readStore();return json(res,200,{authenticated:true,user:{id:'demo-owner',name:'Demo owner',email:'demo@hopprs.local',role:'owner'},workspace:state.workspaces.find(item=>item.id==='demo-workspace')});
    }
    if(req.method==='POST'&&url.pathname==='/api/auth/register') {
      if(rateLimited(req))return json(res,429,{error:'Too many account attempts. Try again in 15 minutes.'});
      const input=await readBody(req);const name=typeof input.name==='string'?input.name.trim():'';const workspaceName=typeof input.workspace==='string'?input.workspace.trim():'';const email=typeof input.email==='string'?input.email.trim().toLowerCase():'';const password=typeof input.password==='string'?input.password:'';
      if(name.length<2||name.length>80||workspaceName.length<2||workspaceName.length>100||!/^\S+@\S+\.\S+$/.test(email)||email.length>180||password.length<12||password.length>128)return json(res,400,{error:'Enter your name, workspace, valid email and a password of at least 12 characters.'});
      const salt=randomBytes(16).toString('hex');const passwordHash=(await derivePassword(password,salt)).toString('hex');const workspace={id:randomUUID(),name:workspaceName,slug:`${workspaceName.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'')}-${randomUUID().slice(0,6)}`,createdAt:new Date().toISOString()};const user={id:randomUUID(),workspaceId:workspace.id,name,email,passwordSalt:salt,passwordHash,role:'owner',createdAt:new Date().toISOString()};
      const created=await updateStore(state=>{if(state.users.some(item=>item.email===email))return false;state.workspaces.push(workspace);state.users.push(user);for(const seed of seeds){const copy=structuredClone(seed);const id=randomUUID();const venue=workspaceName;const venueSlug=venue.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');copy.id=id;copy.workspaceId=workspace.id;copy.isSample=false;copy.name=`${venue} · ${seed.name}`;copy.slug=`${venueSlug}-${randomUUID().slice(0,6)}`;copy.draft.venue=venue;copy.venue=venue;copy.published=null;copy.versions=[];copy.events=[];copy.guestSessions={};copy.operationsHistory=[];state.campaigns.push(copy);}return true;});
      if(!created)return json(res,409,{error:'An account with that email already exists.'});const {token}=await createSession(workspace.id,user.id,'owner');setAuthCookie(res,token);return json(res,201,{authenticated:true,user:{id:user.id,name,email,role:'owner'},workspace});
    }
    if(req.method==='POST'&&url.pathname==='/api/auth/login') {
      if(rateLimited(req))return json(res,429,{error:'Too many account attempts. Try again in 15 minutes.'});const input=await readBody(req);const email=typeof input.email==='string'?input.email.trim().toLowerCase():'';const password=typeof input.password==='string'?input.password:'';const state=await readStore();const user=state.users.find(item=>item.email===email);if(!user||password.length>128)return json(res,401,{error:'Email or password is incorrect.'});const candidate=await derivePassword(password,user.passwordSalt);const actual=Buffer.from(user.passwordHash,'hex');if(candidate.length!==actual.length||!timingSafeEqual(candidate,actual))return json(res,401,{error:'Email or password is incorrect.'});const {token}=await createSession(user.workspaceId,user.id,user.role);setAuthCookie(res,token);return json(res,200,{authenticated:true,user:{id:user.id,name:user.name,email:user.email,role:user.role},workspace:state.workspaces.find(item=>item.id===user.workspaceId)});
    }
    if(req.method==='POST'&&url.pathname==='/api/auth/logout') {const token=cookieValue(req,'hopprs_auth');if(token){const tokenHash=hashToken(token);await updateStore(state=>{state.sessions=state.sessions.filter(item=>item.tokenHash!==tokenHash);});}clearAuthCookie(res);return json(res,200,{ok:true});}
    if(req.method==='GET'&&url.pathname==='/api/public-campaigns') {const state=await readStore();return json(res,200,state.campaigns.filter(item=>item.published&&(item.workspaceId!=='demo-workspace'||item.isSample)).map(item=>({id:item.id,slug:item.slug,name:item.name,venue:item.published.content.venue,kind:item.published.content.kind,title:item.published.content.title,subtitle:item.published.content.subtitle,asset:item.published.content.asset,accent:item.accent,soft:item.soft,phase:item.operations.phase,paused:item.operations.paused,sample:!!item.isSample})));}
    if (req.method === 'GET' && url.pathname === '/api/campaigns') {
      const actor=await currentUser(req);if(!actor)return json(res,401,{error:'Sign in to manage this workspace.'});
      const preState=await readStore();
      await Promise.all(preState.campaigns.map(item=>expireOperations(item.id)));
      const state = await readStore();
      return json(res, 200, state.campaigns.filter(item=>item.workspaceId===actor.workspace.id).map(adminCampaign));
    }
    if(req.method==='POST'&&url.pathname==='/api/campaigns') {
      const actor=await currentUser(req);if(!actor)return json(res,401,{error:'Sign in to manage this workspace.'});
      const input=await readBody(req);
      const name=typeof input.name==='string'?input.name.trim():'';
      if(!name||name.length>80||typeof input.templateId!=='string')return json(res,400,{error:'Enter a campaign name and choose a starting goal.'});
      const result=await updateStore(state=>{
        const hasWorkspaceCampaigns=state.campaigns.some(item=>item.workspaceId===actor.workspace.id);
        const template=state.campaigns.find(item=>item.id===input.templateId&&item.workspaceId===actor.workspace.id)||(!hasWorkspaceCampaigns?seeds.find(item=>item.id===input.templateId):null);
        if(!template)return null;
        const copy=structuredClone(template);const id=randomUUID();
        const venue=actor.workspace.name;const venueSlug=venue.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
        copy.id=id;copy.workspaceId=actor.workspace.id;copy.isSample=false;copy.name=name;copy.slug=`${venueSlug}-${randomUUID().slice(0,6)}`;copy.venue=venue;copy.draft.venue=venue;copy.published=null;copy.versions=[];copy.events=[];copy.guestSessions={};copy.operationsHistory=[];
        copy.operations={phase:'preview',paused:false,sold:false,rush:false,quota:false,signals:false,verified:false,reason:'New campaign',expiresAt:null,updatedAt:new Date().toISOString()};
        copy.createdAt=new Date().toISOString();state.campaigns.push(copy);return copy;
      });
      return result?json(res,201,adminCampaign(result)):json(res,404,{error:'Starting campaign not found'});
    }
    if ((req.method === 'GET' || req.method === 'POST') && parts[1] === 'public' && parts[2]) {
      const state = await readStore();
      let campaign = state.campaigns.find(item => item.slug === parts[2]);
      if(campaign) { await expireOperations(campaign.id); campaign=(await readStore()).campaigns.find(item=>item.slug===parts[2]); }
      const data = publicCampaign(campaign);
      if(!data) return json(res,404,{error:'Published campaign not found'});
      if(req.method==='GET' && parts[3]==='session') {
        const sessionId=guestSession(req,res);
        const session=await updateStore(store=>{
          const record=store.campaigns.find(item=>item.slug===parts[2]);
          if(!record?.published) return null;
          record.guestSessions ||= {};
          record.guestSessions[sessionId] ||= {createdAt:new Date().toISOString(),settled:false,activity:null,activitySkipped:false,grant:null,returnInterested:false};
          return record.guestSessions[sessionId];
        });
        return session?json(res,200,session):json(res,404,{error:'Published campaign not found'});
      }
      if (parts[3]==='reservation-join' && req.method==='POST') {
        const input=await readBody(req);
        const reservationId=typeof input.reservationId==='string'?input.reservationId.trim().toUpperCase():'';
        const name=typeof input.name==='string'?input.name.trim():'';
        const phone=normalizePhone(input.phone);
        if(!reservationId || !name || name.length>60) return json(res,400,{error:'Enter your reservation ID and name.'});
        if(phone===null)return json(res,400,{error:'Enter a valid phone number or leave it blank.'});
        const sessionId=guestSession(req,res);
        const result=await updateStore(store=>{
          const record=store.campaigns.find(c=>c.id===campaign.id);
          record.guestSessions ||= {};
          const owner=Object.values(record.guestSessions).find(guest=>guest.reservation?.id?.toUpperCase()===reservationId);
          if(!owner)return {error:'Reservation not found. Check the ID and restaurant.',status:404};
          store.tableVisits ||= [];
          let visit=store.tableVisits.find(row=>row.id===owner.tableVisitId);
          if(visit?.closedAt)return {error:'This reservation visit has closed.',status:409};
          if(!visit){
            visit={id:randomUUID(),campaignId:campaign.id,slug:campaign.slug,table:'RES-'+randomUUID().slice(0,8).toUpperCase(),pending:true,openedAt:new Date().toISOString(),closedAt:null};
            store.tableVisits.push(visit);owner.tableVisitId=visit.id;
          }
          const guest=record.guestSessions[sessionId] ||= {createdAt:new Date().toISOString()};
          guest.tableVisitId=visit.id;guest.name=name;if(phone)guest.phone=phone;
          return {visit:{id:visit.id,table:visit.table,pending:!!visit.pending,name}};
        });
        return result.error?json(res,result.status,result):json(res,200,result);
      }
      if (parts[3]==='invite' && req.method==='GET') {
        const visit=(state.tableVisits||[]).find(v=>v.id===parts[4] && v.slug===campaign.slug && !v.closedAt);
        return visit ? json(res,200,{table:visit.pending?null:visit.table}) : json(res,404,{error:'This table invitation has expired.'});
      }
      if (parts[3]==='invite' && req.method==='POST') {
        const input=await readBody(req), name=typeof input.name==='string'?input.name.trim():'';
        const phone=normalizePhone(input.phone);
        if(!name||name.length>60)return json(res,400,{error:'Enter your name.'});
        if(phone===null)return json(res,400,{error:'Enter a valid phone number or leave it blank.'});
        const sessionId=guestSession(req,res);
        const result=await updateStore(store=>{
          store.tableVisits ||= [];
          const record=store.campaigns.find(c=>c.id===campaign.id);
          record.guestSessions ||= {};
          const guest=record.guestSessions[sessionId] ||= {createdAt:new Date().toISOString()};
          let visit;
          if(parts[4]) visit=store.tableVisits.find(v=>v.id===parts[4] && v.slug===campaign.slug && !v.closedAt);
          else {
            visit=store.tableVisits.find(v=>v.id===guest.tableVisitId && !v.closedAt);
            if(!visit && guest.reservation){visit={id:randomUUID(),campaignId:campaign.id,slug:campaign.slug,table:'RES-'+randomUUID().slice(0,8).toUpperCase(),pending:true,openedAt:new Date().toISOString(),closedAt:null};store.tableVisits.push(visit);}
          }
          if(!visit)return null;
          guest.tableVisitId=visit.id;guest.name=name;if(phone)guest.phone=phone;
          return {id:visit.id,table:visit.table,name,pending:!!visit.pending};
        });
        return result?json(res,200,{visit:result}):json(res,404,{error:parts[4]?'This table invitation has expired.':'Book a reservation before inviting friends.'});
      }
      if (parts[3]==='table' && req.method==='POST') {
        const input=await readBody(req);
        const table=typeof input.table==='string'?input.table.trim().toUpperCase():'';
        const name=typeof input.name==='string'?input.name.trim():'';
        if(!/^[A-Z0-9 -]{1,24}$/.test(table)||name.length<1||name.length>60) return json(res,400,{error:'Enter your name and a valid table number.'});
        const sessionId=guestSession(req,res);
        const visit=await updateStore(store=>{
          store.tableVisits ||= [];
          const record=store.campaigns.find(c=>c.id===campaign.id);
          const existingGuest=record.guestSessions?.[sessionId];
          const prior=store.tableVisits.find(v=>v.id===existingGuest?.tableVisitId && v.slug===campaign.slug && v.pending && !v.closedAt);
          const reservationVisit=prior&&Object.values(record.guestSessions||{}).some(member=>member.tableVisitId===prior.id&&member.reservation);
          if(!existingGuest?.reservation&&!reservationVisit)return {error:'Book or join a reservation before choosing a table.',status:403};
          const merchantAssigned=store.tableVisits.find(v=>v.id===existingGuest?.tableVisitId&&v.slug===campaign.slug&&v.assignedByMerchant&&!v.closedAt);
          if(merchantAssigned&&merchantAssigned.table!==table)return {error:'The restaurant assigned your table. Ask staff if it needs to be changed.',status:409};
          let current=store.tableVisits.find(v=>v.slug===campaign.slug && v.table===table && !v.closedAt);
          if(merchantAssigned)current=merchantAssigned;
          if(prior && current && prior.id!==current.id) return {error:'This table is already in use. Ask the restaurant for another table.'};
          if(prior){prior.table=table;prior.pending=false;current=prior;}
          if(!current){current={id:randomUUID(),campaignId:campaign.id,slug:campaign.slug,table,openedAt:new Date().toISOString(),closedAt:null};store.tableVisits.push(current);}
          record.guestSessions ||= {};
          const guest=record.guestSessions[sessionId] ||= {createdAt:new Date().toISOString()};
          guest.tableVisitId=current.id;guest.name=name;
          return {id:current.id,table,name};
        });
        return visit.error?json(res,409,visit):json(res,200,{visit});
      }
      if(req.method==='POST' && parts[3]==='reservation') {
        const input=await readBody(req);
        const name=typeof input.name==='string'?input.name.trim():'';
        const phone=normalizePhone(input.phone);
        if(!name||name.length>60)return json(res,400,{error:'Enter your name for the reservation.'});
        if(!phone)return json(res,400,{error:'Enter a valid phone number for the reservation.'});
        if(typeof input.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time)) return json(res,400,{error:'Choose a valid reservation time.'});
        const date = input.date;
        const parsed = typeof date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date+'T00:00:00Z') : null;
        if (!parsed || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0,10)!==date || date < indiaDay()) return json(res,400,{error:'Choose a valid date from today onwards.'});
        const sessionId=guestSession(req,res);
        const reservation=await updateStore(store=>{
          const record=store.campaigns.find(item=>item.slug===parts[2]);
          record.guestSessions ||= {};
          const guest=record.guestSessions[sessionId] ||= {createdAt:new Date().toISOString()};
          if(guest.reservation) return guest.reservation;
          guest.name=name;
          guest.phone=phone;
          guest.reservation={id:'RSV-'+randomUUID().toUpperCase(),name,phone,date,time:input.time,createdAt:new Date().toISOString()};
          return guest.reservation;
        });
        return json(res,201,{reservation});
      }
      if(req.method==='POST' && parts[3]==='events'){
        const {type,eventId}=await readBody(req);
        const visitorEvents=['campaign_open','menu_open','booking_click','package_open','item_open','activity_open','recap_open','phase_view'];
        if(!visitorEvents.includes(type)||!idValid(eventId)) return json(res,400,{error:'Unknown guest interaction.'});
        const sessionId=guestSession(req,res);
        await updateStore(store=>{
          const record=store.campaigns.find(item=>item.id===campaign.id);
          if(type==='campaign_open' && record.events.some(e=>e.type===type && e.sessionId===sessionId))return;
          appendEvent(record,type,sessionId,eventId);
        });
        return json(res,200,{accepted:true});
      }
      if(req.method==='POST'&&parts[3]==='orders') {
        const input=await readBody(req);const table=typeof input.table==='string'?input.table.trim().slice(0,24):'';const lines=Array.isArray(input.items)?input.items:[];
        if(!/^[A-Za-z0-9 -]{1,24}$/.test(table)||!lines.length||lines.length>30)return json(res,400,{error:'Choose a table and add menu items before placing the demo order.'});
        const sample=campaign?menuForCampaign(campaign):[];const featured=(campaign?.published?.content?.items||[]).map((item,index)=>[`featured-${index}`,item.name,Number((item.price.match(/[\d,]+/)||['0'])[0].replaceAll(',',''))||0,item.desc,'Featured']);const allowed=new Map([...sample,...featured].map(([id,name,price,description,category])=>[id,{id,name,price,description,category}]));
        const normalized=[];for(const line of lines){const item=allowed.get(line.id);if(!item||!Number.isInteger(line.quantity)||line.quantity<1||line.quantity>20)return json(res,400,{error:'One or more menu items are invalid.'});const options=Array.isArray(line.options)?line.options.filter(value=>typeof value==='string').slice(0,8):[];const note=typeof line.note==='string'?line.note.trim().slice(0,160):'';normalized.push({...item,quantity:line.quantity,options,note});}
        const sessionId=guestSession(req,res);const order=await updateStore(state=>{
          const guest=state.campaigns.find(c=>c.id===campaign.id)?.guestSessions?.[sessionId];
          const visit=(state.tableVisits||[]).find(v=>v.id===guest?.tableVisitId && !v.closedAt && v.table===table.toUpperCase() && !v.pending);
          if(!visit) return {error:'Join the table with your name before ordering.',status:409};
          if (idValid(input.requestId)) {
            const previous=state.orders.find(order=>order.sessionId===sessionId && order.slug===campaign.slug && order.requestId===input.requestId);
            if(previous) return previous;
          }
          const id=`HP-${randomBytes(3).toString('hex').toUpperCase()}`;const subtotal=normalized.reduce((sum,item)=>sum+item.price*item.quantity,0);
          const discount=redeemReward(state,campaign,visit.id,table.toUpperCase(),normalized);
          const total=Math.max(0,subtotal-(discount?.amount||0));const record={id,requestId:idValid(input.requestId)?input.requestId:null,campaignId:campaign.id,slug:parts[2],venue:campaign.published.content.venue,table,items:normalized,subtotal,discount,total,currency:'INR',status:'demo_received',source:'local-demo',sessionId,visitId:visit.id,guestName:guest.name,createdAt:new Date().toISOString()};state.orders||=[];state.orders.push(record);return record;});
        if(order.error) return json(res,order.status,order);
        return json(res,201,{order,notice:'Demo order recorded locally. It was not sent to restaurant staff or charged.'});
      }
      if(req.method==='GET'&&parts[3]==='orders') {
        const sessionId=guestSession(req,res), state=await readStore();
        const guest=state.campaigns.find(c=>c.id===campaign.id)?.guestSessions?.[sessionId];
        const visit=(state.tableVisits||[]).find(v=>v.id===guest?.tableVisitId && !v.closedAt);
        const orders=(state.orders||[]).filter(order=>order.slug===parts[2] && (visit ? order.visitId===visit.id : !guest?.tableVisitId && order.sessionId===sessionId && !order.visitId)).sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
        const hasReservation=!!guest?.reservation || !!(visit && Object.values(state.campaigns.find(c=>c.id===campaign.id)?.guestSessions||{}).some(person=>person.tableVisitId===visit.id && person.reservation));
        const members=visit?Object.entries(state.campaigns.find(c=>c.id===campaign.id)?.guestSessions||{}).filter(([,member])=>member.tableVisitId===visit.id && member.name).map(([id,member])=>({name:member.name,isYou:id===sessionId})):[];
        return json(res,200,{orders,hasReservation,billedTotal:orders.reduce((sum,order)=>sum+order.total,0),visit:visit?{id:visit.id,table:visit.table,pending:!!visit.pending,assignedByMerchant:!!visit.assignedByMerchant,name:guest.name,members}:null,currency:'INR'});
      }
      if (parts[3] === 'games') {
        const sessionId = guestSession(req,res);
        const gameState=await readStore();
        const member=gameState.campaigns.find(c=>c.id===campaign.id)?.guestSessions?.[sessionId];
        const visit=(gameState.tableVisits||[]).find(v=>v.id===member?.tableVisitId && !v.closedAt);
        const hasReservation=!!visit && Object.values(gameState.campaigns.find(c=>c.id===campaign.id)?.guestSessions||{}).some(person=>person.tableVisitId===visit.id && person.reservation);
        const canParticipate=hasReservation && !visit.pending && !!member?.name;
        if (req.method === 'GET') {
          const settings=workspaceGameSettings(gameState,campaign);
          const settingByKind={relay:'beerRun',spin:'spinWheel','song-vote':'songVote','shout-out':'shoutOut'};
          const games=todayGames(gameState,campaign,canParticipate?visit.id:'').filter(game=>settings[settingByKind[game.kind]]).map(game=>{
            if(game.kind==='song-vote')game.myVote=(gameState.games.songVotes||[]).find(vote=>vote.slug===campaign.slug&&vote.gameId===game.id&&vote.sessionId===sessionId)?.songId||null;
            if(game.kind==='shout-out')game.tokenBalance=Math.max(0,shoutOutStartingTokens-(gameState.games.shoutouts||[]).filter(row=>row.slug===campaign.slug&&row.sessionId===sessionId).reduce((sum,row)=>sum+row.tokens,0));
            return game.kind==='spin' && !canParticipate ? {...game,registered:false,registeredTable:undefined,beerUnits:undefined,award:null} : game;
          });
          for(const preview of workspaceGameCatalog.filter(game=>game.kind==='preview'&&settings[game.key])) games.push({id:preview.id,title:preview.title,kind:'preview',status:'coming-soon'});
          if (parts[4]==='relay') return json(res,200,{leaderboard:games.find(g=>g.id===url.searchParams.get('gameId'))?.leaderboard||[]});
          return json(res,200,{games,serverTime:Date.now()});
        }
        const input=await readBody(req);
        if(!canParticipate) return json(res,403,{error:'Book or join a reservation, then join its table to participate.'});
        const result=await updateStore(store=>{const currentGuest=store.campaigns.find(c=>c.id===campaign.id)?.guestSessions?.[sessionId];const active=(store.tableVisits||[]).find(v=>v.id===currentGuest?.tableVisitId && v.id===visit.id && !v.closedAt);if(!active) throw Object.assign(new Error('This table visit has closed.'),{status:409});const reserved=Object.values(store.campaigns.find(c=>c.id===campaign.id)?.guestSessions||{}).some(person=>person.tableVisitId===active.id && person.reservation);if(!reserved || active.pending || !currentGuest?.name)throw Object.assign(new Error('Book or join a reservation, then join its table to participate.'),{status:403});const settings=workspaceGameSettings(store,campaign);const requested=todayGames(store,campaign,active.id).find(game=>game.id===input.gameId);if(!requested||(requested.kind==='relay'&&!settings.beerRun)||(requested.kind==='spin'&&!settings.spinWheel)||(requested.kind==='song-vote'&&!settings.songVote)||(requested.kind==='shout-out'&&!settings.shoutOut))throw Object.assign(new Error('This game is currently unavailable to play at this restaurant.'),{status:409});if(parts[4]==='vote')return submitSongVote(store,campaign,sessionId,input);if(parts[4]==='shout-out')return submitShoutOut(store,campaign,sessionId,input);return gameAction(store,campaign,active.id,parts[4],{...input,table:active.table});});
        return json(res,200,result);
      }
      if(req.method==='POST' && parts[3]==='actions') {
        const input=await readBody(req);
        const sessionId=guestSession(req,res);
        if(!['settle','activity_submit','activity_skip','return_interest','return_claim'].includes(input.action)) return json(res,400,{error:'Invalid guest action.'});
        const actionResult=await updateStore(store=>{
          const record=store.campaigns.find(item=>item.slug===parts[2]);
          if(!record?.published) return {error:'Published campaign not found',status:404};
          const content=record.published.content;
          const current=record.operations;
          record.guestSessions ||= {};
          const guest=record.guestSessions[sessionId] ||= {createdAt:new Date().toISOString(),settled:false,activity:null,activitySkipped:false,grant:null,returnInterested:false};
          const blocked=current.paused||current.rush;
          if(input.action==='settle') {
            if(current.phase!=='wait'||blocked) return {error:'The table moment is available after seating while the service is running normally.',status:409};
            guest.settled=true;
          } else if(input.action==='activity_submit') {
            if(!content.activityEnabled||current.phase!=='wait'||blocked||!guest.settled) return {error:'This optional activity is not available in the current campaign state.',status:409};
            if(guest.activity) return {guest,alreadyAccepted:true};
            if(guest.activitySkipped) return {error:'A skip has already been recorded for this session.',status:409};
            if(!content.choices.includes(input.choice)) return {error:'Choose one of the approved responses.',status:400};
            guest.activity={submittedAt:new Date().toISOString(),response:input.choice};
            appendEvent(record,'activity_submitted',sessionId,input.eventId||randomUUID(),current.phase);
          } else if(input.action==='activity_skip') {
            if(!content.activityEnabled||current.phase!=='wait'||blocked||!guest.settled) return {error:'This optional activity is not available in the current campaign state.',status:409};
            if(guest.activitySkipped) return {guest,alreadySkipped:true};
            if(guest.activity) return {error:'A response has already been recorded for this session.',status:409};
            guest.activitySkipped=true;
            appendEvent(record,'activity_skipped',sessionId,input.eventId||randomUUID(),current.phase);
          } else if(input.action==='return_interest') {
            guest.returnInterested=true;
            appendEvent(record,'return_interest',sessionId,input.eventId||randomUUID(),current.phase);
          } else if(input.action==='return_claim') {
            if(guest.grant) return {grant:guest.grant,alreadyIssued:true};
            if(!content.returns||current.phase!=='wrap'||blocked||current.quota||(content.proof&&!current.verified)) return {error:'The venue return benefit is not eligible in the current state.',status:409};
            const grants=Object.values(record.guestSessions).filter(item=>item.grant).length;
            if(grants>=content.returnLimit) return {error:'The return offer allocation is exhausted.',status:409};
            guest.grant={grantId:`DEMO-${record.published.version}-${randomUUID().slice(0,8).toUpperCase()}`,benefit:content.benefit,terms:content.terms,version:record.published.version,issuedAt:new Date().toISOString(),demo:true};
            appendEvent(record,'return_claimed',sessionId,input.eventId||randomUUID(),current.phase);
          }
          guest.updatedAt=new Date().toISOString();
          return {guest,grant:guest.grant};
        });
        return actionResult?.error?json(res,actionResult.status,actionResult):json(res,200,actionResult);
      }
      const score = new Map();
      const today = indiaDay();
      for (const order of state.orders) {
        if (order.slug !== campaign.slug || indiaDay(order.createdAt) !== today) continue;
        for (const line of order.items) {
          if (!['Beer','Coffee','Drinks'].includes(line.category)) score.set(line.id,(score.get(line.id)||0)+line.quantity);
        }
      }
      data.trendingItemIds = [...score].sort((a,b)=>b[1]-a[1]).map(([id])=>id);
      return data ? json(res, 200, data) : json(res, 404, { error: 'This campaign has not been published.' });
    }
    if (parts[0] !== 'api' || parts[1] !== 'campaigns' || !parts[2]) return json(res, 404, { error: 'Not found' });
    const actor=await currentUser(req);if(!actor)return json(res,401,{error:'Sign in to manage this workspace.'});
    const visibleState=await readStore();if(!visibleState.campaigns.some(item=>item.id===parts[2]&&item.workspaceId===actor.workspace.id))return json(res,404,{error:'Campaign not found'});
    const id = parts[2];
    if(req.method==='POST' && parts[3]==='table-visits' && parts[4] && parts[5]==='close'){
      const closed=await updateStore(store=>{const visit=(store.tableVisits||[]).find(v=>v.id===parts[4] && v.campaignId===id);if(!visit)return null;if(!visit.closedAt){visit.settledAt=new Date().toISOString();visit.settledBy=actor.id;visit.settledTotal=(store.orders||[]).filter(order=>order.visitId===visit.id).reduce((sum,order)=>sum+order.total,0);visit.closedAt=visit.settledAt;}return visit;});
      return closed?json(res,200,{closed:true,visit:closed}):json(res,404,{error:'Table visit not found'});
    }
    if(req.method==='POST' && parts[3]==='games' && parts[4]==='mark-played'){
      const input=await readBody(req);
      const campaign=visibleState.campaigns.find(item=>item.id===id),settings=workspaceGameSettings(visibleState,campaign);
      if(!settings.songVote)return json(res,409,{error:'Song voting is unavailable for this restaurant.'});
      const updated=await updateStore(store=>{const record=store.campaigns.find(item=>item.id===id);const voteGame=todayGames(store,record,'').find(game=>game.id===input.gameId&&game.kind==='song-vote');if(!voteGame||!voteGame.nextSong||voteGame.nextSong.songId!==input.songId)throw Object.assign(new Error('That song is no longer leading the poll.'),{status:409});store.games.playedSongs||=[];store.games.playedSongs.push({slug:record.slug,gameId:input.gameId,songId:input.songId,title:voteGame.nextSong.title,artist:voteGame.nextSong.artist,markedAt:new Date().toISOString(),markedBy:actor.id});return voteGame.nextSong;});
      return json(res,200,{played:updated});
    }
    if(req.method==='GET' && parts[3]==='service'){
      const campaign=visibleState.campaigns.find(item=>item.id===id);
      const orders=visibleState.orders.filter(row=>row.campaignId===id)
        .map(({sessionId,requestId,...receipt})=>receipt).reverse();
      const settings=workspaceGameSettings(visibleState,campaign);
      const allGames=todayGames(visibleState,campaign,'');
      const rounds=allGames.filter(g=>g.kind==='relay'&&settings.beerRun);
      const songPolls=allGames.filter(g=>g.kind==='song-vote'&&settings.songVote);
      const songPoll=songPolls.find(g=>g.status==='live')||songPolls.find(g=>g.status==='upcoming')||songPolls.at(-1)||null;
      const songPollHistoryRows=songPollHistory(visibleState,campaign);
      const campaignGuests=campaign.guestSessions||{};
      const shoutouts=settings.shoutOut?(visibleState.games.shoutouts||[]).filter(row=>row.campaignId===id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(({sessionId,...row})=>({...row,guestName:campaignGuests[sessionId]?.name||'Guest'})):[];
      return json(res,200,{orders,rounds,songPoll,songPolls,songPollHistory:songPollHistoryRows,shoutouts,shoutOutAvailable:settings.shoutOut,visits:(visibleState.tableVisits||[]).filter(v=>v.campaignId===id && !v.closedAt)});
    }
    let result;
    if (req.method === 'GET' && parts.length === 3) {
      const state = await readStore();
      const campaign = state.campaigns.find(item => item.id === id);
      if(!campaign)return json(res,404,{error:'Campaign not found'});
      return json(res,200,adminCampaign(campaign));
    }
    if (req.method === 'PUT' && parts.length === 3) {
      const input = await readBody(req);
      if (!validDraft(input)) return json(res, 400, { error: 'Campaign fields are incomplete or invalid. Check item, schedule, image and route values.' });
      result = await updateStore(state => {
        const campaign = state.campaigns.find(item => item.id === id);
        if (!campaign) return null;
        campaign.draft = structuredClone(input);
        return campaign;
      });
      return result ? json(res, 200, adminCampaign(result)) : json(res, 404, { error: 'Campaign not found' });
    }
    if (req.method === 'POST' && parts[3] === 'publish') {
      result = await updateStore(state => {
        const campaign = state.campaigns.find(item => item.id === id);
        if (!campaign) return null;
        const issue=publishIssue(campaign.draft);
        if(issue) return {publishError:issue};
        const version = (campaign.published?.version || 0) + 1;
        const snapshot = { version, publishedAt: new Date().toISOString(), content: structuredClone(campaign.draft) };
        campaign.versions ||= [];
        campaign.versions.push(snapshot);
        campaign.published = snapshot;
        return campaign;
      });
      return result ? result.publishError?json(res,400,{error:result.publishError}):json(res, 200, adminCampaign(result)) : json(res, 404, { error: 'Campaign not found' });
    }
    if (req.method === 'POST' && parts[3] === 'unpublish') {
      result = await updateStore(state => {
        const campaign = state.campaigns.find(item => item.id === id);
        if (!campaign) return null;
        campaign.published = null;
        return campaign;
      });
      return result ? json(res, 200, adminCampaign(result)) : json(res, 404, { error: 'Campaign not found' });
    }
    if (req.method === 'POST' && parts[3] === 'rollback') {
      const input=await readBody(req);
      result=await updateStore(state=>{
        const campaign=state.campaigns.find(item=>item.id===id);
        const source=campaign?.versions?.find(item=>item.version===Number(input.version));
        if(!campaign||!source) return null;
        campaign.draft=structuredClone(source.content);
        const version=(campaign.published?.version||0)+1;
        const snapshot={version,publishedAt:new Date().toISOString(),content:structuredClone(source.content),rollbackFrom:source.version};
        campaign.versions.push(snapshot);campaign.published=snapshot;
        return campaign;
      });
      return result?json(res,200,adminCampaign(result)):json(res,404,{error:'Campaign version not found'});
    }
    if (req.method === 'GET' && parts[3] === 'versions') {
      const state=await readStore();const campaign=state.campaigns.find(item=>item.id===id);
      return campaign?json(res,200,campaign.versions||[]):json(res,404,{error:'Campaign not found'});
    }
    if (req.method === 'PATCH' && parts[3] === 'operations') {
      const input = await readBody(req);
      if (!phaseIds.includes(input.phase) || !['paused', 'sold', 'rush', 'quota', 'signals', 'verified'].every(key => typeof input[key] === 'boolean')) return json(res, 400, { error: 'Invalid operations state.' });
      const expiresAt=input.expiresAt||new Date(Date.now()+4*60*60*1000).toISOString();
      const expiry=new Date(expiresAt).getTime();
      if(!Number.isFinite(expiry)||expiry<=Date.now()||expiry>Date.now()+24*60*60*1000) return json(res,400,{error:'Set an override expiry between now and 24 hours.'});
      const reason=typeof input.reason==='string'?input.reason.trim().slice(0,120):'Manager update';
      result = await updateStore(state => {
        const campaign = state.campaigns.find(item => item.id === id);
        if (!campaign) return null;
        const before=campaign.operations;
        campaign.operations = { phase:input.phase, paused:input.paused, sold:input.sold, rush:input.rush, quota:input.quota, signals:input.signals, verified:input.verified, reason, expiresAt, updatedAt: new Date().toISOString() };
        campaign.operationsHistory ||= [];
        campaign.operationsHistory.push({at:campaign.operations.updatedAt,reason,expiresAt,changes:Object.fromEntries(Object.keys(campaign.operations).filter(key=>before[key]!==undefined&&before[key]!==campaign.operations[key]).map(key=>[key,{from:before[key],to:campaign.operations[key]}]))});
        campaign.operationsHistory=campaign.operationsHistory.slice(-250);
        if(!before.verified&&campaign.operations.verified) appendEvent(campaign,'proof_simulated','operator-demo',randomUUID(),input.phase);
        return campaign.operations;
      });
      return result ? json(res, 200, result) : json(res, 404, { error: 'Campaign not found' });
    }
    if (req.method === 'GET' && parts[3] === 'operations-history') {
      const state=await readStore();const campaign=state.campaigns.find(item=>item.id===id);
      return campaign?json(res,200,(campaign.operationsHistory||[]).slice(-100).reverse()):json(res,404,{error:'Campaign not found'});
    }
    if (req.method === 'POST' && parts[3] === 'events') {
      const input = await readBody(req);
      if (!eventTypes.includes(input.type)||!idValid(input.eventId)) return json(res, 400, { error: 'Unsupported event or invalid event identifier.' });
      const sessionId=guestSession(req,res);
      result = await updateStore(state => {
        const campaign = state.campaigns.find(item => item.id === id);
        if (!campaign?.published) return null;
        if(input.type==='campaign_open'&&campaign.events.some(event=>event.type==='campaign_open'&&event.sessionId===sessionId)) return {accepted:false,deduplicated:true};
        return { accepted:appendEvent(campaign,input.type,sessionId,input.eventId,input.phase||campaign.operations.phase) };
      });
      return result ? json(res, 201, result) : json(res, 404, { error: 'Published campaign not found' });
    }
    if (req.method === 'GET' && parts[3] === 'events') {
      const state=await readStore();const campaign=state.campaigns.find(item=>item.id===id);
      return campaign?json(res,200,campaign.events.slice(-250).reverse().map(({sessionId,...event})=>event)):json(res,404,{error:'Campaign not found'});
    }
    if (req.method === 'GET' && parts[3] === 'export.csv') {
      const state=await readStore();const campaign=state.campaigns.find(item=>item.id===id);
      if(!campaign)return json(res,404,{error:'Campaign not found'});
      const escape=value=>{let cell=String(value??'');if(/^[=+@-]/.test(cell))cell=`'${cell}`;return `"${cell.replaceAll('"','""')}"`;};
      const rows=[['timestamp_utc','event','phase','campaign_version','classification'],...campaign.events.map(event=>[event.at,event.type,event.phase,event.version,event.type==='proof_simulated'?'synthetic demo':'guest intent'])];
      res.writeHead(200,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="hopprs-${campaign.id}-events.csv"`,'Cache-Control':'no-store'});
      return res.end(rows.map(row=>row.map(escape).join(',')).join('\r\n'));
    }
    if (req.method === 'GET' && parts[3] === 'metrics') {
      const state = await readStore();
      const campaign = state.campaigns.find(item => item.id === id);
      if (!campaign) return json(res, 404, { error: 'Campaign not found' });
      const counts = Object.fromEntries(eventTypes.map(type => [type, campaign.events.filter(event => event.type === type).length]));
      return json(res, 200, { publishedVersion: campaign.published?.version || 0, publishedAt: campaign.published?.publishedAt || null, counts, classification: 'Interaction intent and synthetic proof are separate; neither is a confirmed sale.' });
    }
    return json(res, 404, { error: 'Not found' });
  } catch (error) {
    console.error(error);
    return json(res, error.status || 500, { error: error.status ? error.message : 'Local API error' });
  }
});

server.listen(port, isHosted ? '0.0.0.0' : '127.0.0.1', () => console.log(`HOPPRS ${isHosted ? 'hosted demo' : 'local API'} ready on port ${port} (${seeds.length} campaign templates)`));
