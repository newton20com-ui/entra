import {createHmac,createHash} from 'node:crypto';
export function ticketToken(id:string){const secret=process.env.TICKET_RECOVERY_SECRET;if(!secret||secret.length<32)throw new Error('Ticket recovery secret is not configured');return createHmac('sha256',secret).update('entra-ticket-v1:'+id).digest('hex').slice(0,48);}
export function tokenHash(token:string){return createHash('sha256').update(token).digest('hex');}
