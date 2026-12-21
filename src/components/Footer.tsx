import { site } from "@/content/site";
import { linkWhatsapp } from "@/lib/format";

export function Footer() {
  const { profissional, contato, endereco, footer } = site;
  return (
    <footer className="bg-vinho-escuro text-creme">
      <div className="container-site grid gap-12 py-16 md:grid-cols-3 lg:py-20">
        <div>
          <p className="font-serif text-[32px] font-semibold leading-tight">{profissional.nome}</p>
          <p className="mt-2 text-[15px] text-creme/80">{profissional.titulo}</p>
          <p className="text-[15px] text-creme/80">{profissional.formacao}</p>
          <p className="mt-6 font-serif text-[28px] font-semibold italic leading-tight text-rose">
            Pele saudável, resultado natural.
          </p>
        </div>

        <div className="text-[15px]">
          <p className="rotulo-claro">Contato</p>
          <ul className="mt-4 grid gap-2.5 text-creme/90">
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
            <li className="text-creme/80">{contato.pagamento}</li>
          </ul>
        </div>

        <div className="text-[15px]">
          <p className="rotulo-claro">Endereço</p>
          <address className="mt-4 not-italic leading-relaxed text-creme/90">
            {endereco.completo}
            <br />
            <span className="text-creme/80">{endereco.observacao}</span>
          </address>
          <a
            href={endereco.mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block font-semibold text-rose underline-offset-4 hover:underline"
          >
            Abrir no Google Maps →
          </a>
        </div>
      </div>

      <div className="border-t border-creme/15">
        <div className="container-site flex flex-col gap-3 pb-28 pt-6 text-[13px] text-creme/75 md:flex-row md:items-center md:justify-between md:pb-6">
          <div className="grid gap-1">
            <p>
              {profissional.nome} · {profissional.titulo} · {profissional.registro}
            </p>
            <p>{footer.aviso}</p>
          </div>
          <p className="shrink-0">
            © {new Date().getFullYear()} {profissional.nome}
          </p>
        </div>
      </div>
    </footer>
  );
}
