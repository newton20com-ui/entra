'use client';import {createAuthClient} from '@neon/auth/next';import {useState} from 'react';import {useRouter} from 'next/navigation';
const client=createAuthClient();
export function SignOut(){const r=useRouter();return <button className="outline" onClick={async()=>{await client.signOut();r.replace('/');r.refresh()}}>Déconnexion</button>}
import type {CreateEventResult} from './actions';
export function OrganizerForm({action}:{action:(f:FormData)=>Promise<CreateEventResult>}){
 const [error,setError]=useState(''),[busy,setBusy]=useState(false),[published,setPublished]=useState('');
 const router=useRouter();
 const today=new Date().toISOString().slice(0,10);
 return <form className="form" onSubmit={async e=>{
   e.preventDefault();if(busy)return;
   const form=e.currentTarget;
   const data=new FormData(form);
   setError('');setPublished('');
   const date=String(data.get('date')??''),time=String(data.get('time')??'');
   const start=new Date(date+'T'+time+':00Z').getTime();
   if(!Number.isFinite(start)||start<=Date.now()){
    setError("Choisissez une date et une heure futures (heure du Burkina Faso, UTC+0).");return;
   }
   setBusy(true);
   try{
    const result=await action(data);
    if(!result.ok){setError(result.message);return;}
    setPublished(result.slug);
    form.reset();
    router.refresh();
   }catch{setError("Impossible de joindre le serveur. Vos informations sont conservées. Réessayez.");}
   finally{setBusy(false)}
 }}>
  <fieldset disabled={busy} style={{border:0,padding:0,margin:0,minWidth:0,display:'grid',gap:16}}>
   <label>Nom de l'organisateur<input name="name" required minLength={2} maxLength={120}/></label>
   <label>Titre<input name="title" required minLength={3} maxLength={160}/></label>
   <label>Description<textarea name="description" maxLength={5000}/></label>
   <label>Ville<input name="city" required minLength={2} maxLength={100}/></label>
   <label>Lieu<input name="venue" maxLength={200}/></label>
   <label>Date de début<input type="date" name="date" min={today} required/></label>
   <label>Heure de début<input type="time" name="time" required step={60}/><span className="muted" style={{fontWeight:400}}>Heure du Burkina Faso (UTC+0).</span></label>
   <label>Nombre de places<input type="number" name="capacity" min={1} max={10000} step={1} defaultValue={100} required/></label>
  </fieldset>
  {error&&<p className="error" role="alert">{error}</p>}
  {published&&<div role="status" style={{padding:12,border:'1px solid var(--line)',borderRadius:8}}><p>Événement publié avec succès.</p><a className="quiet-link" href={'/e/'+published}>Voir mon événement →</a></div>}
  <button disabled={busy}>{busy?'Publication…':'Publier gratuitement'}</button>
 </form>
}
export function CheckIn({eventId}:{eventId:string}){const [msg,setMsg]=useState(''),[busy,setBusy]=useState(false);return <form className="form" onSubmit={async e=>{e.preventDefault();setBusy(true);try{const f=new FormData(e.currentTarget);const res=await fetch('/api/check-in',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({eventId,token:f.get('token')})});const data=await res.json();setMsg(data.message||'Erreur de validation')}catch{setMsg('Réseau indisponible')}finally{setBusy(false)}}}><label>Code du billet<input name="token" required placeholder="Code affiché sous le QR"/></label><button disabled={busy}>Valider l'entrée</button><p role="status">{msg}</p></form>}
