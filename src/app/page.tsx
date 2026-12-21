import { site } from "@/content/site";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { BordaOrganica } from "@/components/BordaOrganica";
import { Regenera } from "@/components/Regenera";
import { Procedimentos } from "@/components/Procedimentos";
import { ComoComecar } from "@/components/ComoComecar";
import { Sobre } from "@/components/Sobre";
import { Galeria } from "@/components/Galeria";
import { Depoimentos } from "@/components/Depoimentos";
import { Faq, respostasFaq } from "@/components/Faq";
import { CtaFinal } from "@/components/CtaFinal";
import { Footer } from "@/components/Footer";
import { WhatsAppFlutuante } from "@/components/WhatsAppFlutuante";
import { RevealObserver } from "@/components/Reveal";

function JsonLd() {
  const dados = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalBusiness",
      "@id": `${site.url}/#clinica`,
      name: site.profissional.nome,
      description: site.seo.description,
      url: site.url,
      image: `${site.url}${site.seo.ogImage}`,
      telephone: `+${site.contato.whatsapp}`,
      email: site.contato.email,
      priceRange: "$$",
      paymentAccepted: site.contato.pagamento,
      address: {
        "@type": "PostalAddress",
        streetAddress: site.endereco.linha1,
        addressLocality: site.endereco.cidade,
        addressRegion: site.endereco.uf,
        postalCode: site.endereco.cep,
        addressCountry: "BR",
      },
      areaServed: "Brasília - DF",
      sameAs: [`https://instagram.com/${site.contato.instagram}`],
      founder: {
        "@type": "Person",
        name: site.profissional.nome,
        jobTitle: site.profissional.titulo,
        identifier: site.profissional.registro,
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

export default function Home() {
  return (
    <>
      <JsonLd />
      <Header />
      <main>
        <Hero />
        <BordaOrganica />
        <Regenera />
        <Procedimentos />
        <ComoComecar />
        <Sobre />
        <Galeria />
        <Depoimentos />
        <Faq />
        <CtaFinal />
      </main>
      <Footer />
      <WhatsAppFlutuante />
      <RevealObserver />
    </>
  );
}
