'use client';

import { useEffect, useState } from 'react';

type Pass = 'standard' | 'premium';
const prices = {standard:5000, premium:10000};
const labels = {standard:'Standard', premium:'Premium'};
const money = (n:number) => n.toLocaleString('fr-FR') + ' FCFA';

export default function DemoCheckout({initialPass}:{initialPass:Pass}) {
  const [pass,setPass] = useState<Pass>(initialPass);
  const [quantity,setQuantity] = useState(1);
  const [preview,setPreview] = useState('');
  const [fileName,setFileName] = useState('');
  const [error,setError] = useState('');
  const [reviewed,setReviewed] = useState(false);
  useEffect(() => () => {if(preview) URL.revokeObjectURL(preview)}, [preview]);
  function reset() {setReviewed(false)}
  return <section className="panel" style={{marginTop:24, padding:'clamp(16px,4vw,32px)',maxWidth:700,marginInline:'auto'}}>
    <h2>Choisissez vos billets</h2>
    <form onSubmit={e=>{e.preventDefault();if(preview && !error) setReviewed(true)}} style={{display:'grid',gap:20,marginTop:20}}>
      <fieldset style={{border:0,padding:0,margin:0,minWidth:0}}>
        <legend style={{fontWeight:700,marginBottom:10}}>Type de billet</legend>
        {(['standard','premium'] as const).map(p=><label key={p} style={{display:'flex',alignItems:'center',gap:12,padding:14,border:'1px solid '+(pass===p?'var(--accent)':'var(--line)'),borderRadius:10,marginBottom:8,cursor:'pointer'}}>
          <input type="radio" name="pass" checked={pass===p} onChange={()=>{setPass(p);reset()}}/>
          <span style={{flex:1}}><strong>{labels[p]}</strong><br/><small>{p==='standard'?'Accès général':'Accès prioritaire et espace lounge'}</small></span><strong>{money(prices[p])}</strong>
        </label>)}
      </fieldset>
      <label style={{display:'grid',gap:8,fontWeight:700}}>Nombre de billets<select value={quantity} onChange={e=>{setQuantity(Number(e.target.value));reset()}} style={{padding:12,border:'1px solid var(--line)',borderRadius:8}}>{[1,2,3,4,5,6].map(n=><option key={n}>{n}</option>)}</select></label>
      <div style={{display:'flex',justifyContent:'space-between',gap:12,borderTop:'1px solid var(--line)',paddingTop:16}}><strong>Total indicatif</strong><strong>{money(prices[pass]*quantity)}</strong></div>
      <div style={{borderTop:'1px solid var(--line)',paddingTop:16,display:'grid',gap:10}}>
        <h3>Justificatif de paiement</h3>
        <p className="muted">Ajoutez une image de test (JPG, PNG ou WebP, 5 Mo maximum). Aucun paiement ni transfert de fichier : utilisez un justificatif d'exemple sans données personnelles.</p>
        <label style={{display:'grid',gap:8,fontWeight:700}}>Image du justificatif
          <input type="file" accept="image/jpeg,image/png,image/webp" style={{width:'100%',minWidth:0}} onChange={e=>{
            const f=e.target.files?.[0];setPreview('');setFileName('');setError('');reset();
            if(!f)return;
            if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>5*1024*1024||!f.size){setError('Choisissez une image JPG, PNG ou WebP de moins de 5 Mo.');e.target.value='';return}
            setFileName(f.name);setPreview(URL.createObjectURL(f));
          }}/>
        </label>
        {error&&<p role="alert" style={{color:'#a62f1e'}}>{error}</p>}
        {preview&&<div style={{border:'1px solid var(--line)',borderRadius:8,padding:12}}><img src={preview} alt="Aperçu du justificatif sélectionné" onError={()=>{setError('Cette image ne peut pas être ouverte.');setPreview('');setFileName('');reset()}} style={{display:'block',maxWidth:'100%',maxHeight:200,objectFit:'contain',margin:'auto'}}/><p className="muted" style={{marginTop:8,wordBreak:'break-word'}}>{fileName}</p></div>}
      </div>
      <button type="submit" disabled={!preview||!!error}>Continuer</button>
      {reviewed&&<div role="status" style={{background:'#e9ddf7',padding:16,borderRadius:10}}><strong>✓ Justificatif prêt pour vérification</strong><p>{quantity} × {labels[pass]} · {money(prices[pass]*quantity)}</p><p className="muted">Aperçu terminé. Aucun fichier envoyé, aucun paiement validé et aucun billet émis.</p><button type="button" className="outline" onClick={()=>setReviewed(false)} style={{marginTop:10}}>Modifier</button></div>}
    </form>
  </section>;
}
