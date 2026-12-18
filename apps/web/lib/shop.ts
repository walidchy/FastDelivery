export type Product={id:number;name:string;category:string;grams:number;price:number;available:number};
export type Line=Product & {qty:number};
export type Shipping={address:string;city:string;phone:string};
export type User=Shipping & {id:number;name:string;email:string;staff:boolean;points:number};
export type Quote={items:Line[]; subtotal:number; tierSaving:number;promo:string;saving:number;redeemed:number;
  vat:number;shipping:number;total:number;earned:number;grams:number};
export type Ticket={id:number;kind:string;body:string;reply:string;state:string};
export type Receipt={name:string;email:string;shipping:Shipping;method:string;mode:string;quote:Quote};
export type Order={id:string;state:string;created_at:string;delivered:string|null;details:Receipt;
  history:{event:string;at_time:string}[];tickets:Ticket[]};
export type Account={user:User;rate:number;orders:Order[]};
export type Cart=Record<number,number>;
export type T=(fr:string,en:string)=>string;
export const groups=["ALL","ELEC","MAISON","AUTRE","ALIM"];
export const titles=["Tous les produits","High-tech","Maison","Mode & accessoires","Épicerie"];
export const english=["All products","Tech","Home","Style & accessories","Groceries"];
export const names=["Nova Air headphones","Pulse Sport watch","Alba espresso machine","Atlas backpack","Air Mini earbuds",
  "Noura table lamp","Sprint 01 trainers","Souss thyme honey","Wave Go speaker","Sage kettle","Rif insulated bottle",
  "Meknes olive oil","K68 mechanical keyboard","Fez ceramic bowls","Leather weekend bag","Medina coffee beans"];
