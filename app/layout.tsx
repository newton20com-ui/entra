import './globals.css';import {Navigation,Footer} from '@/components/navigation';
export const metadata={title:'Entra — Sortez du quotidien',description:'Découvrez les événements autour de vous et créez votre billetterie.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fr"><body><Navigation/>{children}<Footer/></body></html>}