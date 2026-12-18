"use client";
import { useState } from "react";
import { ArrowRight, Download, PackageOpen, RefreshCw } from "lucide-react";
import { money,ref,status,type Order,type Product,type T } from "@/lib/shop";

function exportRows(orders:Order[]) {
  const rows=orders.map(o=>[ref(o.id),o.created_at,o.state,o.details.method,o.details.mode,
    o.details.quote.subtotal,o.details.quote.shipping,o.details.quote.total,
    ["RETOURNEE","ANNULEE"].includes(o.state)?0:o.details.quote.total].join(","));
  const blob=new Blob([["Reference,Date,Status,Payment,Delivery,Subtotal,Shipping,Total,NetMAD",...rows].join("\r\n")],{type:"text/csv"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="fastdelivery-orders.csv";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

type Props={orders:Order[];products:Product[];jump:(id:string)=>void;t:T;refresh:()=>Promise<void>;summary:boolean};
export function Operations({orders,products,jump,t,refresh,summary}:Props){
  const [stage,filter]=useState("");
  const [term,search]=useState("");
  const [from,start]=useState("");
  const [to,end]=useState("");
  const [page,show]=useState(0);
  const [oldest,sort]=useState(false);
  const rows=orders.filter(o=>{
    const day=new Date(o.created_at).toLocaleDateString("sv-SE");
    return (!stage||stage===o.state)&&(!from||from<=day)&&(!to||day<=to)&&
      [ref(o.id),o.details.name,o.details.shipping.city,o.details.email].join(" ").toLowerCase().includes(term.toLowerCase());
  });
  if(oldest)rows.reverse();
  const effective=Math.min(page,Math.max(0,Math.ceil(rows.length/8)-1));
  const paid=rows.filter(o=>!["ANNULEE","RETOURNEE"].includes(o.state));
  const revenue=paid.reduce((sum,o)=>sum+Math.round(o.details.quote.total*100),0)/100;
  const states=["PAYEE","PREPAREE","EXPEDIEE","LIVREE","ANNULEE","RETOURNEE"];
  return <div className="stack">
    <div className="spread"><h2>{summary?t("Bilan des ventes","Sales summary"):t("Gestion des commandes","Order management")}</h2>
      <div className="rowbuttons"><button aria-label="Refresh" onClick={refresh}><RefreshCw size={18}/></button>
        <button className="secondary" disabled={!rows.length} onClick={()=>exportRows(rows)}><Download size={16}/> CSV</button></div>
    </div>
    <div className="opsfilters">
      <label>{t("Recherche","Search")}<input type="search" placeholder={t("Client, ville, référence","Customer, city, order")} value={term} onChange={e=>{search(e.target.value);show(0);}}/></label>
      <label>{t("Statut","Status")}<select value={stage} onChange={e=>{filter(e.target.value);show(0);}}>
        <option value="">{t("Tous","All")}</option>{states.map(s=><option key={s} value={s}>{status(s,t)}</option>)}
      </select></label>
      <label>{t("Du","From")}<input type="date" value={from} max={to} onChange={e=>{start(e.target.value);show(0);}}/></label>
      <label>{t("Au","To")}<input type="date" value={to} min={from} onChange={e=>{end(e.target.value);show(0);}}/></label>
    </div>
    <div className="kpis">
      {[[t("Commandes","Orders"),rows.length],[t("Encaissements nets","Net receipts"),money(revenue)],
      [t("Panier moyen","Average order"),money(paid.length?revenue/paid.length:0)],
      [t("À préparer","Awaiting packing"),rows.filter(o=>o.state==="PAYEE").length]].map(([k,v])=>
      <div key={k}><small>{k}</small><strong>{v}</strong></div>)}
    </div>
    {summary?<div className="stack">
      <p>{t("Montants simulés, livraison incluse, commandes annulées et retournées exclues des encaissements et du panier moyen.","Simulated totals include delivery. Cancelled and returned orders are excluded from net receipts and average order value.")}</p>
      {states.map(s=>{
        const n=rows.filter(o=>o.state===s).length;
        return <div key={s} className="bar"><b>{status(s,t)}</b><progress max={rows.length||1} value={n}/><b>{n}</b></div>;
      })}
      <h3>{t("Stock actuel, toutes catégories","Current stock, all categories")}</h3>
      <p>{products.reduce((a,p)=>a+p.available,0)} {t("unités disponibles","units available")} · {products.filter(p=>!p.available).length} {t("références épuisées","sold-out products")}</p>
    </div>:<>
      <button className="link" onClick={()=>sort(!oldest)}>{oldest?t("Plus anciennes ↑","Oldest first ↑"):t("Plus récentes ↓","Newest first ↓")}</button>
      {!rows.length&&<div className="empty"><PackageOpen/>{t("Aucune commande trouvée.","No orders found.")}</div>}
      <div className="opstable">
        {rows.slice(effective*8,effective*8+8).map(o=><button key={o.id} onClick={()=>jump(o.id)}>
          <span><b>{ref(o.id)}</b><small>{new Date(o.created_at).toLocaleDateString(t("fr-FR","en-GB"))}</small></span>
          <span>{o.details.name}<small>{o.details.shipping.city}</small></span>
          <span className="tag" data-step={o.state}>{status(o.state,t)}</span>
          <b>{money(o.details.quote.total)}</b><ArrowRight size={18}/>
        </button>)}
      </div>
      {rows.length>8&&<div className="spread">
        <button disabled={!effective} onClick={()=>show(effective-1)}>← {t("Précédent","Previous")}</button>
        <b>{effective+1} / {Math.ceil(rows.length/8)}</b>
        <button disabled={(effective+1)*8>=rows.length} onClick={()=>show(effective+1)}>{t("Suivant","Next")} →</button>
      </div>}
    </>}
  </div>;
}
