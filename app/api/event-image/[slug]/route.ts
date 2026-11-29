import {user} from '@/lib/auth';import {inviteHash} from '@/lib/invites';import {db} from '@/lib/db';
export const dynamic='force-dynamic';
export async function GET(req:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;if(!/^[a-z0-9-]{1,100}$/.test(slug))return new Response(null,{status:404});
 const u=await user();const hash=inviteHash(new URL(req.url).searchParams.get('invite'));const rows=await db()`SELECT encode(p.image_bytes,'base64') AS image,e.visibility FROM ticketing.event_posters p JOIN ticketing.events e ON e.id=p.event_id JOIN ticketing.organizers o ON o.id=e.organizer_id WHERE e.slug=${slug} AND e.status='published' AND (e.visibility<>'private' OR o.owner_auth_id=${u?.id??''} OR e.invite_hash=${hash}::text)`;
 if(!rows.length)return new Response(null,{status:404});
 return new Response(Uint8Array.from(Buffer.from(String(rows[0].image),'base64')),{headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff','Cache-Control':rows[0].visibility==='private'?'private, no-store':'public, max-age=300'}});
}