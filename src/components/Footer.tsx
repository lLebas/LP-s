import { site } from "@/content/site";
import { linkWhatsapp } from "@/lib/format";

export function Footer() {
  const { profissional, contato, endereco, footer } = site;
  return (
    <footer className="bg-vinho-escuro text-creme">
      <div className="container-site grid gap-12 py-16 lg:grid-cols-[1fr_1fr_1.3fr] lg:py-20">
        <div>
          <p className="font-serif text-3xl font-semibold">{profissional.nome}</p>
          <p className="mt-2 text-[14px] text-creme/70">
            {profissional.titulo} · {profissional.registro}
          </p>
          <p className="text-[14px] text-creme/70">{profissional.formacao}</p>
          <p className="mt-6 font-serif text-xl italic text-rose">Pele saudável, resultado natural.</p>
        </div>

        <div className="text-[15px]">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-rose">Contato</p>
          <ul className="mt-4 grid gap-2.5 text-creme/85">
            <li>
              <a
                className="hover:text-creme hover:underline"
                href={linkWhatsapp(contato.whatsapp, contato.whatsappMensagem)}
                target="_blank"
                rel="noopener noreferrer"
              >
                WhatsApp {contato.whatsappFormatado}
              </a>
            </li>
            <li>
              <a className="hover:text-creme hover:underline" href={`mailto:${contato.email}`}>
                {contato.email}
              </a>
            </li>
            <li>
              <a
                className="hover:text-creme hover:underline"
                href={`https://instagram.com/${contato.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                @{contato.instagram}
              </a>
            </li>
            <li className="text-creme/70">{contato.pagamento}</li>
          </ul>

          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-rose">Endereço</p>
          <address className="mt-4 not-italic text-creme/85">
            {endereco.linha1}
            <br />
            {endereco.cidade}-{endereco.uf}, {endereco.cep}
            <br />
            <span className="text-creme/70">{endereco.observacao}</span>
          </address>
          <a
            href={endereco.mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block text-[14px] font-semibold text-rose underline-offset-4 hover:underline"
          >
            Abrir no Google Maps →
          </a>
        </div>

        <div className="overflow-hidden rounded-card border border-creme/10 bg-vinho">
          <iframe
            title={`Mapa: ${endereco.linha1}, ${endereco.cidade}`}
            src={endereco.mapsEmbed}
            className="h-[280px] w-full border-0 lg:h-full lg:min-h-[300px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </div>

      <div className="border-t border-creme/10">
        <div className="container-site flex flex-col gap-3 py-6 text-[12.5px] text-creme/60 md:flex-row md:items-center md:justify-between">
          <p>{footer.aviso}</p>
          <p className="shrink-0">
            © {new Date().getFullYear()} {profissional.nome}
          </p>
        </div>
      </div>
    </footer>
  );
}
