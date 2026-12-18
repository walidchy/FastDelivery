// Explicit, local-only seed. Exercise the same pricing, stock and fulfilment code as the UI.
import { randomUUID } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const dir=fileURLToPath(new URL("../.local/",import.meta.url));
const api="http://127.0.0.1:8080/api/v1/store/";
async function call(operation,body,token="") {
  const response=await fetch(api+operation,{
    method:body?"POST":"GET",redirect:"error",
    headers:{"Content-Type":"application/json","X-Session":token},
    body:body?JSON.stringify(body):undefined
  });
  if(!response.ok) throw Error(operation+" failed ("+response.status+"). No existing records were removed.");
  return response.json().catch(()=>({}));
}
const staff=await call("login",{email:"staff@fastdelivery.test",password:readFileSync(dir+"operator.key","utf8").trim()});
const email="demo@fastdelivery.test";
const path=dir+"customer.key";
const returning=existsSync(path);
const password=returning?readFileSync(path,"utf8").trim():randomUUID();
const customer=await call(returning?"login":"register",{name:"Yasmine Idrissi",email,password});
if(!returning)writeFileSync(path,password,{flag:"wx",mode:0o600});

const samples=[
  ["5de4b3f7-fe32-476e-b24b-e6db88051087",{1:1,4:1},"Rabat",0],
  ["34d160ab-39bc-45ef-8b45-1b1f46ff85f2",{6:1,14:1},"Rabat",1],
  ["5a09033e-7b7c-41fc-b4b7-86aa29e9d88c",{5:1},"Rabat",2],
  ["d9ab55d4-b8f0-4073-b324-b606499d991e",{2:1,9:1},"Rabat",3],
  ["43d13e76-f224-4557-87e2-91ea2c21fe56",{16:2,8:1},"Rabat",3]
];
const existing=(await call("account",null,customer.token)).orders;
for(const [id,items,city,stage] of samples){
  if(existing.some(o=>o.id===id))continue;
  const basket={items,city,points:0,mode:stage===1?"EXPRESS":"STANDARD"};
  const quote=await call("quote",basket,customer.token);
  await call("checkout",{id,basket,shipping:{city,address:"14 rue des Orangers, Agdal (démo)",phone:"0600000000"},
    method:stage===3?"PAYPAL":"CARTE",total:quote.total},customer.token);
  for(const action of ["PREPAREE","EXPEDIEE","LIVREE"].slice(0,stage)){
    await call("action",{id,action},staff.token);
  }
  if(stage===2)await call("action",{id,action:"RETARD",message:"Bonjour, pouvez-vous vérifier la date de livraison de mon colis ?"},customer.token);
}
await call("logout",{},customer.token);
await call("logout",{},staff.token);
console.log("Demo orders available. Local login details are described in README.md.");
