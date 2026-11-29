import {preferences} from '@/lib/preferences';
import {user} from '@/lib/auth';import {redirect} from 'next/navigation';import {returnPath} from '@/lib/return-path';import AuthForm from './form';
export const dynamic='force-dynamic';
export default async function AuthPage({searchParams}:{searchParams:Promise<{next?:string;mode?:string}>}){const p=await searchParams;const next=returnPath(p.next);const u=await user();if(u)redirect(next);return <AuthForm en={(await preferences()).lang==='en'} next={next} initialMode={p.mode==='signup'?'signup':'login'}/>}