const apiRoot = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${apiRoot}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
  return data;
}

export const api = {
  inviteInfo: (slug,id) => request(`/public/${encodeURIComponent(slug)}/invite/${encodeURIComponent(id)}`),
  joinInvite: (slug,id,name,phone='') => request(`/public/${encodeURIComponent(slug)}/invite${id?'/'+encodeURIComponent(id):''}`,{method:'POST',body:JSON.stringify({name,phone})}),
  joinReservation: (slug,reservationId,name,phone='') => request(`/public/${encodeURIComponent(slug)}/reservation-join`,{method:'POST',body:JSON.stringify({reservationId,name,phone})}),
  joinTable: (slug,table,name) => request(`/public/${encodeURIComponent(slug)}/table`,{method:'POST',body:JSON.stringify({table,name})}),
  closeTable: (id,visit) => request(`/campaigns/${encodeURIComponent(id)}/table-visits/${encodeURIComponent(visit)}/close`,{method:'POST',body:'{}'}),
  service: id => request(`/campaigns/${encodeURIComponent(id)}/service`),
  tableOrders: () => request('/workspace/table-orders'),
  assignReservationTable: (reservationId,table) => request(`/workspace/reservations/${encodeURIComponent(reservationId)}/assign-table`,{method:'POST',body:JSON.stringify({table})}),
  correctOrder: (id,change) => request(`/workspace/orders/${encodeURIComponent(id)}`,{method:'PATCH',body:JSON.stringify(change)}),
  health: () => request('/health'),
  me: () => request('/auth/me'),
  login: (email,password) => request('/auth/login',{method:'POST',body:JSON.stringify({email,password})}),
  register: values => request('/auth/register',{method:'POST',body:JSON.stringify(values)}),
  demo: () => request('/auth/demo',{method:'POST',body:'{}'}),
  logout: () => request('/auth/logout',{method:'POST',body:'{}'}),
  listCampaigns: () => request('/campaigns'),
  adminWorkspaces: () => request('/admin/workspaces'),
  switchWorkspace: workspaceId => request('/admin/workspaces',{method:'POST',body:JSON.stringify({workspaceId})}),
  createCampaign: (templateId,name) => request('/campaigns',{method:'POST',body:JSON.stringify({templateId,name})}),
  campaign: id => request(`/campaigns/${id}`),
  saveDraft: (id, draft) => request(`/campaigns/${id}`, { method: 'PUT', body: JSON.stringify(draft) }),
  publish: id => request(`/campaigns/${id}/publish`, { method: 'POST', body: '{}' }),
  unpublish: id => request(`/campaigns/${id}/unpublish`, { method: 'POST', body: '{}' }),
  operations: (id, value) => request(`/campaigns/${id}/operations`, { method: 'PATCH', body: JSON.stringify(value) }),
  publicCampaign: slug => request(`/public/${encodeURIComponent(slug)}`),
  publicCampaigns: () => request('/public-campaigns'),
  placeDemoOrder: (slug,order) => request(`/public/${encodeURIComponent(slug)}/orders`,{method:'POST',body:JSON.stringify(order)}),
  orderHistory: slug => request(`/public/${encodeURIComponent(slug)}/orders`),
  reserve: (slug,date,time,name,phone) => request(`/public/${encodeURIComponent(slug)}/reservation`,{method:'POST',body:JSON.stringify({date,time,name,phone})}),
  games: slug => request(`/public/${encodeURIComponent(slug)}/games`),
  registerGame: (slug,gameId,table='') => request(`/public/${encodeURIComponent(slug)}/games/register`,{method:'POST',body:JSON.stringify({gameId,table})}),
  playGame: (slug,gameId) => request(`/public/${encodeURIComponent(slug)}/games/play`,{method:'POST',body:JSON.stringify({gameId})}),
  voteSong: (slug,gameId,songId) => request(`/public/${encodeURIComponent(slug)}/games/vote`,{method:'POST',body:JSON.stringify({gameId,songId})}),
  sendShoutOut: (slug,gameId,message) => request(`/public/${encodeURIComponent(slug)}/games/shout-out`,{method:'POST',body:JSON.stringify({gameId,message})}),
  markSongPlayed: (id,gameId,songId) => request(`/campaigns/${encodeURIComponent(id)}/games/mark-played`,{method:'POST',body:JSON.stringify({gameId,songId})}),
  relayBoard: (slug,table,gameId) => request(`/public/${encodeURIComponent(slug)}/games/relay${gameId?`?gameId=${encodeURIComponent(gameId)}`:''}`,table?{method:'POST',body:JSON.stringify({table,gameId})}:{}),
  applyDiscount: (slug,gameId,dessertId) => ({gameId,dessertId}),
  event: (slug, type, phase) => request(`/public/${encodeURIComponent(slug)}/events`, { method: 'POST', body: JSON.stringify({ type, phase, eventId: crypto.randomUUID() }) }),
  metrics: id => request(`/campaigns/${id}/metrics`),
  versions: id => request(`/campaigns/${id}/versions`),
  rollback: (id, version) => request(`/campaigns/${id}/rollback`, { method: 'POST', body: JSON.stringify({ version }) }),
  operationsHistory: id => request(`/campaigns/${id}/operations-history`),
  events: id => request(`/campaigns/${id}/events`),
  workspaceGames: () => request('/workspace/games'),
  saveWorkspaceGames: (games,songVoteConfig) => request('/workspace/games', { method: 'PUT', body: JSON.stringify({ games,songVoteConfig }) }),
  guestSession: slug => request(`/public/${encodeURIComponent(slug)}/session`),
  guestAction: (slug, action, choice) => request(`/public/${encodeURIComponent(slug)}/actions`, { method: 'POST', body: JSON.stringify({ action, choice }) }),
};
