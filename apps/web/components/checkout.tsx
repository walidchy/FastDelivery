"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { api, explain, money, type Account, type Cart, type Quote, type T } from "@/lib/shop";
import { Address, Totals } from "./store-ui";

export default function Checkout({cart,profile,t,done,back}:{cart:Cart;profile:Account;t:T;done:(id:string)=>void;back:()=>void}) {
  const {user}=profile;
  const [shipping,setShipping]=useState({city:user.city,address:user.address,phone:user.phone});
  const [mode,setMode]=useState("STANDARD");
  const [method,setMethod]=useState("CARTE");
  const [points,setPoints]=useState(0);
  const [review,setReview]=useState(false);
  const [id]=useState(()=>crypto.randomUUID());
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const basket={items:cart,mode,city:shipping.city,points};
  const quote=useQuery({queryKey:["price",user.id,basket],queryFn:()=>api<Quote>("quote",basket),retry:false,refetchOnWindowFocus:false});
  const q=quote.data;
  return <form className="stack" onSubmit={async e=>{
    e.preventDefault();
    if(!review){setReview(true);return;}
    if(!q||busy)return;
    setBusy(true);setError("");
    try {
      await api("checkout",{id,basket,shipping,method,total:q.total});
      done(id);
    }catch(err){setError(explain(err,t));setBusy(false);setReview(false);quote.refetch();}
  }}>
    <button type="button" className="link" disabled={busy} onClick={()=>review?setReview(false):back()}><ArrowLeft size={16}/>{review?t("Modifier","Edit"):t("Panier","Cart")}</button>
    <h3>{review?t("2. Vérification et paiement","2. Review and payment"):t("1. Livraison","1. Delivery")}</h3>
    {review ? <>
      <p>{shipping.address}, {shipping.city} · {shipping.phone}</p>
      <p>{mode} · {method}</p>
      {q?.items.map(i=><div className="spread" key={i.id}>{i.qty} × {i.name}<b>{money(i.qty*i.price)}</b></div>)}
    </>:<>
      <Address value={shipping} change={setShipping} t={t}/>
      <label>{t("Mode de livraison","Delivery method")}<select value={mode} onChange={e=>setMode(e.target.value)}>
        <option value="STANDARD">Standard · {t("Offerte dès 500 MAD","Free from 500 MAD")}</option>
        <option value="EXPRESS">Express · 70 MAD</option>
        <option value="POINT_RELAIS">{t("Point relais","Pickup")} · 20 MAD</option>
      </select></label>
      {mode==="POINT_RELAIS"&&<p>{t("Retrait au comptoir FastDelivery du centre-ville (simulation).","Pickup at the downtown FastDelivery desk (simulation).")}</p>}
      {user.points>=100&&<label>{t("Points à utiliser","Redeem points")} · {user.points} {t("disponibles","available")}<input type="number" step="100" min="0" max={user.points} value={points} onChange={e=>setPoints(Number(e.target.value))}/></label>}
      <label>{t("Paiement simulé","Simulated payment")}<select value={method} onChange={e=>setMethod(e.target.value)}>
        <option value="CARTE">{t("Carte bancaire","Bank card")}</option><option value="PAYPAL">PayPal</option>
      </select></label>
    </>}
    {q&&<Totals q={q} t={t}/>}
    {quote.isFetching&&<p>{t("Calcul en cours…","Calculating…")}</p>}
    {(quote.error||error)&&<p role="alert">{quote.error?explain(quote.error,t):error}</p>}
    <small><ShieldCheck size={16}/>{t("Démonstration. Aucun débit réel.","Demo only. No real charges.")}</small>
    <button disabled={!q||busy||quote.isFetching||!!quote.error} className="primary">{busy?"…":review?t("Confirmer et payer","Confirm and pay"):t("Vérifier la commande","Review order")}</button>
  </form>;
}
