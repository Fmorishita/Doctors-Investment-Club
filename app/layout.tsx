import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import Script from "next/script";
import { SITE } from "@/lib/site";
import { hasImage } from "@/components/Foto";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const title = "Doctors Investing Club · Club privado de médicos que invierten en Baja California";
const description =
  "Pasaste tu vida cuidando la salud de otros. Ahora cuida la de tu patrimonio. Club privado de médicos que aprenden a invertir, compran bienes raíces seleccionados y construyen patrimonio entre colegas. Generación Fundadora: 30 lugares.";

const indexable = process.env.PERMITIR_INDEXACION !== "0";
const og = hasImage("og-compartir.jpg") ? "/img/og-compartir.jpg" : "/og";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title,
  description,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: "/",
    siteName: SITE.name,
    title: "Pasaste tu vida cuidando la salud de otros. Ahora cuida la de tu patrimonio.",
    description: "Club privado de médicos que invierten en Baja California. Admisión por invitación.",
    images: [{ url: og, width: 1200, height: 630, alt: "Doctors Investing Club" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [og] },
  robots: indexable ? { index: true, follow: true } : { index: false, follow: false },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0F2A3D",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-MX" className={`${cormorant.variable} ${manrope.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>
        {children}
        {PIXEL && (
          <>
            <Script id="meta-pixel" strategy="afterInteractive">
              {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}
            </Script>
            <noscript>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img height="1" width="1" style={{ display: "none" }} alt="" src={`https://www.facebook.com/tr?id=${PIXEL}&ev=PageView&noscript=1`} />
            </noscript>
          </>
        )}
      </body>
    </html>
  );
}
