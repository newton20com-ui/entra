import {db} from '@/lib/db';import {ticketToken} from '@/lib/ticket-token';import {allowRequest,clientBucket} from '@/lib/request-limit';import {z} from 'zod';import QRCode from 'qrcode';
const response=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','Referrer-Policy':'no-referrer'}});
export async function POST(req:Request){
 try{
  if(!await allowRequest('guest-recovery',clientBucket(req),30,10))return response({error:'Trop de tentatives. Réessayez plus tard.'},429);
  const b=z.object({code:z.uuid()}).parse(await req.json());
  const rows=await db()`SELECT t.id,t.recovery_version,t.revoked_at,t.checked_in_at,e.title,e.status,tt.name FROM ticketing.orders r JOIN ticketing.tickets t ON t.order_id=r.id JOIN ticketing.events e ON e.id=r.event_id JOIN ticketing.ticket_types tt ON tt.id=t.ticket_type_id WHERE r.idempotency_key=${b.code.toLowerCase()} AND r.buyer_auth_id IS NULL AND r.status='paid' ORDER BY t.id LIMIT 8`;
  if(!rows.length||rows.some(t=>Number(t.recovery_version)!==1))return response({error:'Aucune réservation invité récupérable avec ce code.'},404);
  const tickets=await Promise.all(rows.map(async t=>{const active=!t.revoked_at&&!t.checked_in_at&&t.status==='published';const token=active?ticketToken(String(t.id)):null;return {id:String(t.id),title:String(t.title),name:String(t.name),status:t.checked_in_at?'used':active?'valid':'unavailable',qr:token?await QRCode.toDataURL(token):null,token};}));
  return response({tickets});
 }catch(e){if(e instanceof z.ZodError)return response({error:'Code de récupération invalide.'},400);return response({error:'Récupération momentanément indisponible.'},503);}
}
