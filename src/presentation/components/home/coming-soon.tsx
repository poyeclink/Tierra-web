import Image from "next/image";
import { Logo } from "@/presentation/components/brand/logo";

/**
 * Cover de "próximamente" para el lanzamiento inicial del dominio.
 * Fondo Aqua con la textura de marca; logo y frase oficiales sin modificar.
 * Mismo diseño que design/cover/coming-soon.html.
 */
export function ComingSoon() {
  return (
    <section className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-aqua px-6 py-16">
      <Image
        src="/brand/texturas/textura-aqua.svg"
        alt=""
        fill
        unoptimized
        className="-z-10 object-cover opacity-[0.07]"
      />

      <div className="flex flex-col items-center gap-11 text-center">
        <Logo color="blanco" width={300} priority />
        <Image
          src="/brand/frases/frase-stay-grounded-blanco.svg"
          alt="Stay grounded"
          width={360}
          height={164}
          unoptimized
          className="h-auto w-[min(22.5rem,80vw)]"
        />
        {/* TODO: confirmar idioma del sitio y el texto de la leyenda. */}
        <p className="text-2xl font-medium tracking-[0.32em] text-paper uppercase sm:text-3xl">Próximamente</p>
      </div>
    </section>
  );
}
