export const wheelThreshold = 10;
export const wheelPercentages = [10, 15, 20, 25];
export const shoutOutCost = 10;
export const shoutOutStartingTokens = 50;
export const songVoteOptions = [
  { id:'mr-brightside', title:'Mr. Brightside', artist:'The Killers' },
  { id:'levitating', title:'Levitating', artist:'Dua Lipa' },
  { id:'uptown-funk', title:'Uptown Funk', artist:'Mark Ronson ft. Bruno Mars' },
  { id:'blinding-lights', title:'Blinding Lights', artist:'The Weeknd' },
  { id:'cant-stop-feeling', title:"Can't Stop the Feeling!", artist:'Justin Timberlake' },
  { id:'perfect', title:'Perfect', artist:'Ed Sheeran' },
  { id:'stay-with-me', title:'Stay With Me', artist:'Sam Smith' },
  { id:'shape-of-you', title:'Shape of You', artist:'Ed Sheeran' },
  { id:'sky-full-of-stars', title:'A Sky Full of Stars', artist:'Coldplay' },
  { id:'viva-la-vida', title:'Viva la Vida', artist:'Coldplay' },
];
export const defaultSongVoteConfig = {
  songs:songVoteOptions.map(({id,title,artist})=>({id,title,artist})),
};

export function songVoteOptionsFor(state,campaign) {
  const workspace=state.workspaces?.find(item=>item.id===campaign.workspaceId);
  const configured=workspace?.gameSettings?.songVote?.songs;
  const songs=Array.isArray(configured)&&configured.length>=2?configured:defaultSongVoteConfig.songs;
  return songs.map((song,index)=>({
    id:song.id||`${String(song.title||'song').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')}-${index+1}`,
    title:song.title,
    artist:song.artist||'',
  }));
}
export const workspaceGameCatalog = [
  { key:'beerRun', id:'beer-run', title:'Beer Run', kind:'relay', type:'Team relay', description:'A timed table relay with a leaderboard and restaurant reward.' },
  { key:'spinWheel', id:'spin-wheel', title:'Spin the Wheel', kind:'spin', type:'Single-player game', description:'A reward wheel guests can play when campaign rules allow it.' },
  { key:'songVote', id:'song-vote', title:'Vote for the Next Song', kind:'song-vote', type:'Live audience poll', description:'Guests vote from a custom list of up to ten songs; the leader is queued for the host.' },
  { key:'shoutOut', id:'shout-out', title:'Host Shout-out', kind:'shout-out', type:'Guest message', description:'Guests spend demo tokens to send a short message to the host inbox.' },
  { key:'tableTrivia', id:'table-trivia', title:'Table Trivia', kind:'preview', type:'Demo game', description:'A quick team quiz guests can play together at their table.' },
  { key:'musicBingo', id:'music-bingo', title:'Music Bingo', kind:'preview', type:'Demo game', description:'Guests mark songs as they hear them during the evening.' },
  { key:'mysteryDraw', id:'mystery-draw', title:'Mystery Draw', kind:'preview', type:'Demo game', description:'A simple lucky draw concept for a future restaurant round.' },
  { key:'lastCallDraw', id:'last-call-draw', title:'Last Call Draw', kind:'preview', type:'Demo game', description:'A simple end-of-evening lucky draw concept.' },
];
export const defaultWorkspaceGames = Object.fromEntries(workspaceGameCatalog.map(game => [game.key, game.kind !== 'preview']));

export function dailyGamePlans(menuKey, date = new Date()) {
  const day = new Date(date.getTime() + 330 * 60_000).toISOString().slice(0, 10);
  const plans = [
    {id:'beer-run', title:'Beer Run', kind:'relay', start:'19:00', end:'21:00'},
    {id:menuKey === 'pub' ? 'pub-dessert-wheel' : menuKey + '-wheel', title:'Spin the Wheel', kind:'spin', start:'18:00', end:'21:00'},
    {id:'song-vote', title:'Vote for the Next Song', kind:'song-vote', start:'18:00', end:'23:00'},
    {id:'shout-out', title:'Host Shout-out', kind:'shout-out', start:'18:00', end:'23:00'}
  ];
  return plans.map(plan => ({
    ...plan, date:day,
    startAt:new Date(day + 'T' + plan.start + ':00+05:30').toISOString(),
    endAt:new Date(day + 'T' + plan.end + ':00+05:30').toISOString()
  }));
}
