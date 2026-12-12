import { hero, linkWhatsApp, mensagens } from "../content";
import { IconeSeta, IconeWhatsApp } from "../Icones";
import { rolarPara } from "../rolagem";
import { VitrineGiratoria } from "./VitrineGiratoria";

/**
 * Primeira tela: a chamada principal à esquerda e a vitrine 3D à direita
 * (no celular, uma embaixo da outra).
 *
 * O fundo é um "estúdio" branco com luz suave atrás dos óculos e chão
 * levemente cinza, e o contorno da armação da logo desenhado bem de leve — a marca
 * aparece até no cenário.
 */
export function Hero() {
  return (
    <section id="inicio" className="ld-hero" aria-labelledby="ld-hero-titulo">
      <div className="ld-hero__backdrop" aria-hidden="true">
        <span className="ld-hero__glow" />
        <svg className="ld-hero__rings" viewBox="0 0 400 140" preserveAspectRatio="xMidYMid meet">
          <path d="M70 120 A62 62 0 1 1 186 92" />
          <path d="M214 92 A62 62 0 1 1 330 120" />
          <path d="M186 92 Q200 80 214 92" />
        </svg>
        <span className="ld-hero__floor" />
      </div>

      <div className="ld-container ld-hero__grid">
        <div className="ld-hero__copy">
          <p className="ld-eyebrow ld-hero__in" style={{ "--d": "80ms" } as React.CSSProperties}>
            {hero.sobretitulo}
          </p>
          <h1 id="ld-hero-titulo" className="ld-hero__title">
            <span className="ld-hero__line">
              <span className="ld-hero__in" style={{ "--d": "180ms" } as React.CSSProperties}>
                {hero.titulo[0]}
              </span>
            </span>{" "}
            <span className="ld-hero__line">
              <span
                className="ld-hero__in ld-gold-text"
                style={{ "--d": "300ms" } as React.CSSProperties}
              >
                {hero.titulo[1]}
              </span>
            </span>
          </h1>
          <p
            className="ld-hero__lead ld-hero__in"
            style={{ "--d": "440ms" } as React.CSSProperties}
          >
            {hero.subtitulo}
          </p>
          <div
            className="ld-hero__actions ld-hero__in"
            style={{ "--d": "560ms" } as React.CSSProperties}
          >
            <a
              href="#colecao"
              className="ld-btn ld-btn--gold"
              onClick={(e) => {
                e.preventDefault();
                rolarPara("colecao");
              }}
            >
              {hero.botaoPrincipal}
              <IconeSeta className="ld-icon ld-btn__arrow" />
            </a>
            <a
              href={linkWhatsApp(mensagens.especialista)}
              className="ld-btn ld-btn--ghost"
              target="_blank"
              rel="noopener noreferrer"
            >
              <IconeWhatsApp className="ld-icon" />
              {hero.botaoSecundario}
            </a>
          </div>
        </div>

        <div
          className="ld-hero__stage ld-hero__in"
          style={{ "--d": "260ms" } as React.CSSProperties}
        >
          <VitrineGiratoria />
        </div>
      </div>

      <a
        href="#colecao"
        className="ld-hero__scroll"
        aria-label="Ir para a coleção"
        onClick={(e) => {
          e.preventDefault();
          rolarPara("colecao");
        }}
      >
        <span />
      </a>
    </section>
  );
}
