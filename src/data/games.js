export const wheelThreshold = 10;
export const wheelPercentages = [10, 15, 20, 25];
export const workspaceGameCatalog = [
  { key:'beerRun', id:'beer-run', title:'Beer Run', kind:'relay', type:'Team relay', description:'A timed table relay with a leaderboard and restaurant reward.' },
  { key:'spinWheel', id:'spin-wheel', title:'Spin the Wheel', kind:'spin', type:'Single-player game', description:'A reward wheel guests can play when campaign rules allow it.' },
  { key:'tableTrivia', id:'table-trivia', title:'Table Trivia', kind:'preview', type:'Demo game', description:'A quick team quiz guests can play together at their table.' },
  { key:'musicBingo', id:'music-bingo', title:'Music Bingo', kind:'preview', type:'Demo game', description:'Guests mark songs as they hear them during the evening.' },
  { key:'mysteryDraw', id:'mystery-draw', title:'Mystery Draw', kind:'preview', type:'Demo game', description:'A simple lucky draw concept for a future restaurant round.' },
  { key:'lastCallDraw', id:'last-call-draw', title:'Last Call Draw', kind:'preview', type:'Demo game', description:'A simple end-of-evening lucky draw concept.' },
];

export function dailyGamePlans(menuKey, date = new Date()) {
  const day = new Date(date.getTime() + 330 * 60_000).toISOString().slice(0, 10);
  const plans = [
    {id:'beer-run', title:'Beer Run', kind:'relay', start:'19:00', end:'21:00'},
    {id:menuKey === 'pub' ? 'pub-dessert-wheel' : menuKey + '-wheel', title:'Spin the Wheel', kind:'spin', start:'18:00', end:'21:00'}
  ];
  return plans.map(plan => ({
    ...plan, date:day,
    startAt:new Date(day + 'T' + plan.start + ':00+05:30').toISOString(),
    endAt:new Date(day + 'T' + plan.end + ':00+05:30').toISOString()
  }));
}
