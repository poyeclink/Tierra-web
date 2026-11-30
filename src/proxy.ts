import { NextResponse, type NextRequest } from "next/server";

// Contenido por dominio (detalle en README.md, "Coming Soon por dominio"):
// - Dominio propio + COMING_SOON activo → cualquier ruta muestra /coming-soon (rewrite: la URL no cambia).
// - *.vercel.app (producción y previews) → sitio completo, con X-Robots-Tag: noindex.

const OWN_DOMAINS = new Set(["tierracoffee.com", "www.tierracoffee.com"]);

/** Dominio de la petición: x-forwarded-host (Vercel) o host, sin puerto y en minúsculas. */
export function getRequestHost(headers: Headers): string {
  const raw = headers.get("x-forwarded-host") || headers.get("host") || "";
  // Puede traer varios valores separados por coma; el primero es el que vio el cliente.
  return raw.split(",")[0].trim().replace(/:\d+$/, "").toLowerCase();
}

/** Tolerante: true, TRUE, "true" (con comillas), con espacios o 1. Todo lo demás = apagado. */
export function isComingSoonOn(value: string | undefined): boolean {
  const normalized = (value ?? "").trim().replace(/^["']+|["']+$/g, "").trim().toLowerCase();
  return normalized === "true" || normalized === "1";
}

export function proxy(request: NextRequest) {
  const host = getRequestHost(request.headers);

  if (host.endsWith(".vercel.app")) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex");
    return response;
  }

  if (OWN_DOMAINS.has(host)) {
    const on = isComingSoonOn(process.env.COMING_SOON);
    const response = on ? NextResponse.rewrite(new URL("/coming-soon", request.url)) : NextResponse.next();
    // Diagnóstico: `curl -I https://tierracoffee.com` confirma si el deploy lee la variable.
    response.headers.set("X-Coming-Soon", on ? "on" : "off");
    return response;
  }

  return NextResponse.next();
}

export const config = {
  // Todo menos _next/ y cualquier ruta con extensión (imágenes, CSS, JS, fuentes, favicon, robots.txt).
  matcher: "/((?!_next/|.*\\..*).*)",
};