export const descriptions=[
  ["Un son enveloppant, des coussinets souples et un arceau réglable. Finition ivoire et aluminium.","Immersive sound, soft ear cushions and an adjustable headband. Ivory and aluminium finish."],
  ["Suivez vos séances depuis le poignet. Bracelet souple orange et écran couleur.","Track workouts on your wrist with a soft orange strap and colour screen."],
  ["Un espresso à la maison avec buse vapeur et porte-filtre en inox.","Brew at home with a steam wand and stainless steel portafilter."],
  ["Toile vert forêt, bretelles réglables et poche avant pour vos indispensables.","Forest green canvas, adjustable straps and front pocket."],
  ["Des écouteurs sans fil compacts et leur boîtier de recharge.","Compact wireless earbuds with a charging case."],
  ["Un éclairage doux et une silhouette arrondie en métal terracotta.","Soft light and a rounded terracotta metal silhouette."],
  ["Maille respirante, semelle souple. Modèle de démonstration, taille 42.","Breathable mesh and flexible soles. Demo pair, size 42."],
  ["Un pot de 500 g de miel de thym aux notes florales.","A 500 g jar of thyme honey with floral notes."],
  ["Une enceinte sans fil compacte avec dragonne et revêtement tissé.","Portable wireless sound with a wrist loop and woven finish."],
  ["Bouilloire électrique 1,5 L avec poignée isolante et arrêt automatique.","1.5 L electric kettle with insulated handle and automatic shutoff."],
  ["Gourde de 750 ml en inox à double paroi, bouchon vissé.","Double-walled stainless steel, 750 ml, screw lid."],
  ["Huile d’olive vierge extra, bouteille de 750 ml.","Extra virgin olive oil in a 750 ml glass bottle."],
  ["Format compact, touches mécaniques et connexion USB-C.","Compact mechanical keys and USB-C connectivity."],
  ["Quatre bols en céramique à motifs bleus inspirés de Fès.","Four ceramic bowls with blue patterns inspired by Fez."],
  ["Grand compartiment zippé et anses renforcées en cuir cognac.","Spacious zipped compartment with reinforced cognac leather handles."],
  ["250 g de café en grains, torréfaction moyenne et notes de cacao.","250 g of medium-roast coffee beans with cocoa notes."],
];
const messages:Record<string,[string,string]>={
  LOGIN:["E-mail ou mot de passe incorrect.","Incorrect email or password."],LOCKED:["Trop de tentatives. Réessayez dans 10 minutes.","Too many attempts. Try again in 10 minutes."],
  EXISTS:["Ce compte existe déjà.","This account already exists."],INVALID:["Vérifiez les informations saisies.","Check your details."],
  POINTS:["Solde insuffisant ou réduction supérieure à 30 %.","Insufficient points or discount above 30%."],
  EXPRESS:["Express réservé à Rabat, Salé et Témara, jusqu’à 20 kg.","Express is limited to Rabat, Salé and Témara, up to 20 kg."],
  WEIGHT:["Le retrait est limité à 30 kg.","Pickup is limited to 30 kg."],STOCK:["Stock insuffisant. Vérifiez le panier.","Not enough stock. Check your cart."],
  STALE:["Le prix ou le stock a changé. Vérifiez à nouveau.","Price or stock changed. Please review."],
  CONFLICT:["Cette demande existe déjà.","Request already exists."],RETURN:["Retour impossible. Vérifiez le délai et les produits.","Not eligible. Check dates and items."],
  AUTH:["Reconnectez-vous pour continuer.","Please sign in again."],DENIED:["Action non autorisée.","Action not allowed."],
  OFFLINE:["Service indisponible. Réessayez.","Service unavailable. Please retry."]
};
export function explain(error:unknown,t:T) {
  return t(...(messages[error instanceof Error?error.message:""] || messages.OFFLINE));
}
export async function api<R>(path:string,body?:unknown):Promise<R> {
  const response=await fetch("/api/store/"+path,body===undefined ? {cache:"no-store"} :
    {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  const data=await response.json().catch(()=>({}));
  if(!response.ok) throw new Error(response.status===401 && path==="account"?"AUTH":response.status===403?"DENIED":data.error || "OFFLINE");
  return data;
}
export async function account():Promise<Account> {
  const data=await api<{guest?:boolean;user:User;rate:number;orders:Record<string,string>[]}>("account");
  if(data.guest)throw new Error("AUTH");
  return {...data,orders:data.orders.map(o=>({...o,details:JSON.parse(o.details),history:JSON.parse(o.history),tickets:JSON.parse(o.tickets)}) as Order)};
}
export const money=(n:number)=>n.toLocaleString("fr-MA",{maximumFractionDigits:2})+" MAD";
export const ref=(id:string)=>"FD-"+id.slice(0,8).toUpperCase();
export const label=(p:Product,t:T)=>t(p.name,names[p.id-1]);
export const status=(s:string,t:T)=>({
  CONFIRMEE:t("Confirmée","Confirmed"),PAYEE:t("Payée","Paid"),PREPAREE:t("Préparée","Packed"),EXPEDIEE:t("Expédiée","Shipped"),
  LIVREE:t("Livrée","Delivered"),ANNULEE:t("Annulée","Cancelled"),RETOURNEE:t("Retournée","Returned"),REMBOURSEE:t("Remboursée","Refunded"),
  OUVERTE:t("Ouverte","Open"),EN_COURS:t("En cours","In review"),RESOLUE:t("Résolue","Resolved"),FERMEE:t("Fermée","Closed"),
  REJETEE:t("Rejetée","Rejected"),RETOUR:t("Retour","Return"),RETARD:t("Retard","Delay"),PAIEMENT:t("Paiement","Payment"),
  PRODUIT_ENDOMMAGE:t("Produit endommagé","Damaged item"),MAUVAIS_PRODUIT:t("Mauvais produit","Wrong item"),
  LIVRAISON_ECHOUEE:t("Échec de livraison","Delivery failure"),POINT_RELAIS:t("Point relais","Pickup point"),
  STANDARD:"Standard",EXPRESS:"Express"
} as Record<string,string>)[s] || s;
