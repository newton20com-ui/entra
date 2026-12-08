import type { Metadata } from 'next';
import DemoCheckout from './demo-checkout';

export const metadata: Metadata = {
  title: 'Ouaga Vibes Fest | Billetterie ENTRA',
  description: 'Découvrez le parcours de réservation de Ouaga Vibes Fest.',
  robots: { index: false, follow: false },
};

export default async function Page({searchParams}: {searchParams: Promise<{pass?: string}>}) {
  const {pass} = await searchParams;
  const now = new Date();
  let month = now.getUTCMonth();
  const year = now.getUTCFullYear();
  const deadline = new Date(Date.UTC(year, month + 1, 0, 20));
  if(now >= deadline) month++;
  const eventDate = new Date(Date.UTC(year, month + 1, 0, 20));
  const date = new Intl.DateTimeFormat('fr-FR', {dateStyle:'long', timeZone:'UTC'}).format(eventDate);
  return <main className="wrap" style={{maxWidth:1000}}>
    <a className="back-link" href="https://kainova-event-55.vercel.app/#billets">← Retour au festival</a>
    <section className="event-header" style={{marginTop:20}}>
      <div className="cover" style={{background:'linear-gradient(135deg,#211534,#713bc1)',color:'#fff'}}>
        <span className="cover-meta">OUAGADOUGOU · MUSIQUE</span>
        <strong>OUAGA VIBES FEST</strong>
        <span className="cover-meta">AFRO-FUSION · CONCERTS · DJ SETS</span>
      </div>
      <div><span className="eyebrow">Billetterie · Démonstration Kainova Web</span><h1>Ouaga Vibes Fest</h1>
        <p style={{marginTop:12}}>{date} · 20h00</p><p>Ouagadougou, Burkina Faso · Lieu à confirmer</p>
        <p className="muted" style={{marginTop:12}}>Une nuit de concerts et de rythmes urbains. Découvrez les deux formules proposées.</p>
      </div>
    </section>
    <DemoCheckout initialPass={pass === 'premium' ? 'premium' : 'standard'} />
  </main>;
}
