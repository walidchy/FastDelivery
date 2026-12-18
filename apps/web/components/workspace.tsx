"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, CircleCheck, LogOut, Package, Printer, RefreshCw } from "lucide-react";
import { api, explain, label, money, ref, status, type Account, type Order, type Product, type T } from "@/lib/shop";
import { Address, Photo, Totals } from "./store-ui";
import { Operations } from "./operations";

type Props={profile:Account;products:Product[];t:T;focus:string;select:(id:string)=>void;refresh:()=>Promise<void>;logout:()=>void};
const next:Record<string,string>={PAYEE:"PREPAREE",PREPAREE:"EXPEDIEE",EXPEDIEE:"LIVREE"};
const kinds=["RETARD","PRODUIT_ENDOMMAGE","MAUVAIS_PRODUIT","LIVRAISON_ECHOUEE","PAIEMENT"];
const steps:Record<string,string>={OUVERTE:"EN_COURS",EN_COURS:"RESOLUE",RESOLUE:"FERMEE"};

export default function Workspace({profile,products,t,focus,select,refresh,logout}:Props) {
  const {user,orders,rate}=profile;
  const [tab,setTab]=useState("orders");
  const [filter,setFilter]=useState("");
  const [shipping,setShipping]=useState({address:user.address,phone:user.phone,city:user.city});
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState("");
  const [error,setError]=useState("");
  const [kind,setKind]=useState("");
  const [message,setMessage]=useState("");
  const [openedAt]=useState(()=>Date.now());
  const order=orders.find(o=>o.id===focus);
  const jump=(id:string)=>{select(id);setNotice("");setError("");setKind("");setMessage("");};
  const submit=async (path:string,body:unknown)=>{
    setBusy(true); setError(""); setNotice("");
    try {
      await api(path,body); await refresh();setNotice(t("Enregistré","Saved"));setKind("");setMessage("");
    }catch(err){setError(explain(err,t));}
    finally{setBusy(false);}
  };
  const act=(action:string,ticket?:number,reply=message)=>{
    if (["ANNULEE","RETOURNEE","EXPEDIEE","LIVREE"].includes(action)&&
      !window.confirm(t("Confirmer cette opération ?","Confirm this action?")))return;
    submit("action",{id:focus,action,message:reply,ticket});
  };
  const meta=order?.details;
  const tabs=user.staff?[["orders",t("Commandes","Orders")],["stock","Stock"],["cases","Support"],["sales",t("Bilan","Summary")]]:
    [["orders",t("Commandes","Orders")],["profile",t("Profil","Profile")],["cases","Support"]];
  const date=(s:string)=>new Date(s).toLocaleString(t("fr-FR","en-GB"),{dateStyle:"medium",timeStyle:"short"});
  const orderRow=(o:Order)=><button key={o.id} className="box spread" onClick={()=>jump(o.id)}>
    <span><b>{ref(o.id)}</b><small>{date(o.created_at)}</small><small>{status(o.state,t)} · {o.details.shipping.city}</small></span>
    <strong>{money(o.details.quote.total)}</strong><ArrowRight size={16}/>
  </button>;
  return <div className={"stack workspace "+(user.staff&&!order?"operator":"")}>
    {error&&<p role="alert">{error}</p>}
    {notice&&<p role="status" className="green">{notice}</p>}
    {order&&meta ? <>
      <div className="spread noprint"><button className="link" onClick={()=>jump("")}><ArrowLeft size={17}/>{t("Retour","Back")}</button>
        <button className="link" onClick={()=>window.print()}><Printer size={17}/>{t("Facture PDF","PDF invoice")}</button>
      </div>
      <div className="invoice">
        <h2>FastDelivery · {ref(order.id)}</h2>
        <p>{date(order.created_at)} · {status(order.state,t)}</p>
        <p>{meta.name} · {meta.email}</p>
        <p>{meta.shipping.address}, {meta.shipping.city} · {meta.shipping.phone}</p>
        <p>{status(meta.mode,t)} · {meta.method} · {t("Paiement simulé","Simulated payment")}</p>
        {meta.quote.items.map(i=><div key={i.id} className="spread mini"><Photo id={i.id}/><span>{i.qty} × {label(i,t)}</span><b>{money(i.price*i.qty)}</b></div>)}
        <Totals q={meta.quote} t={t}/>
      </div>
      <div className="stack noprint">
        <div className="spread"><h3>{t("Suivi de commande","Order tracking")}</h3><button aria-label="Refresh" onClick={refresh}><RefreshCw size={17}/></button></div>
        {order.history.map((e,i)=><div className="spread" key={i}><CircleCheck size={17} color="#098260"/><b>{status(e.event,t)}</b><small>{date(e.at_time)}</small></div>)}
        {user.staff&&next[order.state]&&<button disabled={busy} className="primary" onClick={()=>act(next[order.state])}>{t("Passer à","Mark as")} · {status(next[order.state],t)}</button>}
        {["PAYEE","PREPAREE"].includes(order.state)&&<button disabled={busy} className="secondary" onClick={()=>act("ANNULEE")}>{t("Annuler et rembourser","Cancel and refund")}</button>}
        {order.tickets.map(ticket=><div key={ticket.id} className="box stack">
          <b>#{ticket.id} · {status(ticket.kind,t)} · {status(ticket.state,t)}</b><p>{ticket.body}</p>
          {ticket.reply&&<p>FastDelivery · {ticket.reply}</p>}
          {user.staff&&ticket.kind==="RETOUR"&&ticket.state==="OUVERTE"&&<>
            <button disabled={busy} className="primary" onClick={()=>act("RETOURNEE",ticket.id)}>{t("Valider, remettre en stock et rembourser","Approve, restock and refund")}</button>
            <button disabled={busy} onClick={()=>{const reason=prompt(t("Motif du refus","Rejection reason"));if(reason)act("REJETEE",ticket.id,reason);}}>{t("Refuser","Reject")}</button>
          </>}
          {user.staff&&ticket.kind!=="RETOUR"&&steps[ticket.state]&&<button disabled={busy} className="secondary" onClick={()=>{
            const reply=ticket.state==="EN_COURS"?prompt(t("Réponse au client","Reply to customer")):"";
            if(reply!==null)act(steps[ticket.state],ticket.id,reply);
          }}>{status(steps[ticket.state],t)}</button>}
        </div>)}
        {!user.staff&&<>
          {order.state==="LIVREE"&&order.delivered && new Date(order.delivered).getTime()+1209600000>=openedAt &&
          !meta.quote.items.some(i=>i.category==="ALIM")&&!order.tickets.some(s=>s.kind==="RETOUR"&&s.state==="OUVERTE")&&
          <button className="secondary" onClick={()=>setKind("RETOUR")}>{t("Retourner la commande","Return order")}</button>}
          <button className="link" onClick={()=>setKind(kinds[0])}>{t("Signaler un problème","Report an issue")}</button>
          {kind&&<form className="stack" onSubmit={e=>{e.preventDefault();act(kind);}}>
            {kind==="RETOUR"?<b>{t("Retour intégral","Full return")}</b>:<select aria-label="Type" value={kind} onChange={e=>setKind(e.target.value)}>{kinds.map(k=><option key={k} value={k}>{status(k,t)}</option>)}</select>}
            <textarea required maxLength={500} placeholder={t("Votre message","Your message")} value={message} onChange={e=>setMessage(e.target.value)}/>
            <button disabled={busy} className="primary">{t("Envoyer","Submit")}</button>
          </form>}
        </>}
      </div>
    </>:<>
      <div className="box">
        <div className="spread"><h3>{user.name}</h3><button aria-label={t("Déconnexion","Sign out")} onClick={logout}><LogOut size={19}/></button></div>
        <p>{user.email}</p>
        <b>{user.staff?t("Gestion des opérations","Operations manager"):({0:"STANDARD",3:"SILVER",7:"GOLD",10:"VIP"} as Record<number,string>)[rate]+" · "+user.points+" points"}</b>
      </div>
      <div className="pills">{tabs.map(([id,name])=><button className={tab===id?"chosen":""} onClick={()=>{setTab(id);setFilter("");setNotice("");}} key={id}>{name}</button>)}</div>
      {tab==="profile"&&<form className="stack" onSubmit={e=>{e.preventDefault();submit("profile",shipping);}}>
        <Address value={shipping} change={setShipping} t={t}/>
        <button disabled={busy} className="primary">{t("Enregistrer","Save")}</button></form>}
      {user.staff&&(tab==="orders"||tab==="sales")&&<Operations {...{products,orders,t,jump,refresh}} summary={tab==="sales"}/>}
      {!user.staff&&tab==="orders"&&<>
        <div className="spread"><input placeholder={t("Référence, ville ou statut","Reference, city or status")} value={filter} onChange={e=>setFilter(e.target.value)}/><button aria-label="Refresh" onClick={refresh}><RefreshCw size={18}/></button></div>
        {orders.filter(o=>(ref(o.id)+" "+o.details.shipping.city+" "+status(o.state,t)).toLowerCase().includes(filter.toLowerCase())).map(orderRow)}
        {!orders.length&&<p><Package/>{t("Aucune commande pour le moment.","No orders yet.")}</p>}
      </>}
      {tab==="cases"&&<>{!orders.some(o=>o.tickets.length)&&<p>{t("Aucune demande. Ouvrez une commande pour contacter le support.","No tickets. Open an order to contact support.")}</p>}
        {orders.flatMap(o=>o.tickets.map(c=><button className="box" key={c.id} onClick={()=>jump(o.id)}>#{c.id} · {status(c.kind,t)} · {status(c.state,t)}<small>{ref(o.id)} · {c.body}</small></button>))}</>}
      {tab==="stock"&&<div className="stockgrid">{products.map(p=><form key={[p.id,p.price,p.available].join("-")} className="box stack" onSubmit={e=>{
        e.preventDefault();const fields=new FormData(e.currentTarget);
        submit("inventory",{id:p.id,available:Number(fields.get("stock")),price:Number(fields.get("price")),previous:p.available,oldPrice:p.price});
      }}>
        <div className="spread mini"><Photo id={p.id}/><b>{label(p,t)}</b></div>
        <div className="spread"><label>{t("Prix TTC","Price")}<input required name="price" min={1} max={100000} step=".01" type="number" defaultValue={p.price}/></label>
        <label>{t("Disponible","Available")}<input required name="stock" min={0} max={100000} type="number" defaultValue={p.available}/></label></div>
        <button className="secondary" disabled={busy}>{t("Enregistrer","Save")}</button>
      </form>)}</div>}
    </>}
  </div>;
}
