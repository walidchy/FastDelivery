import { NextRequest, NextResponse } from "next/server";

type Context = { params: Promise<{ operation: string }> };
const reads = ["products","account"];
const writes = ["register","login","logout","profile","quote","checkout","action","inventory"];

async function forward(req: NextRequest, context: Context) {
  const { operation } = await context.params;
  const post = req.method === "POST";
  if (!post && operation==="account" && !req.cookies.has("fd-session"))
    return NextResponse.json({guest:true},{headers:{"Cache-Control":"no-store"}});
  if (!(post ? writes : reads).includes(operation)) return new Response(null,{status:404});
  if (post && (req.headers.get("origin") !== req.nextUrl.protocol+"//"+req.headers.get("host")
      || !req.headers.get("content-type")?.startsWith("application/json"))) {
    return new Response(null,{status:403});
  }
  const body = post ? await req.text() : undefined;
  if (body && body.length > 16000) return new Response(null,{status:413});
  try {
    const res = await fetch((process.env.API_ORIGIN ?? "http://127.0.0.1:8080")+"/api/v1/store/"+operation,{
      method:req.method, cache:"no-store", redirect:"error", signal:AbortSignal.timeout(10000),
      headers:{"Content-Type":"application/json","X-Session":req.cookies.get("fd-session")?.value || "anonymous"},body
    });
    const data=await res.json().catch(()=>({}));
    const result=NextResponse.json(res.ok ? data.token ? { ok:true } : data : {error:data.error || "INVALID"},
      {status:res.status,headers:{"Cache-Control":"no-store"}});
    if (res.ok && data.token) result.cookies.set("fd-session",data.token,{
      httpOnly:true, sameSite:"strict", secure:req.nextUrl.protocol==="https:",path:"/",maxAge:43200
    });
    if (operation==="logout") result.cookies.delete("fd-session");
    return result;
  } catch {
    return NextResponse.json({error:"OFFLINE"},{status:503});
  }
}
export { forward as GET, forward as POST };
