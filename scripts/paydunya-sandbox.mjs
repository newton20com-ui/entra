import {createSandboxInvoice,confirmSandboxInvoice} from '../lib/paydunya.mjs';import {randomUUID} from 'node:crypto';
const [token,orderId,totalArg]=process.argv.slice(2);
if(token){if(!orderId||!totalArg)throw new Error('Usage: node scripts/paydunya-sandbox.mjs <token> <orderId> <total>');console.log(await confirmSandboxInvoice({token,orderId,total:Number(totalArg)}));}
else{const orderId=randomUUID();const total=1000;const invoice=await createSandboxInvoice({orderId,total,currency:'XOF',description:'ENTRA - test uniquement'});console.log({orderId,total,...invoice});}
