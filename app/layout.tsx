import "@fontsource-variable/inter";
import "./globals.css";
import { Toaster } from "sonner";
export const metadata = {
  title: "STRUKTUR — Mebel kataloqu",
  description: "Bakı və Abşeronda qonaq otağı üçün mebelləri müqayisə et.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az">
      <body>
        {children}
        <Toaster position="top-center" duration={2000} />
      </body>
    </html>
  );
}
