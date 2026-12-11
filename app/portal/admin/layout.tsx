import { CascaronAdmin } from "@/components/portal/Cascaron";
import { requerirAdmin } from "@/lib/portal/dal";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { yo } = await requerirAdmin();
  return <CascaronAdmin yo={yo}>{children}</CascaronAdmin>;
}
