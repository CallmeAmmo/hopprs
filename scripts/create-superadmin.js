import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';
import { readStore, updateStore } from '../server/store.js';

const scrypt = promisify(scryptCallback);
const email = 'superadmin@hopprs.local';
const password = process.env.HOPPRS_SUPERADMIN_PASSWORD || 'superadmin';
const salt = randomBytes(16).toString('hex');
const passwordHash = (await scrypt(password, salt, 64)).toString('hex');
const state = await readStore();
const workspaceId = state.users.find(user => user.email === email)?.workspaceId || state.workspaces[0]?.id;
if (!workspaceId) throw new Error('Create a restaurant workspace before provisioning super-admin access.');
await updateStore(store => {
  const existing = store.users.find(user => user.email === email);
  if (existing) Object.assign(existing, { workspaceId, name: 'HOPPRS Super Admin', passwordSalt: salt, passwordHash, role: 'superadmin' });
  else store.users.push({ id: randomBytes(16).toString('hex'), workspaceId, name: 'HOPPRS Super Admin', email, passwordSalt: salt, passwordHash, role: 'superadmin', createdAt: new Date().toISOString() });
});
console.log(`Super-admin ready: ${email}`);
