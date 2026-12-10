import { useEffect, useRef, useState } from "react";
import {
  endereco,
  linkWhatsApp,
  localizacao,
  mapa,
  marca,
  mensagens,
  WHATSAPP_EXIBICAO,
} from "../content";
import { IconeMapa, IconeRota, IconeWhatsApp } from "../Icones";

/**
 * O mapa do Google só é carregado quando o cliente rola até perto desta
 * seção. Ele é pesado (quase 1 MB) — carregar logo na abertura atrasaria a
 * vitrine 3D para quem nem chegou ao fim da página.
 */
export function Localizacao() {
  const caixa = useRef<HTMLDivElement>(null);
  const [mostrarMapa, setMostrarMapa] = useState(false);

  useEffect(() => {
    const el = caixa.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setMostrarMapa(true);
      return;
    }
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setMostrarMapa(true);
          obs.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <section
      id="visite"
      className="ld-section ld-surface-cinza ld-local"
      aria-labelledby="ld-local-titulo"
    >
      <div className="ld-container ld-local__grid">
        <div className="ld-local__info" data-ld-reveal>
          <p className="ld-eyebrow">{localizacao.sobretitulo}</p>
          <h2 id="ld-local-titulo" className="ld-h2">
            {localizacao.titulo}
          </h2>
          <p className="ld-lead">{localizacao.texto}</p>

          <address className="ld-endereco">
            <IconeMapa className="ld-endereco__icon" />
            <span>
              <strong>{marca.nome}</strong>
              <br />
              {endereco.rua}
              <br />
              {endereco.bairro} — {endereco.cidade}, {endereco.estadoNome}
              <br />
              CEP {endereco.cep}
              <br />
              <a href={linkWhatsApp(mensagens.visita)} target="_blank" rel="noopener noreferrer">
                WhatsApp {WHATSAPP_EXIBICAO}
              </a>
            </span>
          </address>

          <div className="ld-local__acoes">
            <a
              className="ld-btn ld-btn--gold"
              href={mapa.comoChegar}
              target="_blank"
              rel="noopener noreferrer"
            >
              <IconeRota className="ld-icon" />
              Como chegar
            </a>
            <a
              className="ld-btn ld-btn--ghost"
              href={linkWhatsApp(mensagens.visita)}
              target="_blank"
              rel="noopener noreferrer"
            >
              <IconeWhatsApp className="ld-icon" />
              Falar pelo WhatsApp
            </a>
          </div>
        </div>

        <div className="ld-local__mapa" ref={caixa} data-ld-reveal>
          {mostrarMapa ? (
            <iframe
              title={`Mapa: ${marca.nome}, ${endereco.rua}, ${endereco.bairro}, ${endereco.cidade}`}
              src={mapa.embed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          ) : (
            <a
              className="ld-local__mapa-espera"
              href={mapa.abrir}
              target="_blank"
              rel="noopener noreferrer"
            >
              <IconeMapa className="ld-icon" />
              Abrir o mapa
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
