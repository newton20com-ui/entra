import {createHash} from 'node:crypto';
export function inviteHash(value:unknown){return typeof value==='string'&&/^[a-f0-9]{48}$/.test(value)?createHash('sha256').update(value).digest('hex'):null;}
