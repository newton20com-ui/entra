'use client';
import {createAuthClient} from '@neon/auth/next';
import {useState} from 'react';
const client=createAuthClient();
type Mode='login'|'signup';
function failure(e:unknown,mode:Mode){
  const v=e&&typeof e==='object'?e as Record<string,unknown>:{};
  const nested=v.error&&typeof v.error==='object'?v.error as Record<string,unknown>:{};
  const status=Number(v.status??v.statusCode??nested.status??nested.statusCode??0);
  const detail=[v.code,v.message,nested.code,nested.message].map(String).join(' ').toUpperCase();
  if(status===429||/RATE.LIMIT|TOO MANY/.test(detail))return 'Trop de tentatives. Réessaie dans quelques minutes.';
  if(/INVALID.ORIGIN|UNTRUSTED.ORIGIN|FORBIDDEN.ORIGIN/.test(detail))return 'Adresse du site non autorisée. Utilise entra-ten.vercel.app.';
  if(mode==='signup'&&/ALREADY|EXISTS/.test(detail))return 'Un compte existe déjà. Connecte-toi.';
  if(status===401||/INVALID_EMAIL_OR_PASSWORD|INVALID_PASSWORD|INVALID_CREDENTIAL|INVALID EMAIL OR PASSWORD|USER_NOT_FOUND|UNAUTHORIZED/.test(detail))return 'Adresse e-mail ou mot de passe incorrect.';
  if(/EMAIL_NOT_VERIFIED/.test(detail))return 'La connexion est bloquée par la configuration du compte. Contacte le support.';
  if(status>=500||/FAILED TO FETCH|NETWORK|TIMEOUT/.test(detail))return 'Le service de connexion ne répond pas. Réessaie dans un instant.';
  return mode==='signup'?'Impossible de créer le compte. Vérifie les informations.':'Connexion non aboutie. Vérifie tes identifiants et réessaie.';
}
export default function AuthPage(){
  const [mode,setMode]=useState<Mode>('login'),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
  return <main className="wrap"><section className="panel narrow">
    <h1>{mode==='signup'?'Créer mon compte':'Bon retour'}</h1>
    <p className="muted">Votre espace organisateur Entra.</p>
    <form className="form" onSubmit={async e=>{
      e.preventDefault();if(busy)return;setBusy(true);setMsg('');
      const d=new FormData(e.currentTarget);const email=String(d.get('email')).trim().toLowerCase();const password=String(d.get('password'));
      try{
        const r=mode==='signup'?await client.signUp.email({email,password,name:String(d.get('name')).trim()}):await client.signIn.email({email,password});
        if(r.error){setMsg(failure(r.error,mode));return;}
        window.location.assign('/organizer');
      }catch(err){setMsg(failure(err,mode));}finally{setBusy(false);}
    }}>
      {mode==='signup'&&<label>Nom<input required name="name" autoComplete="name"/></label>}
      <label>Adresse e-mail<input required type="email" name="email" autoComplete="email"/></label>
      <label>Mot de passe<input required minLength={mode==='signup'?8:undefined} type="password" name="password" autoComplete={mode==='signup'?'new-password':'current-password'}/></label>
      <button disabled={busy}>{busy?'Patientez…':mode==='signup'?'Créer mon compte':'Se connecter'}</button>
      {msg&&<p role="status">{msg}</p>}
    </form>
    <div className="stack" style={{marginTop:18}}>
      <button className="outline" disabled={busy} onClick={()=>{setMode(mode==='login'?'signup':'login');setMsg('')}}>{mode==='login'?'Créer un compte':'Revenir à la connexion'}</button>
    </div>
  </section></main>
}
