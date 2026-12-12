import { useEffect, useState } from "react";
import { logo } from "../assets";
import { linkWhatsApp, marca, mensagens, navegacao } from "../content";
import { IconeMenu, IconeWhatsApp } from "../Icones";
import { rolarPara } from "../rolagem";

/**
 * Topo do site: logo, menu e atalho para o WhatsApp.
 *
 * Ao rolar a página, o topo ganha um fundo escuro translúcido (efeito de
 * vidro fosco) para continuar legível sobre o catálogo claro. No celular, o
 * menu vira uma cortina que cobre a tela.
 */
export function Cabecalho() {
  const [rolou, setRolou] = useState(false);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const aoRolar = () => setRolou(window.scrollY > 24);
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false);
    document.addEventListener("keydown", aoTeclar);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflow;
    };
  }, [aberto]);

  const ir = (ancora: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setAberto(false);
    rolarPara(ancora);
  };

  return (
    <header className="ld-header" data-scrolled={rolou || aberto ? "true" : "false"}>
      <div className="ld-container ld-header__inner">
        <a
          href="#inicio"
          className="ld-header__logo"
          onClick={ir("inicio")}
          aria-label={`${marca.nome} — início`}
        >
          <img src={logo.pequena} alt={marca.nome} width={640} height={312} />
        </a>

        <nav className="ld-nav" aria-label="Seções do site">
          <ul>
            {navegacao.map((item) => (
              <li key={item.ancora}>
                <a href={`#${item.ancora}`} onClick={ir(item.ancora)}>
                  {item.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a
          className="ld-btn ld-btn--ghost ld-header__cta"
          href={linkWhatsApp(mensagens.geral)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <IconeWhatsApp className="ld-icon" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          className="ld-header__menu"
          aria-expanded={aberto}
          aria-controls="ld-menu-movel"
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          onClick={() => setAberto((v) => !v)}
        >
          <IconeMenu className="ld-icon" aberto={aberto} />
        </button>
      </div>

      <div
        id="ld-menu-movel"
        className="ld-mobile-menu"
        data-open={aberto ? "true" : "false"}
        hidden={!aberto}
      >
        <nav aria-label="Menu">
          <ul>
            {navegacao.map((item, i) => (
              <li key={item.ancora} style={{ "--i": i } as React.CSSProperties}>
                <a href={`#${item.ancora}`} onClick={ir(item.ancora)}>
                  {item.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <a
          className="ld-btn ld-btn--gold"
          href={linkWhatsApp(mensagens.geral)}
          target="_blank"
          rel="noopener noreferrer"
        >
          <IconeWhatsApp className="ld-icon" />
          Falar pelo WhatsApp
        </a>
        <p className="ld-mobile-menu__slogan">{marca.slogan}</p>
      </div>
    </header>
  );
}
