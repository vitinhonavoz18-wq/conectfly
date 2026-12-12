import { ConnectflySignature } from "@/components/paulo-ferraro/layout/ConnectflySignature";
import { logo } from "../assets";
import {
  enderecoCompleto,
  instagram,
  linkWhatsApp,
  mapa,
  marca,
  mensagens,
  navegacao,
  WHATSAPP_EXIBICAO,
} from "../content";
import { IconeInstagram, IconeWhatsApp } from "../Icones";
import { rolarPara } from "../rolagem";

export function Rodape() {
  const ano = new Date().getFullYear();
  return (
    <footer className="ld-footer">
      <div className="ld-container">
        <div className="ld-footer__top">
          <div className="ld-footer__marca">
            <img
              src={logo.grande}
              alt={marca.nome}
              width={1200}
              height={586}
              loading="lazy"
              decoding="async"
            />
            <p>
              Ótica em Salvador especialista em lentes finas. Óculos de grau e de sol com
              atendimento especializado.
            </p>
          </div>

          <nav className="ld-footer__col" aria-label="Rodapé">
            <h2>Navegue</h2>
            <ul>
              {navegacao.map((item) => (
                <li key={item.ancora}>
                  <a
                    href={`#${item.ancora}`}
                    onClick={(e) => {
                      e.preventDefault();
                      rolarPara(item.ancora);
                    }}
                  >
                    {item.rotulo}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ld-footer__col">
            <h2>Contato</h2>
            <ul>
              <li>
                <a href={linkWhatsApp(mensagens.geral)} target="_blank" rel="noopener noreferrer">
                  <IconeWhatsApp className="ld-icon" /> {WHATSAPP_EXIBICAO}
                </a>
              </li>
              <li>
                <a href={instagram.url} target="_blank" rel="noopener noreferrer">
                  <IconeInstagram className="ld-icon" /> {instagram.usuario}
                </a>
              </li>
              <li>
                <a href={mapa.abrir} target="_blank" rel="noopener noreferrer">
                  {enderecoCompleto}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="ld-footer__bottom">
          <p>
            © {ano} {marca.nome}. {marca.slogan}.
          </p>
          <p className="ld-footer__assinatura">
            <ConnectflySignature />
          </p>
        </div>
      </div>
    </footer>
  );
}
