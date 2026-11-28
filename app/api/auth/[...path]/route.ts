import {auth} from '@/lib/auth';
type H=ReturnType<ReturnType<typeof auth>['handler']>;
export const dynamic='force-dynamic';
export const GET=(...args:Parameters<H['GET']>)=>auth().handler().GET(...args);
export const POST=(...args:Parameters<H['POST']>)=>auth().handler().POST(...args);
