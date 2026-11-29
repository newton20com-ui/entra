import {createHash} from 'node:crypto';import {db} from './db';
export async function allowRequest(scope:string,identity:string,limit:number,minutes=10){
 const key=createHash('sha256').update(scope+'\0'+identity).digest('hex');
 const rows=await db()`INSERT INTO ticketing.request_limits(bucket_key,window_start,hits)
 VALUES(${key},to_timestamp(floor(extract(epoch FROM now())/(${minutes}::integer*60))*(${minutes}::integer*60)),1)
 ON CONFLICT(bucket_key,window_start) DO UPDATE SET hits=ticketing.request_limits.hits+1 WHERE ticketing.request_limits.hits<${limit}
 RETURNING hits`;
 return rows.length===1;
}
export function clientBucket(req:Request){const ip=process.env.VERCEL==='1'?req.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim():null;return ip&&ip.length<=100?ip:'unavailable';}
