import { useQuery } from "@tanstack/react-query";

type State = "ready" | "storage" | "offline";

async function check(): Promise<State> {
  const result = await fetch("/api/status", { cache: "no-store", signal: AbortSignal.timeout(8000) });
  const data = await result.json();
  if (result.ok && data.state === "ready") return "ready";
  if (result.status === 503 && data.state === "storage") return "storage";
  return "offline";
}

export function useStatus() {
  return useQuery({ queryKey: ["status"], queryFn: check, retry: false, refetchInterval: 30000 });
}
