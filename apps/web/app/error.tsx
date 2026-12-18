"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main className="shell p-12"><h1 className="text-xl font-bold">Erreur / Application error</h1>
    <button className="underline" onClick={reset}>Réessayer / Retry</button></main>;
}
