import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';
import { campaigns as seeds } from '../src/data/campaigns.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '../data');
const databasePath = path.join(dataDir, 'hopprs-local.json');
const backupPath = path.join(dataDir, 'hopprs-local.backup.json');
const demoWorkspaces = [
  {id:'demo-workspace',name:'HOPPRS Sample Restaurant',slug:'sample'},
  {id:'demo-workspace-two',name:'HOPPRS Demo Restaurant',slug:'sample-two'},
];
let writeQueue = Promise.resolve();
let initPromise;
let migrationPromise;
let recoveryPromise;

async function renameWithRetry(source, destination) {
  for (let attempt = 0; ; attempt++) {
    try { await rename(source, destination); return; }
    catch (error) {
      if (process.platform !== 'win32' || !['EPERM', 'EBUSY', 'EACCES'].includes(error.code) || attempt >= 6) throw error;
      await delay(15 * 2 ** attempt);
    }
  }
}

async function atomicWrite(value) {
  const temporaryPath = `${databasePath}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(value, null, 2));
  try {
    const previous=await readFile(databasePath,'utf8');
    JSON.parse(previous);
    await writeFile(`${backupPath}.tmp`,previous);
    await renameWithRetry(`${backupPath}.tmp`,backupPath);
  } catch(error) { if(error.code!=='ENOENT' && !(error instanceof SyntaxError)) throw error; }
  await renameWithRetry(temporaryPath,databasePath);
}

function initialState() {
  const now=new Date().toISOString();
  const sampleCampaigns=demoWorkspaces.flatMap((workspace,workspaceIndex)=>seeds.map(seed=>{
    const campaign=structuredClone(seed);
    const id=workspaceIndex===0?seed.id:`demo-${seed.id}`;
    const venueSlug=workspace.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'');
    campaign.id=id;
    campaign.workspaceId=workspace.id;
    campaign.isSample=true;
    campaign.name=`${seed.venue} · ${seed.name}`;
    campaign.slug=workspaceIndex===0?seed.slug:`${venueSlug}-${seed.id}`;
    campaign.venue=seed.venue;
    campaign.draft.venue=seed.venue;
    const published={version:1,publishedAt:now,content:structuredClone(campaign.draft)};
    campaign.published=published;
    campaign.versions=[published];
    campaign.events=[];
    campaign.guestSessions={};
    campaign.operationsHistory=[];
    return campaign;
  }));
  return {
    schemaVersion: 18,
    workspaces:demoWorkspaces.map(workspace=>({...workspace,createdAt:now})),
    users:[],sessions:[],orders:[],games:{spins:[],relay:[],registrations:[],songVotes:[],songPolls:[],shoutouts:[],playedSongs:[]},
    campaigns:sampleCampaigns,
  };
}

async function ensureStore() {
  if (!initPromise) initPromise = (async () => {
    await mkdir(dataDir, { recursive: true });
    try { await readFile(databasePath, 'utf8'); }
    catch { await atomicWrite(initialState()); }
  })();
  return initPromise;
}

export async function readStore() {
  await ensureStore();
  let state;
  try { state=JSON.parse(await readFile(databasePath, 'utf8')); }
  catch(error) {
    if(!recoveryPromise)recoveryPromise=(async()=>{
      try {
        const recovered=JSON.parse(await readFile(backupPath,'utf8'));
        await atomicWrite(recovered);
        console.warn('Recovered the local HOPPRS store from its previous valid backup.');
        return recovered;
      } catch { throw new Error('Local data is unreadable and no valid backup is available. Preserve data/hopprs-local.json before repairing it.'); }
    })();
    const ongoing=recoveryPromise;
    try { state=await ongoing; }
    finally { if(recoveryPromise===ongoing)recoveryPromise=undefined; }
  }
  if (state.schemaVersion !== 18) {
    if (!migrationPromise) migrationPromise = (async () => {
      const fresh = initialState();
      if (!state.schemaVersion) {
        fresh.archivedCampaigns = state.campaigns || [];
      } else {
        const oldById = new Map((state.campaigns || []).map(item => [item.id, item]));
        fresh.campaigns = fresh.campaigns.map(seed => {
          const old = oldById.get(seed.id);
          if (!old) return seed;
          oldById.delete(seed.id);
          const normalizeVersion=version=>({...version,content:{...seed.draft,...(version.content||{})}});
          const versions=(old.versions|| (old.published?[old.published]:[])).map(normalizeVersion);
          const merged={ ...seed, ...old, workspaceId:old.workspaceId||'demo-workspace', draft: { ...seed.draft, ...(old.draft || {}) }, published:old.published?normalizeVersion(old.published):null, operations: { ...seed.operations, ...(old.operations || {}) }, events: old.events || [], versions, guestSessions: old.guestSessions || {}, operationsHistory: old.operationsHistory || [] };
          const demoWorkspace=demoWorkspaces.find(workspace=>workspace.id===merged.workspaceId);
          if(merged.isSample&&demoWorkspace){
            merged.accent=seed.accent;merged.bg=seed.bg;merged.soft=seed.soft;
            if(merged.venue===demoWorkspace.name)merged.venue=seed.venue;
            if(merged.draft.venue===demoWorkspace.name)merged.draft.venue=seed.venue;
            if(merged.published?.content.venue===demoWorkspace.name)merged.published.content.venue=seed.venue;
            merged.versions=merged.versions.map(version=>({...version,content:{...version.content,venue:version.content.venue===demoWorkspace.name?seed.venue:version.content.venue}}));
            if(merged.name.startsWith(demoWorkspace.name+' · '))merged.name=merged.name.replace(demoWorkspace.name,seed.venue);
          }
          if(merged.workspaceId==='demo-workspace'&&!merged.published){const published={version:1,publishedAt:new Date().toISOString(),content:structuredClone(merged.draft)};merged.published=published;merged.versions=[published];}
          if(merged.workspaceId==='demo-workspace'){
            merged.isSample=true;
            const tonightPlacement={feature:true,programme:true,experiences:true,featureCount:1};
            merged.draft.tonightPlacement=tonightPlacement;
            if(merged.published)merged.published.content.tonightPlacement=tonightPlacement;
            merged.versions=merged.versions.map(version=>({...version,content:{...version.content,tonightPlacement}}));
          }
          return merged;
        });
        fresh.archivedCampaigns = state.archivedCampaigns || [];
        fresh.campaigns.push(...[...oldById.values()].filter(item=>!fresh.campaigns.some(seed=>seed.id===item.id)));
        const oldWorkspaces=state.workspaces||[];
        fresh.workspaces=[...fresh.workspaces.map(workspace=>oldWorkspaces.find(old=>old.id===workspace.id)||workspace),...oldWorkspaces.filter(old=>!fresh.workspaces.some(workspace=>workspace.id===old.id))];
      fresh.users=state.users||[];
        fresh.orders=state.orders||[];
        fresh.tableVisits=state.tableVisits||[];
        fresh.games={spins:[],relay:[],registrations:[],songVotes:[],songPolls:[],shoutouts:[],playedSongs:[],...(state.games||{})};fresh.games.registrations||=[];fresh.games.spins||=[];fresh.games.relay||=[];fresh.games.songVotes||=[];fresh.games.songPolls||=[];fresh.games.shoutouts||=[];fresh.games.playedSongs||=[];
      }
      await atomicWrite(fresh);
    })();
    await migrationPromise;
    return JSON.parse(await readFile(databasePath, 'utf8'));
  }
  return state;
}

export async function updateStore(mutator) {
  const action = writeQueue.then(async () => {
    const state = await readStore();
    const result = await mutator(state);
    await atomicWrite(state);
    return result;
  });
  writeQueue = action.catch(() => {});
  return action;
}

export function publicCampaign(campaign) {
  if (!campaign?.published) return null;
  return {
    id: campaign.id,
    menuKey: campaign.menuKey || campaign.id,
    slug: campaign.slug,
    name: campaign.name,
    venue: campaign.venue,
    kind: campaign.kind,
    glyph: campaign.glyph,
    accent: campaign.accent,
    bg: campaign.bg,
    soft: campaign.soft,
    goal: campaign.goal,
    promise: campaign.promise,
    key: campaign.key,
    primaryItem: campaign.primaryItem,
    other: campaign.other,
    schedule: campaign.schedule,
    activity: campaign.activity,
    returnTitle: campaign.returnTitle,
    early: campaign.early,
    main: campaign.main,
    version: campaign.published.version,
    ...campaign.published.content,
    operations: campaign.operations,
  };
}
