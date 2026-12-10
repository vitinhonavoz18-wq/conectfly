import { useEffect, useRef } from "react";
import { Cabecalho } from "./sections/Cabecalho";
import { Catalogo } from "./sections/Catalogo";
import { Diferenciais } from "./sections/Diferenciais";
import { Hero } from "./sections/Hero";
import { Instagram } from "./sections/Instagram";
import { Localizacao } from "./sections/Localizacao";
import { Rodape } from "./sections/Rodape";
import { WhatsAppFlutuante } from "./sections/WhatsAppFlutuante";

/**
 * Site da Lins & Dáfne Óptica — a ordem das seções.
 *
 * A classe `ld-root` é a "cerca" do projeto: cores, fontes e animações da
 * ótica valem só aqui dentro. O painel do SiteCreatorFly e o site do
 * advogado, que moram no mesmo sistema, não são afetados.
 *
 * Ritmo de fundo: branco (abertura) → branco (catálogo) → cinza claro
 * (diferenciais) → branco (Instagram) → cinza claro (endereço) → cinza
 * (rodapé). Como uma loja de paredes brancas e bancadas cinza: quem brilha é
 * o produto e o dourado da marca.
 */
export function LinsDafneSite() {
  const raiz = useRef<HTMLDivElement>(null);
  useRevelar(raiz);

  return (
    <div className="ld-root" lang="pt-BR" ref={raiz}>
      <noscript>
        <style>{"[data-ld-reveal]{opacity:1!important;transform:none!important}"}</style>
      </noscript>
      <a href="#conteudo" className="ld-skip-link">
        Ir para o conteúdo
      </a>
      <Cabecalho />
      <main id="conteudo">
        <Hero />
        <Catalogo />
        <Diferenciais />
        <Instagram />
        <Localizacao />
      </main>
      <Rodape />
      <WhatsAppFlutuante />
    </div>
  );
}

/**
 * Um único "vigia" acende os blocos conforme entram na tela. Blocos que
 * surgem depois (ex.: ao trocar o filtro do catálogo) também são vigiados.
 * Quem pediu menos animação recebe tudo já visível.
 */
function useRevelar(raiz: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    const revelar = (b: Element) => ((b as HTMLElement).dataset.ldVisible = "true");
    const menos = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (menos || typeof IntersectionObserver === "undefined") {
      el.querySelectorAll("[data-ld-reveal]").forEach(revelar);
      const mo = new MutationObserver(() =>
        el.querySelectorAll("[data-ld-reveal]").forEach(revelar),
      );
      mo.observe(el, { childList: true, subtree: true });
      return () => mo.disconnect();
    }
    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            revelar(e.target);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    const vigiar = () =>
      el
        .querySelectorAll('[data-ld-reveal]:not([data-ld-visible="true"])')
        .forEach((b) => io.observe(b));
    vigiar();
    const mo = new MutationObserver(vigiar);
    mo.observe(el, { childList: true, subtree: true });
    el.dataset.ldJs = "true";
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [raiz]);
}
