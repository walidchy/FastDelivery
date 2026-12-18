import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata = { title: "FastDelivery · Boutique Maroc", description: "High-tech, maison, mode et épicerie. Livraison partout au Maroc." };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body>{children}</body></html>;
}
