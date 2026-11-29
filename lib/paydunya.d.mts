export function quote(subtotal:number,bps:number,payer:'buyer'|'organizer'):{subtotal:number;fee:number;total:number;organizerNet:number};
export function createSandboxInvoice(input:{orderId:string;total:number;currency:string;description:string}):Promise<{token:string;url:string}>;
export function confirmSandboxInvoice(input:{token:string;orderId:string;total:number}):Promise<{status:'paid'|'pending'|'failed'}>;
