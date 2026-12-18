"use client";

import Image from "next/image";
import Link from "next/link";
import { useState,useEffect,useRef } from "react";
import { QueryClient,QueryClientProvider,useQuery } from "@tanstack/react-query";
import { ArrowRight,ChevronDown,Check,Globe2,Heart,Headphones,Minus,Moon,PackageCheck,Plus,RefreshCw,Search,ShoppingBag,ShoppingCart,Sun,Trash2,Truck,UserRound,X,ShieldCheck,RotateCcw,LayoutGrid } from "lucide-react";
import { account,api,groups,titles,english,money,label,descriptions,explain,ref,type Cart,type Product,type T } from "@/lib/shop";
import { Drawer,Photo } from "@/components/store-ui";
import Checkout from "@/components/checkout";
import Workspace from "@/components/workspace";
import "./store.css";

type Panel="cart"|"product"|"auth"|"checkout"|"account"|"help"|"success"|"";
const slides=[
  ["Vos essentiels,","livrés chez vous.","Everyday essentials,","at your door."],
  ["Première commande,","15 % de remise.","Your first order,","15% off."],
  ["Du panier","à votre porte.","From your basket","to your doorstep."]
];
function read<T,>(key:string,fallback:T):T{
  try{return JSON.parse(localStorage.getItem("fd-"+key) || "null")??fallback;}catch{return fallback;}
}
export default function Home(){
  const [client]=useState(()=>new QueryClient());
  return <QueryClientProvider client={client}><Store/></QueryClientProvider>;
}
function Store(){
  const [en,language]=useState(false);
  const [dark,theme]=useState(false);
  const t:T=(fr,eng)=>en?eng:fr;
  const [cart,setCart]=useState<Cart>({});
  const [favorites,save]=useState<number[]>([]);
  const [panel,open]=useState<Panel>("");
  const [active,activate]=useState<Product>();
  const [slide,show]=useState(0);
  const [group,choose]=useState(0);
  const [all,expand]=useState(false);
  const [saved,onlySaved]=useState(false);
  const [search,query]=useState("");
  const [sort,order]=useState("");
  const [budget,limit]=useState("");
  const [focus,select]=useState("");
  const [signup,register]=useState(false);
  const [resume,resuming]=useState(false);
  const [busy,wait]=useState(false);
  const [error,fail]=useState("");
  const [toast,notify]=useState("");
  const section=useRef<HTMLElement>(null);
  const products=useQuery({queryKey:["products"],queryFn:()=>api<Product[]>("products"),retry:1});
  const profile=useQuery({queryKey:["account"],queryFn:account,retry:false,refetchInterval:panel==="account"?15000:false});
  const person=profile.isError?undefined:profile.data?.user;
  const data=products.data||[];
  const categories=en?english:titles;
  const count=Object.values(cart).reduce((a,b)=>a+b,0);
  const items=data.filter(p=>cart[p.id]);
  const sum=items.reduce((a,p)=>a+Math.round(p.price*100)*cart[p.id],0)/100;
  const normalized=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const list=data.filter(p=>(!group||p.category===groups[group])&&(!saved||favorites.includes(p.id))&&
    (!budget||p.price<=Number(budget))&&normalized(label(p,t)+" "+categories[groups.indexOf(p.category)]).includes(normalized(search.trim())));
  if(sort)list.sort((a,b)=>sort==="asc"?a.price-b.price:b.price-a.price);
  function persist(key:string,value:unknown){localStorage.setItem("fd-"+key,JSON.stringify(value));}
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>{
      setCart(read("cart",{}));save(read("favorites",[]));language(read("en",false));theme(read("dark",false));
    });
    return ()=>cancelAnimationFrame(frame);
  },[]);
  useEffect(()=>{document.documentElement.lang=en?"en":"fr";},[en]);
  useEffect(()=>{if(toast){const timer=setTimeout(()=>notify(""),2600);return ()=>clearTimeout(timer);}},[toast]);
  function catalog(id=0,fav=false,term=""){
    choose(id);onlySaved(fav);query(term);expand(true);order("");limit("");open("");
    requestAnimationFrame(()=>section.current?.scrollIntoView({block:"start"}));
  }
  function home(){open("");choose(0);query("");expand(false);onlySaved(false);limit("");order("");window.scrollTo(0,0);}
  function change(p:Product,number:number){
    if(number>Math.min(20,p.available))return;
    const updated={...cart};
    if(number<=0)delete updated[p.id];else updated[p.id]=number;
    setCart(updated);persist("cart",updated);
  }
  function add(p:Product){change(p,(cart[p.id]||0)+1);if(panel)open("cart");else notify(t("Ajouté au panier","Added to cart"));}
  function favorite(p:Product){
    const ids=favorites.includes(p.id)?favorites.filter(id=>id!==p.id):[...favorites,p.id];
    save(ids);persist("favorites",ids);
  }
  function accountPanel(checkout=false){
    fail("");select("");register(false);resuming(checkout);
    open(person?checkout?"checkout":"account":"auth");
    if(person)profile.refetch();
  }
  const refresh=async()=>{await Promise.all([profile.refetch(),products.refetch()]);};
  const title={cart:t("Mon panier","Shopping cart")+" ("+count+")",product:t("Détails du produit","Product details"),auth:signup?t("Créer un compte","Create account"):t("Connexion","Sign in"),
    account:person?.staff?t("Espace équipe","Staff workspace"):t("Mon compte","My account"),checkout:t("Finaliser la commande","Checkout"),help:t("Aide & livraison","Help & delivery"),success:t("Commande confirmée","Order confirmed"),"":""};
  const canAdd=(p:Product)=>(cart[p.id]||0)<Math.min(20,p.available);
  const hero=slides[slide];
  const favoriteButton=(p:Product)=><button className="heart" aria-label={t("Favori","Favorite")+" "+label(p,t)} aria-pressed={favorites.includes(p.id)} onClick={()=>favorite(p)}><Heart size={19} fill={favorites.includes(p.id)?"currentColor":"none"}/></button>;
  return <div className="shop" data-theme={dark?"dark":"light"}>
    <div className="ribbon"><div className="frame spread">
      <span><Truck size={15}/>{t("Livraison standard offerte dès 500 MAD","Free standard shipping from 500 MAD")}</span>
      <div className="tools">
        <button onClick={()=>accountPanel()}><PackageCheck size={15}/>{t("Suivre ma commande","Track my order")}</button>
        <button onClick={()=>open("help")}>{t("Aide","Help")}</button>
        <button onClick={()=>{language(!en);persist("en",!en);}}><Globe2 size={14}/>{en?"FR":"EN"}</button>
        <button aria-label={t("Thème","Theme")} onClick={()=>{theme(!dark);persist("dark",!dark);}}>{dark?<Sun size={15}/>:<Moon size={15}/>}</button>
      </div>
    </div></div>
    <div className="mast"><div className="frame">
      <div className="top">
        <button className="logo" onClick={home}><Image src="/icon.svg" alt="" height={38} width={38} unoptimized/><span>Fast<em>Delivery</em></span></button>
        <form className="finder" onSubmit={e=>{e.preventDefault();catalog(0,false,search);}}>
          <Search size={19}/><input aria-label={t("Rechercher","Search")} placeholder={t("Rechercher un produit…","Search products…")} value={search} onChange={e=>{query(e.target.value);choose(0);expand(true);onlySaved(false);}}/>
          {search&&<button aria-label="Clear" type="button" onClick={()=>query("")}><X size={18}/></button>}
          <button className="searchbtn">{t("Rechercher","Search")}</button>
        </form>
        <div className="actions">
          <button aria-label={t("Favoris","Favorites")} onClick={()=>catalog(0,true)}><Heart/>{favorites.length>0&&<i>{favorites.length}</i>}</button>
          <button aria-label={t("Mon compte","My account")} onClick={()=>accountPanel()}><UserRound/><span>{person?person.name.split(" ")[0]:t("Connexion","Sign in")}</span></button>
          <button aria-label={t("Mon panier","Shopping cart")} onClick={()=>open("cart")}><ShoppingBag/><span>{t("Panier","Cart")}</span><i>{count}</i></button>
        </div>
      </div>
      <nav>
        <button onClick={()=>catalog()}><LayoutGrid size={17}/>{t("Toutes les catégories","All categories")}<ChevronDown size={14}/></button>
        {categories.slice(1).map((name,i)=><button className={group===i+1?"selected":""} key={i} onClick={()=>catalog(i+1)}>{name}</button>)}
        <button className="tracking" onClick={()=>accountPanel()}><PackageCheck size={17}/>{t("Mes commandes","My orders")}</button>
      </nav>
    </div></div>
    <main className="frame">
      {!all&&<>
        <section className="campaign">
          <Image alt="" src="/courier.png" priority unoptimized fill/>
          <div className="copy">
            <span className="kicker"><b/> {t("Livraison partout au Maroc","Delivery across Morocco")}</span>
            <h1>{hero[en?2:0]}<br/>{hero[en?3:1]}</h1>
            <p>{slide===0?t("Profitez de 15 % de remise sur votre première commande.","Enjoy 15% off your first order."):slide===1?t("La meilleure promotion est appliquée automatiquement.","Your best promotion is applied automatically."):t("Suivez votre commande à chaque étape.","Track your delivery every step of the way.")}</p>
            <button className="cta" onClick={()=>slide===2?accountPanel():catalog()}>{slide===2?t("Suivre ma commande","Track order"):t("Explorer la boutique","Shop now")}<ArrowRight size={19}/></button>
            <div className="dots">{slides.map((_,i)=><button key={i} aria-label={"Slide "+(i+1)} aria-pressed={slide===i} onClick={()=>show(i)}/>)}</div>
          </div>
        </section>
        <section className="benefits">
          {[[Truck,t("Livraison offerte","Free delivery"),t("Dès 500 MAD d’achat","From 500 MAD")],[ShieldCheck,t("Paiement simulé","Sandbox checkout"),t("Carte ou PayPal","Card or PayPal")],[RotateCcw,t("Retours faciles","Easy returns"),t("Sous 14 jours","Within 14 days")],[Headphones,t("Service client","Customer support"),t("Suivi personnalisé","Personal support")]].map(([Icon,name,sub])=>
            <button key={String(name)} onClick={()=>open("help")}><Icon size={26} strokeWidth={1.7}/><span><b>{String(name)}</b><small>{String(sub)}</small></span></button>)}
        </section>
      </>}
      <section className="listing" ref={section}>
        {all&&<button className="link" onClick={home}>← {t("Accueil","Home")}</button>}
        <div className="spread sectiontitle"><h2>{saved?t("Mes favoris","Favorites"):all?search?t("Résultats","Results"):categories[group]:t("La sélection du moment","Featured products")}</h2>
          {all?<small>{list.length} {t("produits","products")}</small>:<button className="link" onClick={()=>catalog()}>{t("Tout voir","View all")} <ArrowRight size={18}/></button>}
        </div>
        {all&&<div className="filters">
          <select aria-label="Category" value={group} onChange={e=>choose(Number(e.target.value))}>{categories.map((c,i)=><option key={i} value={i}>{c}</option>)}</select>
          <select aria-label="Sort" value={sort} onChange={e=>order(e.target.value)}><option value="">{t("Pertinence","Featured")}</option><option value="asc">{t("Prix croissant","Lowest price")}</option><option value="desc">{t("Prix décroissant","Highest price")}</option></select>
          <input aria-label="Budget" placeholder={t("Prix max. (MAD)","Max. price (MAD)")} type="number" min={0} value={budget} onChange={e=>limit(e.target.value)}/>
        </div>}
        {products.isPending?<div className="gridstore">{[1,2,3,4].map(i=><div className="loading" key={i}/>)}</div>:products.error?<div className="empty"><p>{explain(products.error,t)}</p><button className="link" onClick={()=>products.refetch()}><RefreshCw size={17}/>{t("Réessayer","Retry")}</button></div>:
        !list.length?<div className="empty"><ShoppingBag/><p>{saved?t("Aucun favori ici.","No favorites here."):t("Aucun produit trouvé.","No matching products.")}</p><button onClick={()=>catalog()} className="link">{t("Voir la boutique","Browse store")}</button></div>:
        <div className="gridstore">{list.slice(0,all?list.length:8).map(p=><article key={p.id}>
          {favoriteButton(p)}
          <button className="product" onClick={()=>{activate(p);open("product");}}>
            <div className="stage"><Photo id={p.id}/></div>
            <small>{categories[groups.indexOf(p.category)]}</small>
            <h3>{label(p,t)}</h3>
          </button>
          <div className="spread price"><strong>{money(p.price)}</strong>
            <button aria-label={t("Ajouter","Add")+" "+label(p,t)} disabled={!canAdd(p)} onClick={()=>add(p)}><Plus size={21}/></button>
          </div>
          {!p.available&&<small>{t("Épuisé","Sold out")}</small>}
        </article>)}</div>}
        {!all&&<button className="secondary more" onClick={()=>catalog()}>{t("Découvrir les 16 produits","Explore all 16 products")}<ArrowRight size={18}/></button>}
      </section>
    </main>
    <footer><div className="frame spread"><b>FastDelivery · {t("Boutique démo","Demo shop")}</b><button onClick={()=>open("help")}>{t("Aide & retours","Help & returns")}</button><Link href="/status">{t("État des services","Service status")}</Link></div></footer>
    {toast&&!panel&&<div role="status" className="toast"><Check size={18}/>{toast}<button onClick={()=>open("cart")}>{t("Voir le panier","View cart")} →</button></div>}
    {panel&&<Drawer key={panel} title={title[panel]} close={()=>open("")}>
      {panel==="product"&&active&&<div className="stack">
        <div className="stage detail"><Photo id={active.id}/>{favoriteButton(active)}</div>
        <h2>{label(active,t)}</h2><strong>{money(active.price)} TTC</strong>
        <p>{t(...descriptions[active.id-1] as [string,string])}</p>
        <small>FD-{active.id.toString().padStart(4,"0")} · {active.grams} g · {active.available} {t("en stock","in stock")}</small>
        <button className="primary" disabled={!canAdd(active)} onClick={()=>add(active)}><ShoppingCart size={18}/>{t("Ajouter au panier","Add to cart")}</button>
      </div>}
      {panel==="cart"&&<div className="stack">
        {!items.length?<div className="empty"><ShoppingBag size={34}/><h3>{t("Votre panier est vide","Your bag is empty")}</h3></div>:<>
          {items.map(p=><div key={p.id} className="cartline">
            <Photo id={p.id}/><div><h3>{label(p,t)}</h3><p>{money(p.price)}</p>
              <div className="stepper"><button aria-label="Minus" onClick={()=>change(p,cart[p.id]-1)}><Minus size={15}/></button>{cart[p.id]}<button disabled={!canAdd(p)} aria-label="Plus" onClick={()=>change(p,cart[p.id]+1)}><Plus size={15}/></button></div>
              {cart[p.id]>p.available&&<p role="alert">{t("Stock insuffisant","Not enough stock")}</p>}
            </div><button aria-label="Remove" onClick={()=>change(p,0)}><Trash2 size={18}/></button>
          </div>)}
          <div className="spread"><b>{t("Sous-total TTC","Subtotal incl. VAT")}</b><strong>{money(sum)}</strong></div>
          <small>{t("Remises et livraison calculées à l’étape suivante.","Discounts and delivery calculated at checkout.")}</small>
          <button className="primary" disabled={items.some(p=>cart[p.id]>p.available)} onClick={()=>accountPanel(true)}>{t("Passer la commande","Checkout")} <ArrowRight size={18}/></button>
        </>}
        <button className="secondary" onClick={()=>open("")}>{t("Continuer mes achats","Keep shopping")}</button>
      </div>}
      {panel==="auth"&&<form className="stack" onSubmit={async e=>{
        e.preventDefault();wait(true);fail("");
        try{
          await api(signup?"register":"login",Object.fromEntries(new FormData(e.currentTarget)));
          const result=await profile.refetch();if(result.error)throw result.error;
          open(resume?"checkout":"account");
        }catch(err){fail(explain(err,t));}finally{wait(false);}
      }}>
        <p>{t("Utilisez des coordonnées fictives pour cette boutique de démonstration.","Use fictional details for this demo store.")}</p>
        {signup&&<label>{t("Nom complet","Full name")}<input name="name" required maxLength={80} autoComplete="name"/></label>}
        <label>E-mail<input name="email" required type="email" autoComplete="email" maxLength={160}/></label>
        <label>{t("Mot de passe","Password")}<input type="password" name="password" required minLength={8} maxLength={72} placeholder={t("8 caractères minimum","8 characters minimum")} autoComplete={signup?"new-password":"current-password"}/></label>
        {error&&<p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy?"…":signup?t("Créer mon compte","Register"):t("Se connecter","Sign in")}</button>
        <button className="link" type="button" onClick={()=>{register(!signup);fail("");}}>{signup?t("Déjà inscrit ? Se connecter","Already registered? Sign in"):t("Créer un compte","Create account")}</button>
      </form>}
      {panel==="checkout"&&profile.data&&<Checkout cart={cart} profile={profile.data} t={t} back={()=>open("cart")} done={id=>{
        setCart({});persist("cart",{});select(id);open("success");refresh();
      }}/>}
      {panel==="success"&&<div className="empty"><PackageCheck size={58} color="#099367"/><h2>{ref(focus)}</h2>
        <p>{t("Paiement simulé accepté. Vos articles sont réservés.","Simulated payment accepted. Your items are reserved.")}</p>
        <button className="primary" onClick={()=>open("account")}>{t("Suivre ma commande","Track my order")}</button></div>}
      {panel==="account"&&(profile.data&&!profile.error?<Workspace profile={profile.data} products={data} t={t} focus={focus} select={select} refresh={refresh} logout={async()=>{
        await api("logout",{});await profile.refetch();open("");select("");
      }}/>:<button className="primary" onClick={()=>accountPanel()}>{t("Se reconnecter","Sign in again")}</button>)}
      {panel==="help"&&<div className="stack">
        <h3>{t("Livraison au Maroc","Shipping in Morocco")}</h3>
        <p>{t("Standard à 30 MAD, offerte dès 500 MAD après remises. Express à 70 MAD pour Rabat, Salé et Témara jusqu’à 20 kg. Point relais à 20 MAD jusqu’à 30 kg.","Standard 30 MAD, free from 500 MAD after discounts. Express 70 MAD in Rabat, Salé and Témara up to 20 kg. Pickup 20 MAD up to 30 kg.")}</p>
        <h3>{t("Paiement & fidélité","Payment & rewards")}</h3>
        <p>{t("Les paiements sont simulés. Gagnez 1 point par tranche de 100 MAD hors livraison. Échangez 100 points contre 50 MAD dans la limite de 30 % du montant restant.","Simulated payments. Earn 1 point per 100 MAD excluding delivery. Redeem 100 points for 50 MAD up to 30% of the remaining amount.")}</p>
        <h3>{t("Retours & assistance","Returns & support")}</h3>
        <p>{t("Annulez avant expédition. Retour intégral sous 14 jours après livraison, hors commandes contenant des aliments. Signalez un problème depuis la commande concernée.","Cancel before shipping. Full returns within 14 days after delivery, excluding orders containing groceries. Report issues from your order.")}</p>
        <button className="primary" onClick={()=>accountPanel()}>{t("Mes commandes","My orders")}</button>
      </div>}
    </Drawer>}
  </div>;
}
