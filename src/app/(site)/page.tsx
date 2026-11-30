import { Hero } from "@/presentation/components/home/hero";
import { Jatina } from "@/presentation/components/home/jatina";
import { Offering } from "@/presentation/components/home/offering";
import { ManifestoSection, PrinciplesSection, VisitSection } from "@/presentation/components/home/sections";
import { RitualSequence } from "@/presentation/components/home/ritual-sequence";
import { RitualGallery } from "@/presentation/components/home/ritual-gallery";
import { StatementsMarquee } from "@/presentation/components/home/statements-marquee";
import { SectionHint } from "@/presentation/components/ui/scroll-cue";
import { getEstablishment } from "@/presentation/data/establishment";

export default async function HomePage() {
  const establishment = await getEstablishment();

  return (
    <>
      <Hero />
      <RitualSequence />
      <SectionHint href="#frases" label="Bajar a la siguiente sección: Frases de marca" />
      <div id="frases">
        <StatementsMarquee />
      </div>
      <SectionHint href="#jatina" label="Bajar a la siguiente sección: Jatina" />
      <div id="jatina">
        <Jatina />
      </div>
      <SectionHint href="#propuesta" label="Bajar a la siguiente sección: Propuesta" />
      <div id="propuesta">
        <Offering />
      </div>
      <SectionHint href="#principios" label="Bajar a la siguiente sección: Principios" />
      <div id="principios">
        <PrinciplesSection principles={establishment.principles} />
      </div>
      <SectionHint href="#manifiesto" label="Bajar a la siguiente sección: Manifiesto" />
      <div id="manifiesto">
        <ManifestoSection />
      </div>
      <SectionHint href="#galeria" label="Bajar a la siguiente sección: El ritual" />
      <div id="galeria">
        <RitualGallery />
      </div>
      <SectionHint href="#visitanos" label="Bajar a la siguiente sección: Visítanos" />
      <div id="visitanos">
        <VisitSection establishment={establishment} />
      </div>
    </>
  );
}
