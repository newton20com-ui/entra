import './globals.css';
import type {Viewport} from 'next';
import {Navigation} from '@/components/navigation';
export const metadata={title:'Entra — Sortez du quotidien',description:'Découvrez les événements autour de vous et créez votre billetterie.'};
export const viewport:Viewport={width:'device-width',initialScale:1,viewportFit:'cover',themeColor:'#faf9f7'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fr"><body><Navigation/>{children}</body></html>}
