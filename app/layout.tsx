import './globals.css';import type {Viewport} from 'next';import {Navigation} from '@/components/navigation';import {preferences} from '@/lib/preferences';
export const metadata={title:'Entra',description:'Découvrez les événements et créez votre billetterie.'};export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#faf9f7'};
export default async function Layout({children}:{children:React.ReactNode}){const p=await preferences();return <html lang={p.lang}><body><Navigation mode={p.mode} lang={p.lang}/>{children}</body></html>}
