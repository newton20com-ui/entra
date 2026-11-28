import {auth} from '@/lib/auth';
type H=ReturnType<ReturnType<typeof auth>['handler']>;
export const dynamic='force-dynamic';
export const GET=(...args:Parameters<H['GET']>)=>auth().handler().GET(...args);
export const POST=async(...args:Parameters<H['POST']>)=>{
  try {
    const response=await auth().handler().POST(...args);
    console.info('[auth] response',response.status);
    return response;
  } catch (error) {
    console.error('[auth] handler failed',error instanceof Error?error.name:'UnknownError');
    throw error;
  }
};
