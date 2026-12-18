export async function GET() {
  try {
    const base = process.env.API_ORIGIN ?? "http://127.0.0.1:8080";
    const result = await fetch(base + "/api/v1/status", {
      cache: "no-store", signal: AbortSignal.timeout(4500), redirect: "error",
    });
    const body = await result.json();
    if (result.ok && body.status === "UP") {
      return Response.json({ state: "ready" }, { headers: { "Cache-Control": "no-store" } });
    }
    if (result.status === 503 && body.status === 503) {
      return Response.json({ state: "storage" }, { status: 503 });
    }
  } catch {
    // Network failures and malformed replies share a safe, retryable response.
  }
  return Response.json({ state: "offline" }, { status: 502 });
}
