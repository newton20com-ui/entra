import {cookies} from 'next/headers';
export async function preferences(){const c=await cookies();return {mode:c.get('entra_mode')?.value==='organizer'?'organizer' as const:'participant' as const,lang:c.get('entra_lang')?.value==='en'?'en' as const:'fr' as const,city:c.get('entra_city')?.value||'Ouagadougou'};}
