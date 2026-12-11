import fs from "node:fs";
import path from "node:path";
import Script from "next/script";
import { modoPortal } from "@/lib/portal/config";

// La página se arma con el diseño "grabado y pulso" (propuesta/index.html).
const raw = fs.readFileSync(path.join(process.cwd(), "propuesta/index.html"), "utf8");
const conPortal = modoPortal() !== "off";
const body = raw
  .slice(raw.indexOf("<body>") + 6, raw.indexOf("</body>"))
  .replace(/<script src="app\.js"><\/script>/, "")
  // El acceso al portal solo aparece cuando el portal está encendido.
  .replace(/<!--portal-->([\s\S]*?)<!--\/portal-->/g, (_, html: string) => (conPortal ? html : ""));
const V = "4";

export default function Home() {
  return (
    <>
      <link rel="stylesheet" precedence="default" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:ital,wght@0,300..800;1,300..800&display=swap" />
      <link rel="stylesheet" precedence="default" href={`/dic/estilos.css?v=${V}`} />
      <div dangerouslySetInnerHTML={{ __html: body }} />
      <Script src={`/dic/app.js?v=${V}`} strategy="afterInteractive" />
    </>
  );
}
