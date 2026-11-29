import { neon } from '@neondatabase/serverless';
export function db(){ const url=process.env.DATABASE_URL; if(!url) throw new Error('Database not configured'); return neon(url); }
export function money(n:number|string,c:string){return new Intl.NumberFormat('fr-FR',{style:'currency',currency:c}).format(Number(n)/(['XOF','XAF'].includes(c)?1:100));}
