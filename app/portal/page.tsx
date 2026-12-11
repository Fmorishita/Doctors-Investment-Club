import { redirect } from "next/navigation";
import { sesionVerificada } from "@/lib/portal/dal";

export default async function PortalInicio() {
  const r = await sesionVerificada();
  if (!r) redirect("/portal/entrar");
  redirect(r.yo.rol === "admin" ? "/portal/admin" : "/portal/inicio");
}
