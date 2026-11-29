import {db} from '@/lib/db';
export const dynamic='force-dynamic';
export async function GET(_req:Request,{params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;if(!/^[a-z0-9-]{1,100}$/.test(slug))return new Response(null,{status:404});
 const rows=await db()`SELECT encode(p.image_bytes,'base64') AS image FROM ticketing.event_posters p JOIN ticketing.events e ON e.id=p.event_id WHERE e.slug=${slug} AND e.status='published' AND e.visibility<>'private'`;
 if(!rows.length)return new Response(null,{status:404});
 return new Response(Uint8Array.from(Buffer.from(String(rows[0].image),'base64')),{headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff','Cache-Control':'public, max-age=300'}});
}