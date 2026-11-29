import {db} from '@/lib/db';import {user} from '@/lib/auth';import {z} from 'zod';import {randomUUID} from 'node:crypto';import QRCode from 'qrcode';import {inviteHash} from '@/lib/invites';import {ticketToken,tokenHash} from '@/lib/ticket-token';
import {allowRequest,clientBucket} from '@/lib/request-limit';
const schema=z.object({eventId:z.uuid(),typeId:z.uuid(),email:z.email().max(254),quantity:z.number().int().min(1).max(8),key:z.uuid(),invite:z.string().max(48).optional()});
export async function POST(req:Request){
 try{
 const b=schema.parse(await req.json());const u=await user();const owner=u?.id??null,email=(u?.email||b.email).toLowerCase();const sql=db();
 async function recover(){const rows=await sql`SELECT t.id,t.recovery_version,t.revoked_at,t.checked_in_at FROM ticketing.orders r JOIN ticketing.events e ON e.id=r.event_id AND e.status='published' JOIN ticketing.order_items i ON i.order_id=r.id JOIN ticketing.tickets t ON t.order_id=r.id AND t.ticket_type_id=i.ticket_type_id WHERE r.idempotency_key=${b.key} AND r.event_id=${b.eventId} AND i.ticket_type_id=${b.typeId} AND i.quantity=${b.quantity} AND r.buyer_email=${email} AND r.buyer_auth_id IS NOT DISTINCT FROM ${owner}::text AND r.status='paid' ORDER BY t.id`;return rows.length===b.quantity&&rows.every(t=>Number(t.recovery_version)===1&&!t.revoked_at&&!t.checked_in_at)?rows.map(t=>String(t.id)):null}
 let ids=await recover();
 if(!ids){
 if(!await allowRequest('reserve-device',u?.id??clientBucket(req),40,10)||!await allowRequest('reserve-event-email',b.eventId+':'+email,8,10))return Response.json({error:'Trop de tentatives de réservation. Réessayez dans quelques minutes.'},{status:429});
 const fresh=Array.from({length:b.quantity},()=>randomUUID());const hashes=fresh.map(id=>tokenHash(ticketToken(id)));const order=randomUUID();
 try{
 const rows=await sql`WITH locked AS MATERIALIZED (SELECT e.id,e.currency FROM ticketing.events e JOIN ticketing.organizers o ON o.id=e.organizer_id WHERE e.id=${b.eventId} AND e.status='published' AND (e.visibility<>'private' OR o.owner_auth_id=${owner} OR e.invite_hash=${inviteHash(b.invite)}::text) AND e.starts_at>now() FOR UPDATE OF e), allocation AS (UPDATE ticketing.ticket_types t SET allocated=allocated+${b.quantity} FROM locked e WHERE t.id=${b.typeId} AND t.event_id=e.id AND t.price_minor=0 AND t.capacity-t.allocated>=${b.quantity} RETURNING t.id,t.event_id,e.currency), ord AS (INSERT INTO ticketing.orders(id,event_id,buyer_email,buyer_auth_id,status,currency,total_minor,fee_minor,idempotency_key,expires_at) SELECT ${order},event_id,${email},${owner},'paid',currency,0,0,${b.key},now() FROM allocation RETURNING id,event_id), item AS (INSERT INTO ticketing.order_items(order_id,event_id,ticket_type_id,quantity,unit_price_minor) SELECT o.id,o.event_id,a.id,${b.quantity},0 FROM ord o JOIN allocation a ON a.event_id=o.event_id RETURNING order_id,ticket_type_id) INSERT INTO ticketing.tickets(id,order_id,ticket_type_id,token_hash,recovery_version) SELECT x.id,i.order_id,i.ticket_type_id,x.hash,1 FROM item i CROSS JOIN unnest(${fresh}::uuid[],${hashes}::text[]) AS x(id,hash) RETURNING id`;
 ids=rows.length===b.quantity?rows.map(r=>String(r.id)):await recover();
 }catch(e){ids=await recover();if(!ids)throw e}
 }
 if(!ids)return Response.json({error:'Places indisponibles ou réservation fermée.'},{status:409});
 const tickets=await Promise.all(ids.map(async id=>{const token=ticketToken(id);return {token,qr:await QRCode.toDataURL(token)}}));return Response.json({tickets,recoveryCode:owner?null:b.key},{headers:{'Cache-Control':'no-store'}});
 }catch(e){if(e instanceof z.ZodError)return Response.json({error:'Informations invalides.'},{status:400});console.error('[reserve]',e instanceof Error?e.name:'unknown');return Response.json({error:'Réservation non confirmée. Réessayez sans modifier les informations.'},{status:503})}
}
