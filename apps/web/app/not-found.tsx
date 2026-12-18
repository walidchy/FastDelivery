import Link from "next/link";

export default function Missing() {
  return <main className="shell p-12"><h1 className="text-xl font-bold">404 · Page introuvable / Page not found</h1>
    <Link className="underline" href="/">FastDelivery</Link></main>;
}
