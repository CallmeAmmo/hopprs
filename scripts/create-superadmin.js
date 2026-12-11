import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';
import { readStore, updateStore } from '../server/store.js';

const scrypt = promisify(scryptCallback);
const email = 'superadmin@hopprs.local';
const password = randomBytes(24).toString('base64url');
const salt = randomBytes(16).toString('hex');
const passwordHash = (await scrypt(password, salt, 64)).toString('hex');
const state = await readStore();
if (state.users.some(user => user.email === email)) {
  console.error(`A user already exists for ${email}; no credentials were changed.`);
  process.exitCode = 1;
} else {
  const workspaceId = state.workspaces[0]?.id;
  if (!workspaceId) throw new Error('Create a restaurant workspace before provisioning super-admin access.');
  await updateStore(store => {
    store.users.push({ id: randomBytes(16).toString('hex'), workspaceId, name: 'HOPPRS Super Admin', email, passwordSalt: salt, passwordHash, role: 'superadmin', createdAt: new Date().toISOString() });
  });
  console.log(`Super-admin email: ${email}`);
  console.log(`Super-admin password: ${password}`);
}
