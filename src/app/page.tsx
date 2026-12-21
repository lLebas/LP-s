import { site } from "@/content/site";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { FaixaFoto } from "@/components/efeitos/FaixaFoto";
import { Regenera } from "@/components/Regenera";
import { Procedimentos } from "@/components/Procedimentos";
import { ComoComecar } from "@/components/ComoComecar";
import { Sobre } from "@/components/Sobre";
import { Galeria } from "@/components/Galeria";
import { Depoimentos } from "@/components/Depoimentos";
import { Faq, respostasFaq } from "@/components/Faq";
import { Localizacao } from "@/components/Localizacao";
import { CtaFinal } from "@/components/CtaFinal";
import { Footer } from "@/components/Footer";
import { Flutuantes } from "@/components/Flutuantes";
import { RevealObserver } from "@/components/Reveal";
import { COR, Transicao } from "@/components/Transicao";

function JsonLd() {
  const { endereco, profissional, contato } = site;
  const dados = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalBusiness",
      "@id": `${site.url}/#clinica`,
      name: profissional.nome,
      description: site.seo.description,
      url: site.url,
      image: `${site.url}${site.seo.ogImage}`,
      telephone: `+${contato.whatsapp}`,
      email: contato.email,
      paymentAccepted: contato.pagamento,
      address: {
        "@type": "PostalAddress",
        streetAddress: `${endereco.predio}, ${endereco.rua}`,
        addressLocality: endereco.cidade,
        addressRegion: endereco.uf,
        addressCountry: "BR",
      },
      hasMap: endereco.mapsLink,
      areaServed: "Brasília - DF",
      sameAs: [`https://instagram.com/${contato.instagram}`],
      founder: {
        "@type": "Person",
        name: profissional.nome,
        jobTitle: profissional.titulo,
        identifier: profissional.registro,
        image: `${site.url}${profissional.foto}`,
      },
      availableService: site.procedimentos.itens
        .filter((p) => p.id !== "nao-sei")
        .map((p) => ({ "@type": "MedicalProcedure", name: p.nome, description: p.texto })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: respostasFaq().map((f) => ({
        "@type": "Question",
        name: f.pergunta,
        acceptedAnswer: { "@type": "Answer", text: f.resposta },
      })),
    },
  ];
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(dados).replace(/</g, "\\u003c") }}
    />
  );
}

/**
 * Ritmo de cores:
 * creme → foto (borda orgânica) → VERDE → VINHO → creme → VERDE (sobre) → VINHO-ESCURO (galeria)
 * → VERDE (depoimentos) → CREME (dúvidas) → VERDE (localização) → VINHO (cta) → footer vinho-escuro.
 * Entre seções: onda SVG ou degradê de 120px, nunca corte seco.
 */
export default function Home() {
  return (
    <>
      <JsonLd />
      <Header />
      <main>
        <Hero />
        <FaixaFoto />
        <Regenera />
        <Transicao de={COR.verde} para={COR.vinho} variacao={0} />
        <Procedimentos />
        <Transicao de={COR.vinho} para={COR.creme} variacao={1} />
        <ComoComecar />
        <Transicao de={COR.creme} para={COR.verde} variacao={2} espelhar />
        <Sobre />
        <Transicao de={COR.verde} para={COR.vinhoEscuro} tipo="degrade" />
        <Galeria />
        <Transicao de={COR.vinhoEscuro} para={COR.verde} tipo="degrade" />
        <Depoimentos />
        <Transicao de={COR.verde} para={COR.creme} variacao={0} espelhar />
        <Faq />
        <Transicao de={COR.creme} para={COR.verde} variacao={1} espelhar />
        <Localizacao />
        <Transicao de={COR.verde} para={COR.vinho} variacao={2} />
        <CtaFinal />
        <Transicao de={COR.vinho} para={COR.vinhoEscuro} tipo="degrade" />
      </main>
      <Footer />
      <Flutuantes />
      <RevealObserver />
    </>
  );
}
