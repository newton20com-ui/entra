import './globals.css';
import Link from 'next/link';
export const metadata={title:'Entra — Les événements commencent ici',description:'Découvrez des événements, réservez votre place ou lancez votre billetterie.'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="fr"><body><header><div className="nav"><Link className="brand" href="/">entra<span>.</span></Link><nav><Link href="/#events">Explorer</Link><Link href="/organizer">Organiser</Link><Link className="outline small" href="/auth">Connexion</Link></nav></div></header>{children}<footer><Link className="brand" href="/">entra.</Link><p>Les événements commencent ici.</p><span>© ENTRA · Version de développement</span></footer></body></html>}
