/**
 * A forma de pedido por nicho na tela do cliente.
 *
 * - `FormaDePedidoProvider`: lê, uma vez por página, a forma escolhida pelo
 *   lojista (`site_settings.order_flow`) e monta o catálogo com os dados que
 *   o cardápio já carregou — nenhuma consulta nova ao banco.
 * - `useMontadorDoNicho(item)`: diz se o produto tem passo a passo e entrega
 *   a janela pronta. Os cartões de produto só trocam o "Adicionar" direto por
 *   "Montar" quando há fluxo; sem forma escolhida, nada muda.
 */
import {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { isAdicionaisCategory, isBordasCategory } from "@/lib/site/categoryKinds";
import { MODELOS, type CatalogoDaLoja, type FormaDePedido } from "@/lib/site/formaDePedido";
import {
  catalogoDaPagina,
  fichaDoProduto,
  formaDaLoja,
  fusoDaLoja,
  linhaDoNicho,
  nichoDoProduto,
  produtoSobConsulta,
  relogioDaLoja,
} from "@/lib/site/nicho/pedidoPorNicho";
import type { VinculosDeAdicional } from "@/lib/site/adicionaisDaCategoria";
import type { SiteData } from "@/lib/site/types";
import { useCart } from "../CartContext";
import { MontadorDoNicho } from "./MontadorDoNicho";

type Valor = {
  forma: FormaDePedido;
  catalogo: CatalogoDaLoja;
  categorias: Map<string, { id: string; is_pizza?: boolean | null }>;
  vinculos?: VinculosDeAdicional;
  fuso: string;
};

const Ctx = createContext<Valor | null>(null);

export function FormaDePedidoProvider({ data, children }: { data: SiteData; children: ReactNode }) {
  const valor = useMemo<Valor | null>(() => {
    const forma = formaDaLoja(data.restaurant.site_settings);
    if (!forma) return null;
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const catalogo = catalogoDaPagina({
      categories: data.categories as any,
      pizzaSizes: data.pizzaSizes as any,
      beverages: data.beverages as any,
      ehBordas: (c) => isBordasCategory(c as any),
      ehAdicionais: (c) => isAdicionaisCategory(c as any),
    });
    /* eslint-enable @typescript-eslint/no-explicit-any */
    return {
      forma,
      catalogo,
      categorias: new Map(data.categories.map((c) => [c.id, { id: c.id, is_pizza: c.is_pizza }])),
      vinculos: data.vinculosDeAdicional,
      fuso: fusoDaLoja(data.restaurant.site_settings),
    };
  }, [data]);
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>;
}

/**
 * Para os cartões de produto. `temFluxo` falso = o cartão segue como sempre.
 */
export function useMontadorDoNicho(item: { id: string; category_id?: string | null }) {
  const ctx = useContext(Ctx);
  const { addLine } = useCart();
  const [aberto, setAberto] = useState(false);
  const [adicionado, setAdicionado] = useState(false);

  const nichoDaCategoria = ctx
    ? nichoDoProduto(ctx.forma, ctx.categorias.get(item.category_id ?? ""))
    : null;
  const ficha = useMemo(
    () =>
      ctx && nichoDaCategoria
        ? fichaDoProduto({
            forma: ctx.forma,
            nicho: nichoDaCategoria,
            catalogo: ctx.catalogo,
            produtoId: item.id,
            vinculos: ctx.vinculos,
          })
        : null,
    [ctx, nichoDaCategoria, item.id],
  );
  // Produto "sob consulta" segue no cartão de sempre (CONSULTAR, sem pedir).
  const nicho = ficha && !produtoSobConsulta(ficha) ? nichoDaCategoria : null;
  // O relógio da loja, lido ao abrir: a data da encomenda é conferida nele.
  const agora = useMemo(() => (aberto && ctx ? relogioDaLoja(ctx.fuso) : undefined), [aberto, ctx]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const janela =
    nicho && aberto && ficha ? (
      <JanelaDoMontador
        titulo={ficha.produto.nome}
        descricao={MODELOS[nicho].resumo}
        onFechar={() => setAberto(false)}
      >
        <MontadorDoNicho
          ficha={ficha}
          agora={agora}
          onCancelar={() => setAberto(false)}
          onAdicionar={(resultado, escolhas) => {
            addLine(
              linhaDoNicho({
                ficha,
                categoriaId: item.category_id ?? "",
                escolhas,
                resultado,
              }),
              resultado.quantidade,
            );
            setAberto(false);
            setAdicionado(true);
            if (timer.current) clearTimeout(timer.current);
            timer.current = setTimeout(() => setAdicionado(false), 1000);
          }}
        />
      </JanelaDoMontador>
    ) : null;

  return { temFluxo: !!nicho, abrir: () => setAberto(true), adicionado, janela };
}

/**
 * A janela é desenhada dentro do bloco do cardápio (`.site-root`), onde
 * moram as cores da loja — no fim do documento ela sairia com as cores
 * padrão. E não dentro do cartão: cartões com animação de entrada
 * prenderiam a janela dentro deles, em vez de ocupar a tela.
 */
function JanelaDoMontador({
  titulo,
  descricao,
  onFechar,
  children,
}: {
  titulo: string;
  descricao: string;
  onFechar: () => void;
  children: ReactNode;
}) {
  const id = useId();
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && onFechar();
    window.addEventListener("keydown", tecla);
    const rolagem = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", tecla);
      document.body.style.overflow = rolagem;
    };
  }, [onFechar]);
  const destino = typeof document !== "undefined" ? document.querySelector(".site-root") : null;
  const conteudo = (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/60" onClick={onFechar} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-t`}
        aria-describedby={`${id}-d`}
        className="relative flex h-[92dvh] max-h-[720px] w-full max-w-md flex-col overflow-hidden rounded-t-2xl border border-[hsl(var(--site-border))] bg-[hsl(var(--site-card))] text-[hsl(var(--site-fg))] shadow-2xl sm:rounded-2xl"
      >
        <div className="flex items-start gap-2 border-b border-[hsl(var(--site-border))] px-4 py-3">
          <div className="min-w-0 flex-1">
            <h2 id={`${id}-t`} className="break-words text-base font-black">
              {titulo}
            </h2>
            <p id={`${id}-d`} className="text-xs text-[hsl(var(--site-muted-fg))]">
              {descricao}
            </p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-[hsl(var(--site-muted))]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </div>
  );
  return destino ? createPortal(conteudo, destino) : conteudo;
}
