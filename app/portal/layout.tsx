import "./portal.css";
import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import { modoPortal } from "@/lib/portal/config";
import { exigirPortal } from "@/lib/portal/dal";

const hk = Hanken_Grotesk({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--hk", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Portal de miembros | Doctors Investing Club", template: "%s | Portal de miembros" },
  description: "Expediente patrimonial de los miembros de Doctors Investing Club.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#03060D" };

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  exigirPortal();
  const demo = modoPortal() === "demo";
  return (
    <div className={`portal ${hk.variable}`}>
      <a className="pt-skip" href="#contenido">Saltar al contenido</a>
      {demo && (
        <p className="pt-demo">
          Vista de demostración con datos ficticios: los cambios no se guardan de forma permanente. <a href="/">Volver al sitio</a>
        </p>
      )}
      {children}
    </div>
  );
}
