import "@fontsource-variable/manrope";
import "./globals.css";

export const metadata = { title: "FastDelivery", description: "FastDelivery • État des services" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="fr"><body>{children}</body></html>;
}
