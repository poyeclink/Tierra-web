import { ComingSoon } from "@/presentation/components/home/coming-soon";

// Cover de "próximamente", fuera del layout (site) para que no muestre header ni footer.
// src/proxy.ts reescribe aquí cualquier ruta del dominio propio cuando COMING_SOON está activo.
export default function ComingSoonPage() {
  return <ComingSoon />;
}
