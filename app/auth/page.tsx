'use client';
import {createAuthClient} from '@neon/auth/next';
import {useState} from 'react';
const client=createAuthClient();
type Mode='login'|'signup'|'otp';
function failure(e:unknown,mode:Mode){
  const v=e&&typeof e==='object'?e as Record<string,unknown>:{};
  const nested=v.error&&typeof v.error==='object'?v.error as Record<string,unknown>:{};
  const status=Number(v.status??v.statusCode??nested.status??nested.statusCode??0);
  const detail=[v.code,v.message,nested.code,nested.message].map(String).join(' ').toUpperCase();
  if(status===429||/RATE.LIMIT|TOO MANY/.test(detail))return 'Trop de tentatives. Réessaie dans quelques minutes.';
  if(/INVALID.ORIGIN|UNTRUSTED.ORIGIN|FORBIDDEN.ORIGIN/.test(detail))return 'Adresse du site non autorisée. Utilise entra-ten.vercel.app.';
  if(mode==='otp'&&/INVALID.*OTP|OTP.*INVALID|EXPIRED|INVALID.*CODE/.test(detail))return 'Code incorrect ou expiré. Demande un nouveau code.';
  if(mode==='signup'&&/ALREADY|EXISTS/.test(detail))return 'Un compte existe déjà. Connecte-toi.';
  if(status===401||/INVALID_EMAIL_OR_PASSWORD|INVALID_PASSWORD|INVALID_CREDENTIAL|INVALID EMAIL OR PASSWORD|USER_NOT_FOUND|UNAUTHORIZED/.test(detail))return mode==='otp'?'Code incorrect ou expiré.':'Adresse e-mail ou mot de passe incorrect. Essaie la connexion par code e-mail.';
  if(/EMAIL_NOT_VERIFIED/.test(detail))return 'Vérifie ton adresse e-mail avant de te connecter.';
  if(status>=500||/FAILED TO FETCH|NETWORK|TIMEOUT/.test(detail))return 'Le service de connexion ne répond pas. Réessaie dans un instant.';
  return mode==='otp'?'Impossible de poursuivre avec ce code. Vérifie ton e-mail ou réessaie.':mode==='signup'?'Impossible de créer le compte. Vérifie les informations.':'Connexion non aboutie. Vérifie tes identifiants ou utilise un code e-mail.';
}
export default function AuthPage(){
  const [mode,setMode]=useState<Mode>('login'),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false),[email,setEmail]=useState(''),[sent,setSent]=useState(false);
  function change(next:Mode){setMode(next);setMsg('');setSent(false);}
  return <main className="wrap"><section className="panel narrow">
    <h1>{mode==='signup'?'Créer mon compte':mode==='otp'?'Connexion par e-mail':'Bon retour'}</h1>
    <p className="muted">{mode==='otp'?'Reçois un code de connexion sans mot de passe.':'Votre espace organisateur Entra.'}</p>
    <form className="form" onSubmit={async e=>{
      e.preventDefault();if(busy)return;setBusy(true);setMsg('');
      const d=new FormData(e.currentTarget);const address=email.trim().toLowerCase();
      try{
        if(mode==='otp'&&!sent){
          const r=await client.emailOtp.sendVerificationOtp({email:address,type:'sign-in'});
          if(r.error){setMsg(failure(r.error,mode));return;}
          setSent(true);setMsg('Si le service a envoyé un code, vérifie ta boîte e-mail et les indésirables.');return;
        }
        const r=mode==='otp'?await client.signIn.emailOtp({email:address,otp:String(d.get('otp')).trim()}):mode==='signup'?await client.signUp.email({email:address,password:String(d.get('password')),name:String(d.get('name')).trim()}):await client.signIn.email({email:address,password:String(d.get('password'))});
        if(r.error){setMsg(failure(r.error,mode));return;}
        // Full navigation lets the server read the newly issued session cookie.
        window.location.assign('/organizer');
      }catch(err){setMsg(failure(err,mode));}finally{setBusy(false);}
    }}>
      {mode==='signup'&&<label>Nom<input required name="name" autoComplete="name"/></label>}
      <label>Adresse e-mail<input required type="email" name="email" autoComplete="email" value={email} readOnly={mode==='otp'&&sent} onChange={e=>setEmail(e.target.value)}/></label>
      {mode!=='otp'&&<label>Mot de passe<input required minLength={mode==='signup'?8:undefined} type="password" name="password" autoComplete={mode==='signup'?'new-password':'current-password'}/></label>}
      {mode==='otp'&&sent&&<label>Code de connexion<input name="otp" required inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6}/></label>}
      <button disabled={busy}>{busy?'Patientez…':mode==='signup'?'Créer mon compte':mode==='otp'?(sent?'Valider le code':'Envoyer un code'):'Se connecter'}</button>
      {msg&&<p role="status">{msg}</p>}
    </form>
    <div className="stack" style={{marginTop:18}}>
      {mode==='login'&&<button className="outline" disabled={busy} onClick={()=>change('otp')}>Se connecter avec un code e-mail</button>}
      {mode==='otp'&&sent&&<button className="outline" disabled={busy} onClick={()=>{setSent(false);setMsg('')}}>Demander un nouveau code</button>}
      <button className="outline" disabled={busy} onClick={()=>change(mode==='login'?'signup':'login')}>{mode==='login'?'Créer un compte':'Revenir à la connexion'}</button>
    </div>
  </section></main>
}
