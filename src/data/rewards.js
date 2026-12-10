// Select at most one unit and one reward per order. Keep any other earned reward available.
export function dessertDiscount(rewards, lines, table) {
  let best = null;
  for (const reward of rewards) {
    if (reward.redeemed || (reward.table && reward.table !== table)) continue;
    const dessert = lines.find(item => item.id === reward.dessertId);
    if (!dessert) continue;
    const amount = Math.floor((dessert.amount ?? dessert.price) * reward.percent / 100);
    if (!best || best.amount < amount) best = {gameId:reward.gameId, source:reward.source, percent:reward.percent, itemId:dessert.id, amount};
  }
  return best;
}
