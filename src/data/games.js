export const wheelThreshold = 10;
export const wheelPercentages = [10, 15, 20, 25];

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
