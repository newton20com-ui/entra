'use server';
import {db} from '@/lib/db';
import {user} from '@/lib/auth';
import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {revalidatePath} from 'next/cache';

const schema=z.object({
 requestKey:z.uuid(),
 name:z.string().trim().min(2,"Indiquez le nom de l’organisateur (2 caractères minimum).").max(120),
 title:z.string().trim().min(3,"Indiquez un titre d’au moins 3 caractères.").max(160),
 description:z.string().max(5000,"La description est trop longue."),
 city:z.string().trim().min(2,"Indiquez la ville.").max(100),
 venue:z.string().max(200,"Le lieu est trop long."),
 date:z.iso.date("Choisissez une date valide."),
 time:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/,"Choisissez une heure valide."),
 category:z.enum(['music','sports','conference','culture','party','other']),
 country:z.string().regex(/^[A-Z]{2}$/),currency:z.enum(['XOF','NGN','EUR','USD','GBP','XAF','GHS','KES']),timezone:z.string().min(1).max(80),visibility:z.enum(['public','unlisted','private']),accent:z.string().regex(/^#[0-9a-fA-F]{6}$/),feePayer:z.enum(['buyer','organizer']),intent:z.enum(['draft','publish']),tickets:z.string().max(12000)
});
export type CreateEventResult={ok:true;slug:string;status:'draft'|'published'}|{ok:false;message:string};
export async function createEvent(form:FormData):Promise<CreateEventResult>{
 let u;
 try{u=await user()}catch{return {ok:false,message:"Impossible de vérifier votre session. Réessayez dans un instant."}}
 if(!u)return {ok:false,message:"Votre session a expiré. Reconnectez-vous avant de publier."};
 const parsed=schema.safeParse(Object.fromEntries(form));
 if(!parsed.success)return {ok:false,message:parsed.error.issues[0]?.message??"Vérifiez les informations."};
 const input=parsed.data;
 async function previous():Promise<CreateEventResult|null>{
  const rows=await db()`SELECT e.slug,e.status FROM ticketing.events e JOIN ticketing.organizers o ON o.id=e.organizer_id WHERE e.creation_key=${input.requestKey} AND o.owner_auth_id=${u!.id}`;
  return rows.length&&['draft','published'].includes(rows[0].status)?{ok:true,slug:String(rows[0].slug),status:rows[0].status as 'draft'|'published'}:null;
 }
 try{const existing=await previous();if(existing)return existing;}catch{return {ok:false,message:"Service de création indisponible. Vos informations sont conservées."};}
 let ticketTypes;
 try{ticketTypes=z.array(z.object({name:z.string().trim().min(1).max(100),price:z.number().int().min(0).max(100000000),capacity:z.number().int().min(1).max(10000)})).min(1).max(20).parse(JSON.parse(input.tickets));new Intl.DateTimeFormat('en',{timeZone:input.timezone});}catch{return {ok:false,message:"Vérifiez les billets et le fuseau horaire."}}
 if(input.intent==='publish'&&ticketTypes.some(t=>t.price>0))return {ok:false,message:"Le paiement n’est pas encore activé. Enregistrez cet événement payant en brouillon."};
 const timeRows=await db()`SELECT (${input.date+' '+input.time}::timestamp AT TIME ZONE ${input.timezone}) AS start`;
 const startsAt=new Date(timeRows[0].start);
 if(!Number.isFinite(startsAt.getTime())||startsAt.getTime()<=Date.now())return {ok:false,message:"Choisissez une date et une heure futures."};
 const status=input.intent==='draft'?'draft':'published';
 const poster=form.get('poster');
 let image:string|null=null;
 if(poster instanceof File&&poster.size){
  if(poster.type!=='image/jpeg'||poster.size>350000)return {ok:false,message:"Choisissez une affiche JPEG de moins de 350 Ko après compression."};
  try{const bytes=Buffer.from(await poster.arrayBuffer());if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)return {ok:false,message:"L’affiche est invalide."};image=bytes.toString('base64')}catch{return {ok:false,message:"Impossible de lire l’affiche."}}
 }
 const id=randomUUID();
 const slug=(input.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70)||'evenement')+'-'+id.slice(0,8);
 try{
  await db()`WITH org AS (INSERT INTO ticketing.organizers(owner_auth_id,name,slug) VALUES(${u.id},${input.name},${'org-'+id}) RETURNING id), ev AS (INSERT INTO ticketing.events(id,organizer_id,slug,title,description,city,venue,starts_at,status,category,country_code,currency,timezone,visibility,accent,fee_payer,creation_key) SELECT ${id},id,${slug},${input.title},${input.description},${input.city},${input.venue},${startsAt.toISOString()}::timestamptz,${status},${input.category},${input.country},${input.currency},${input.timezone},${input.visibility},${input.accent},${input.feePayer},${input.requestKey} FROM org RETURNING id), poster AS (INSERT INTO ticketing.event_posters(event_id,image_bytes) SELECT id,decode(${image}::text,'base64') FROM ev WHERE ${image}::text IS NOT NULL RETURNING event_id) INSERT INTO ticketing.ticket_types(event_id,name,price_minor,capacity) SELECT ev.id,t.name,t.price,t.capacity FROM ev CROSS JOIN jsonb_to_recordset(${JSON.stringify(ticketTypes)}::jsonb) AS t(name text,price bigint,capacity integer)`;
 }catch(error){
  try{const existing=await previous();if(existing)return existing;}catch{}
  console.error('[create-event] database failure',error instanceof Error?error.name:'unknown',typeof error==='object'&&error!==null&&'code' in error?String(error.code):'');
  return {ok:false,message:"La publication a échoué côté serveur. Vos informations sont conservées. Réessayez."};
 }
 revalidatePath('/organizer');
 revalidatePath('/');
 return {ok:true,slug,status};
}
