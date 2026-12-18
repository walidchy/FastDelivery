"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { money, type Quote, type Shipping, type T } from "@/lib/shop";

export function Photo({id}:{id:number}) {
  return <div aria-hidden className="photo" style={{backgroundPosition:((id-1)%4)*100/3+"% "+Math.floor((id-1)/4)*100/3+"%"}}/>;
}

export function Drawer({title,close,children}:{title:string;close:()=>void;children:ReactNode}) {
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const el=dialog.current!;
    el.showModal();
    document.body.style.overflow="hidden";
    return ()=>{el.close(); document.body.style.overflow="";};
  },[]);
  return <dialog ref={dialog} aria-label={title} onCancel={close} onClick={e=>{if(e.target===dialog.current)close();}}>
    <div className="draw">
      <div className="spread drawhead"><h2>{title}</h2><button aria-label="Fermer / Close" onClick={close}><X/></button></div>
      {children}
    </div>
  </dialog>;
}
export function Address({value,change,t}:{value:Shipping;change:(s:Shipping)=>void;t:T}) {
  return <>
    <label>{t("Ville","City")}<input required autoComplete="address-level2" maxLength={60} value={value.city} placeholder="Rabat" onChange={e=>change({...value,city:e.target.value})}/></label>
    <label>{t("Adresse de livraison","Delivery address")}<input required maxLength={160} autoComplete="street-address" value={value.address} onChange={e=>change({...value,address:e.target.value})}/></label>
    <label>{t("Téléphone","Phone")}<input required autoComplete="tel" type="tel" pattern="[+0-9 ]{9,18}" placeholder="+212 6…" value={value.phone} onChange={e=>change({...value,phone:e.target.value})}/></label>
  </>;
}
export function Totals({q,t}:{q:Quote;t:T}) {
  return <div className="totals">
    <div>{t("Sous-total TTC","Subtotal incl. VAT")}<b>{money(q.subtotal)}</b></div>
    {q.tierSaving>0&&<div>{t("Remise client","Tier savings")}<b>− {money(q.tierSaving)}</b></div>}
    {q.saving>0&&<div className="green">{q.promo==="P5"?t("Première commande −15 %","First order −15%"):"Promo "+q.promo}<b>− {money(q.saving)}</b></div>}
    {q.redeemed>0&&<div>{t("Fidélité","Rewards")}<b>− {money(q.redeemed/2)}</b></div>}
    <div>{t("Livraison","Delivery")}<b>{q.shipping?money(q.shipping):t("Offerte","Free")}</b></div>
    <div><strong>Total</strong><strong>{money(q.total)}</strong></div>
    <small>{t("Dont TVA","VAT included")} {money(q.vat)} · +{q.earned} points</small>
  </div>;
}
