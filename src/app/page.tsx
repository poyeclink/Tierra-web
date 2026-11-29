import { ComingSoon } from "@/presentation/components/home/coming-soon";

// Cover de "próximamente" para el deploy inicial, fuera del layout (site) para
// que no muestre header ni footer. Para volver al home completo: restaurar
// src/app/(site)/page.tsx desde git (commit 7a54315) y borrar este archivo.
export default function HomePage() {
  return <ComingSoon />;
}
