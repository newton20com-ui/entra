'use server';
import {db} from '@/lib/db';
import {user} from '@/lib/auth';
import {z} from 'zod';
import {randomUUID} from 'node:crypto';
import {revalidatePath} from 'next/cache';

const schema=z.object({
 name:z.string().trim().min(2,"Indiquez le nom de l’organisateur (2 caractères minimum).").max(120),
 title:z.string().trim().min(3,"Indiquez un titre d’au moins 3 caractères.").max(160),
 description:z.string().max(5000,"La description est trop longue."),
 city:z.string().trim().min(2,"Indiquez la ville.").max(100),
 venue:z.string().max(200,"Le lieu est trop long."),
 date:z.iso.date("Choisissez une date valide."),
 time:z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/,"Choisissez une heure valide."),
 category:z.enum(['music','sports','conference','culture','party','other']),
 capacity:z.coerce.number().int("Le nombre de places doit être entier.").min(1,"Il faut au moins une place.").max(10000,"Maximum : 10 000 places.")
});
export type CreateEventResult={ok:true;slug:string}|{ok:false;message:string};
export async function createEvent(form:FormData):Promise<CreateEventResult>{
 let u;
 try{u=await user()}catch{return {ok:false,message:"Impossible de vérifier votre session. Réessayez dans un instant."}}
 if(!u)return {ok:false,message:"Votre session a expiré. Reconnectez-vous avant de publier."};
 const parsed=schema.safeParse(Object.fromEntries(form));
 if(!parsed.success)return {ok:false,message:parsed.error.issues[0]?.message??"Vérifiez les informations."};
 const input=parsed.data;
 // The current event market is Burkina Faso (UTC+0 year-round).
 const startsAt=new Date(input.date+'T'+input.time+':00Z');
 if(!Number.isFinite(startsAt.getTime())||startsAt.getTime()<=Date.now())return {ok:false,message:"La date et l’heure de début doivent être dans le futur (heure du Burkina Faso, UTC+0)."};
 const poster=form.get('poster');
 let image:string|null=null;
 if(poster instanceof File&&poster.size){
  if(poster.type!=='image/jpeg'||poster.size>350000)return {ok:false,message:"Choisissez une affiche JPEG de moins de 350 Ko après compression."};
  try{const bytes=Buffer.from(await poster.arrayBuffer());if(bytes.length<4||bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)return {ok:false,message:"L’affiche est invalide."};image=bytes.toString('base64')}catch{return {ok:false,message:"Impossible de lire l’affiche."}}
 }
 const id=randomUUID();
 const slug=(input.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70)||'evenement')+'-'+id.slice(0,8);
 try{
  await db()`WITH org AS (INSERT INTO ticketing.organizers(owner_auth_id,name,slug) VALUES(${u.id},${input.name},${'org-'+id}) RETURNING id), ev AS (INSERT INTO ticketing.events(id,organizer_id,slug,title,description,city,venue,starts_at,status,category) SELECT ${id},id,${slug},${input.title},${input.description},${input.city},${input.venue},${startsAt.toISOString()}::timestamptz,'published',${input.category} FROM org RETURNING id), poster AS (INSERT INTO ticketing.event_posters(event_id,image_bytes) SELECT id,decode(${image}::text,'base64') FROM ev WHERE ${image}::text IS NOT NULL RETURNING event_id) INSERT INTO ticketing.ticket_types(event_id,name,price_minor,capacity) SELECT id,'Entrée générale',0,${input.capacity} FROM ev`;
 }catch(error){
  console.error('[create-event] database failure',error instanceof Error?error.name:'unknown',typeof error==='object'&&error!==null&&'code' in error?String(error.code):'');
  return {ok:false,message:"La publication a échoué côté serveur. Vos informations sont conservées. Réessayez."};
 }
 revalidatePath('/organizer');
 revalidatePath('/');
 return {ok:true,slug};
}
