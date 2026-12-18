"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { motion, MotionConfig } from "motion/react";
import { Activity, CircleCheck, CircleAlert, Clock3, Database, Globe2, Monitor, Moon, RefreshCw, Server, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { messages } from "@/lib/messages";
import { useStatus } from "@/lib/use-status";

export default function Home() {
  const [client] = useState(() => new QueryClient());
  return <QueryClientProvider client={client}><MotionConfig reducedMotion="user"><Dashboard /></MotionConfig></QueryClientProvider>;
}

function Dashboard() {
  const [lang, setLang] = useState<"fr" | "en">("fr");
  const [dark, setDark] = useState(false);
  const t = messages[lang];
  const check = useStatus();
  const state = check.isError ? "offline" : check.data;
  const failed = state && state !== "ready";
  const date = Math.max(check.dataUpdatedAt, check.errorUpdatedAt);
  const services = ["good", !state ? "unknown" : state === "offline" ? "bad" : "good",
    state === "storage" ? "bad" : state === "ready" ? "good" : "unknown"] as const;
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  return <div className="shell" data-theme={dark ? "dark" : "light"}>
    <header>
      <div className="wrap flex items-center justify-between h-19">
        <div className="flex items-center text-[21px] sm:text-2xl tracking-[-.05em] font-extrabold">
          <Image src="/icon.svg" width={38} height={38} alt="" className="mr-2.5" unoptimized />
          Fast<span className="text-[var(--brand)]">Delivery</span>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" aria-label={t.language} onClick={() => setLang(lang === "fr" ? "en" : "fr")}>
            <Globe2 size={17}/>{lang === "fr" ? "EN" : "FR"}
          </Button>
          <Button variant="outline" aria-label={t.theme} onClick={() => setDark(!dark)}>
            {dark ? <Sun size={18}/> : <Moon size={18}/>}
          </Button>
        </div>
      </div>
    </header>
    <main className="wrap pt-6 sm:pt-10">
      <section className="hero">
        <div className="min-[761px]:w-[51%]">
          <p className="uppercase text-xs font-extrabold tracking-[.13em] flex items-center gap-2 text-[var(--brand)]">
            <Activity size={18}/>{t.title}
          </p>
          <div role="status">
            <h1 className="text-[clamp(1.85rem,3.65vw,2.75rem)] font-extrabold leading-[1.15] tracking-[-.045em] my-4">
              {!state ? t.checking : failed ? t.degraded : t.online}
            </h1>
            <p className="text-[var(--muted)] text-sm font-medium mb-6 min-h-5">
              {failed ? t.info : date ? t.updated + " " + new Date(date).toLocaleTimeString(lang) : "…"}
            </p>
          </div>
          <Button onClick={() => check.refetch()} disabled={check.isFetching}>
            <RefreshCw size={16} className={check.isFetching ? "animate-spin" : ""}/>{failed ? t.retry : t.refresh}
          </Button>
        </div>
        <Image src="/route.svg" alt="" className="art" width={520} height={300} unoptimized priority/>
      </section>
      <div className="flex items-center justify-between gap-2 mt-9 mb-4 flex-wrap">
        <h2 className="text-xl font-extrabold tracking-tight">{t.status}</h2>
        <p className="text-[var(--muted)] flex gap-2 items-center text-xs sm:text-sm"><Clock3 size={15}/>{t.interval}</p>
      </div>
      <motion.ul initial={{ opacity: 0.7 }} animate={{ opacity: 1 }} className="services">
        {[Monitor, Server, Database].map((Icon, i) => {
          const result = services[i];
          const Indicator = result === "good" ? CircleCheck : result === "bad" ? CircleAlert : Clock3;
          return <li key={i} className="service flex items-center gap-2 sm:gap-4 py-5 px-3 sm:px-6">
            <div className="p-2 sm:p-3 rounded-xl text-[var(--brand)] bg-[var(--icon)]"><Icon size={21}/></div>
            <div><h3 className="font-bold text-sm sm:text-base">{t.labels[i]}</h3>
              <p className="text-[13px] text-[var(--muted)] mt-1 hidden sm:block">{t.descriptions[i]}</p>
            </div>
            <Badge variant={result} className="ml-auto"><Indicator size={15}/>{t[result]}</Badge>
          </li>;
        })}
      </motion.ul>
    </main>
    <footer className="wrap py-7 flex items-center justify-between text-xs font-medium text-[var(--muted)]">
      <span>FastDelivery &copy; {new Date().getFullYear()}</span><span>{t.local}</span>
    </footer>
  </div>;
}
