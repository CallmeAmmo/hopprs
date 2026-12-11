import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';
import { readStore, updateStore } from '../server/store.js';

const scrypt = promisify(scryptCallback);
const email = 'superadmin@hopprs.local';
const password = process.argv[2] || randomBytes(24).toString('base64url');
const salt = randomBytes(16).toString('hex');
const passwordHash = (await scrypt(password, salt, 64)).toString('hex');
const existing = (await readStore()).users.some(user => user.email === email && user.role === 'superadmin');
if (!existing) throw new Error(`No super-admin account found for ${email}.`);
await updateStore(store => {
  const user = store.users.find(item => item.email === email && item.role === 'superadmin');
  user.passwordSalt = salt;
  user.passwordHash = passwordHash;
});
console.log(`Super-admin email: ${email}`);
console.log(`New super-admin password: ${password}`);
