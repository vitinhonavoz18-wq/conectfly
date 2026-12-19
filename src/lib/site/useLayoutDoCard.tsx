import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { LAYOUT_PADRAO, lerLayoutDoCard, type LayoutDoCard } from "./layoutDoCard";
import type { BeverageRow } from "./types";

/**
 * Entrega o layout dos cards para qualquer pedaço do cardápio, sem passar de
 * mão em mão por cinco componentes.
 *
 * PRÉVIA AO VIVO DO PAINEL
 *
 * O editor do painel mostra este MESMO cardápio dentro de uma janelinha
 * (iframe). Enquanto o lojista mexe, o painel manda o rascunho por mensagem e
 * o cardápio se redesenha — nada é gravado, nada muda para outros clientes.
 * É o provador da loja: a roupa só sai da arara quando o cliente paga.
 *
 * Só mensagens vindas dos endereços do painel são aceitas.
 */

export const TIPO_DA_MENSAGEM = "flydelivery:previa-layout";
export const TIPO_PRONTO = "flydelivery:previa-pronta";

const ORIGENS_DO_PAINEL = [
  "https://flydelivery.app",
  "https://www.flydelivery.app",
  "https://flycontrol.conectfly.com.br",
];

export function origemDoPainelPermitida(origem: string): boolean {
  if (ORIGENS_DO_PAINEL.includes(origem)) return true;
  // Versões de teste do painel na Cloudflare e o computador de quem desenvolve.
  if (/^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.workers\.dev$/i.test(origem)) return true;
  return /^http:\/\/localhost(:\d+)?$/.test(origem);
}

/** `?previa_layout=` (JSON em base64url) — para abrir a prévia já no rascunho. */
export function layoutDaUrl(busca: string): LayoutDoCard | null {
  try {
    const valor = new URLSearchParams(busca).get("previa_layout");
    if (!valor) return null;
    const b64 = valor.replace(/-/g, "+").replace(/_/g, "/");
    return lerLayoutDoCard(JSON.parse(decodeURIComponent(escape(atob(b64)))));
  } catch {
    return null;
  }
}

type Valor = {
  configurado: boolean;
  layout: LayoutDoCard;
  previa: boolean;
  /** Bebidas pausadas (só chegam quando o lojista ligou o selo de indisponível). */
  bebidasPausadas: BeverageRow[];
};

const Contexto = createContext<Valor>({
  configurado: false,
  layout: LAYOUT_PADRAO,
  previa: false,
  bebidasPausadas: [],
});

export function LayoutDoCardProvider({
  cardLayout,
  bebidasPausadas,
  children,
}: {
  cardLayout: unknown;
  bebidasPausadas?: BeverageRow[];
  children: ReactNode;
}) {
  // null = sem prévia (vale o que está salvo); "sem_layout" = o painel pediu
  // para ver o cardápio sem configuração nenhuma.
  const [previa, setPrevia] = useState<LayoutDoCard | "sem_layout" | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    // Prévia só existe dentro do editor do painel (página emoldurada). Um link
    // compartilhado com `?previa_layout=` aberto direto mostra o cardápio real.
    if (window.parent === window) return;
    const daUrl = layoutDaUrl(window.location.search);
    if (daUrl) setPrevia(daUrl);

    const ouvir = (e: MessageEvent) => {
      if (!origemDoPainelPermitida(e.origin)) return;
      const d = e.data as { tipo?: unknown; layout?: unknown } | null;
      if (!d || d.tipo !== TIPO_DA_MENSAGEM) return;
      // `null` = "sem configuração": mostra o cardápio como está no ar.
      setPrevia(d.layout === null ? "sem_layout" : lerLayoutDoCard(d.layout));
    };
    window.addEventListener("message", ouvir);
    // Avisa o painel que já pode mandar o rascunho.
    try {
      const origem = document.referrer ? new URL(document.referrer).origin : "";
      if (origemDoPainelPermitida(origem)) window.parent.postMessage({ tipo: TIPO_PRONTO }, origem);
    } catch {
      /* sem painel por perto: segue sem prévia */
    }
    return () => window.removeEventListener("message", ouvir);
  }, []);

  const valor = useMemo<Valor>(() => {
    const pausadas = bebidasPausadas ?? [];
    if (previa === "sem_layout")
      return { configurado: false, layout: LAYOUT_PADRAO, previa: true, bebidasPausadas: pausadas };
    if (previa)
      return { configurado: true, layout: previa, previa: true, bebidasPausadas: pausadas };
    const salvo = lerLayoutDoCard(cardLayout);
    return salvo
      ? { configurado: true, layout: salvo, previa: false, bebidasPausadas: pausadas }
      : { configurado: false, layout: LAYOUT_PADRAO, previa: false, bebidasPausadas: pausadas };
  }, [previa, cardLayout, bebidasPausadas]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useLayoutDoCard(): Valor {
  return useContext(Contexto);
}
