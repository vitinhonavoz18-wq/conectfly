import { Minus, Plus, ShoppingBag } from "lucide-react";
import type { BeverageRow, RestaurantRow, BeverageCatalogRow } from "@/lib/site/types";
import { formatBRL } from "@/lib/site/format";
import { useCart } from "./CartContext";
import { useLayoutDoCard } from "@/lib/site/useLayoutDoCard";
import {
  CLAMP,
  PROPORCAO_DA_FOTO,
  QUEBRA_DO_NOME,
  CAIXA_DO_NOME,
  classesDaGrade,
  classesDoCard,
  linhasDoNome,
} from "@/lib/site/layoutDoCard";

interface Props {
  beverages: BeverageRow[];
  catalogs?: BeverageCatalogRow[];
  restaurant: RestaurantRow;
  /** Bebidas pausadas, mostradas com o selo "Indisponível" quando o lojista liga isso. */
  pausadas?: BeverageRow[];
}

export function SiteBeverageSection({ beverages, catalogs, restaurant, pausadas }: Props) {
  const { items, updateQty, addLine } = useCart();
  const { configurado, layout, bebidasPausadas } = useLayoutDoCard();
  const isBarPrime = restaurant.selected_template === "bar_prime";
  const verPausadas = configurado && layout.mostrar_indisponivel ? (pausadas ?? bebidasPausadas) : [];

  if ((!beverages || beverages.length === 0) && verPausadas.length === 0) return null;

  const getQty = (id: string) => {
    const line = items.find((l) => l.itemId === `bev-${id}`);
    return line?.quantity ?? 0;
  };

  const handleAdd = (bev: BeverageRow, event?: React.MouseEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const currentQty = getQty(bev.id);
    if (currentQty > 0) {
      updateQty(`bev-${bev.id}`, undefined, currentQty + 1);
    } else {
      addLine({
        itemId: `bev-${bev.id}`,
        name: bev.name,
        description: bev.description || (bev.brand && bev.size ? `${bev.brand} - ${bev.size}` : bev.brand || bev.size || ""),
        unitPrice: Number(bev.price),
      }, 1);
    }
  };

  const handleRemove = (bev: BeverageRow, event?: React.MouseEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    const currentQty = getQty(bev.id);
    if (currentQty > 0) {
      updateQty(`bev-${bev.id}`, undefined, currentQty - 1);
    }
  };

  // Com layout escolhido no painel: grade de cards em pé, nas colunas, no
  // tamanho e no formato de foto que o lojista definiu.
  const renderGradeConfigurada = (bevs: BeverageRow[], paradas: BeverageRow[]) => {
    const cl = classesDoCard(layout);
    const limite = linhasDoNome(layout);
    return (
      <div className={classesDaGrade(layout)}>
        {[...bevs.map((b) => [b, false] as const), ...paradas.map((b) => [b, true] as const)].map(
          ([bev, parada]) => {
            const qty = parada ? 0 : getQty(bev.id);
            const subtitulo = [bev.brand, bev.size].filter(Boolean).join(" • ");
            return (
              <div
                key={bev.id}
                aria-disabled={parada || undefined}
                className={`relative flex min-w-0 flex-col overflow-hidden border transition-colors duration-200 ${cl.estreito ? "rounded-xl" : "rounded-2xl"} sm:rounded-[1.5rem] ${
                  qty > 0
                    ? "border-[hsl(var(--site-primary))] bg-[hsl(var(--site-primary)/0.08)]"
                    : "border-[hsl(var(--site-border))] bg-[hsl(var(--site-card))]"
                } ${parada ? "opacity-60 grayscale" : ""}`}
              >
                {parada && (
                  <span className="absolute inset-x-1 top-1 sm:inset-x-auto sm:left-2 sm:top-2 z-20 truncate rounded-full bg-black/80 px-1 sm:px-2 text-center py-0.5 text-[9px] sm:text-[10px] font-black normal-case sm:uppercase sm:tracking-wider text-white">
                    Indisponível
                  </span>
                )}
                {/* Sempre com o espaço da foto: na grade os cards ficam alinhados,
                    e o selo de indisponível não cai em cima do nome. */}
                <div
                  className={`relative w-full shrink-0 overflow-hidden bg-[hsl(var(--site-muted))] ${PROPORCAO_DA_FOTO[layout.formato_foto]}`}
                >
                  {bev.image_url ? (
                    <img
                      src={bev.image_url}
                      alt={bev.name}
                      loading="lazy"
                      decoding="async"
                      width={400}
                      height={400}
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  ) : (
                    <span aria-hidden className="absolute inset-0 flex items-center justify-center text-3xl opacity-40">
                      🥤
                    </span>
                  )}
                </div>
                <div className={`flex min-w-0 flex-1 flex-col ${cl.corpo}`}>
                  <h3
                    lang="pt-BR"
                    title={bev.name}
                    className={`font-black ${cl.caixa} leading-tight tracking-tight text-[hsl(var(--site-fg))] ${cl.nome} ${QUEBRA_DO_NOME} ${limite ? CLAMP[limite] : ""}`}
                  >
                    {bev.name}
                  </h3>
                  {subtitulo && layout.mostrar_descricao && !cl.estreito && (
                    <p className={`${cl.descricao} truncate font-bold uppercase tracking-wider text-[hsl(var(--site-muted-fg))]`}>
                      {subtitulo}
                    </p>
                  )}
                  <span
                    className={`whitespace-nowrap ${
                      layout.destacar_preco
                        ? `font-black tracking-tighter text-[hsl(var(--site-primary))] ${cl.preco}`
                        : `font-bold text-[hsl(var(--site-fg))] ${cl.descricao}`
                    }`}
                  >
                    {formatBRL(Number(bev.price))}
                  </span>
                  <div className="mt-auto flex items-center justify-between gap-1 pt-1">
                    {parada ? (
                      <span className={`min-w-0 truncate ${cl.textoDoBotao} font-black uppercase text-[hsl(var(--site-muted-fg))]`}>
                        Indisponível
                      </span>
                    ) : qty === 0 ? (
                      <button
                        onClick={(e) => handleAdd(bev, e)}
                        aria-label={`Adicionar uma unidade de ${bev.name}`}
                        className={`site-btn-primary flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl ${cl.botao} active:scale-95 transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[hsl(var(--site-primary))]`}
                      >
                        <Plus className="h-4 w-4 shrink-0" />
                        <span className={`${cl.estreito ? "hidden sm:inline" : ""} ${cl.textoDoBotao} font-black uppercase tracking-widest`}>
                          Adicionar
                        </span>
                      </button>
                    ) : (
                      <div className="flex w-full items-center justify-between gap-1">
                        <button
                          onClick={(e) => handleRemove(bev, e)}
                          aria-label={`Tirar uma unidade de ${bev.name}`}
                          className="site-btn-secondary flex h-9 w-9 shrink-0 items-center justify-center !rounded-lg active:scale-90 transition-transform"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="min-w-0 text-center text-sm font-black tabular-nums">{qty}</span>
                        <button
                          onClick={(e) => handleAdd(bev, e)}
                          aria-label={`Adicionar uma unidade de ${bev.name}`}
                          className="site-btn-primary flex h-9 w-9 shrink-0 items-center justify-center !rounded-lg active:scale-90 transition-transform"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          },
        )}
      </div>
    );
  };

  const renderBeverageList = (bevs: BeverageRow[], paradas: BeverageRow[] = []) =>
    configurado ? renderGradeConfigurada(bevs, paradas) : (
    // Três colunas só a partir de 1280px. O card é DEITADO (foto ao lado do
    // texto), e a 1024px a terceira coluna deixava cada card com 267px: não
    // cabia a foto mais os botões de quantidade, e o "+" ficava para fora,
    // escondido pelo `overflow-hidden`. O cliente via o "−" e o "0" e não
    // tinha como somar a segunda bebida.
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-8">
      {bevs.map((bev) => {
        const qty = getQty(bev.id);
        return (
          <div 
            key={bev.id} 
            // `min-w-0`: sem isto o card se recusa a ficar menor que o
            // conteúdo dele e vaza para fora da coluna, levando o botão "+"
            // junto. É a gaveta que não fecha porque tem uma colher atravessada.
            className={`rounded-xl sm:rounded-[2rem] border flex min-w-0 transition-colors duration-200 relative overflow-hidden group h-full ${
              qty > 0 ? 'border-[hsl(var(--site-primary))] bg-[hsl(var(--site-primary)/0.08)] shadow-glow' : 'border-[hsl(var(--site-border))] bg-[hsl(var(--site-card))] hover:border-[hsl(var(--site-primary)/0.3)]'
            }`}
          >
            {bev.image_url && (
              // Largura ESCRITA, não deduzida da foto. Com `sm:w-auto` o
              // navegador tirava a largura do tamanho natural da imagem
              // (400px de lado, virando 192px na altura h-48) e `shrink-0`
              // proibia encolher: a foto sozinha comia dois terços do card.
              <div className="w-20 sm:w-28 md:w-32 self-stretch overflow-hidden relative shrink-0">
                 <img
                   src={bev.image_url}
                   alt={bev.name}
                   loading="lazy"
                   decoding="async"
                   width={400}
                   height={400}
                   className="w-full h-full object-cover [@media(hover:hover)]:transition-transform [@media(hover:hover)]:duration-500 [@media(hover:hover)]:group-hover:scale-110"
                 />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent hidden sm:block" />
              </div>
            )}
            
            <div className="p-3 sm:p-4 md:p-6 flex flex-col flex-1 min-w-0 gap-2 sm:gap-3">
              {!bev.image_url && (
                <div className="absolute top-0 right-0 p-2 sm:p-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity pointer-events-none">
                  <ShoppingBag className="h-10 w-10 sm:h-16 sm:w-16 text-[hsl(var(--site-primary))]" />
                </div>
              )}

            {/* Nome com a largura toda e preço embaixo: com o preço travado ao
                lado, o nome ficava numa coluna fininha e a palavra era partida
                ao meio ("CERVE / JA"). */}
            <div className="min-w-0 relative z-10">
                {/* Duas linhas em vez de reticências: "CERVEJA ITAIPAV…" não diz se é
                    lata ou long neck, e o cliente não compra o que não consegue ler. */}
                <h3 lang="pt-BR" title={bev.name} className={`font-black text-sm sm:text-base md:text-lg tracking-tight ${CAIXA_DO_NOME} leading-tight line-clamp-2 ${QUEBRA_DO_NOME} text-[hsl(var(--site-primary))]`}>
                  {bev.name}
                </h3>
                <p className="text-[9px] sm:text-xs text-[hsl(var(--site-muted-fg))] font-bold mt-0.5 sm:mt-1 uppercase tracking-widest opacity-80 truncate">
                  {bev.brand} {bev.brand && bev.size ? '•' : ''} {bev.size}
                </p>
              {!isBarPrime && (
                  <span className="mt-1 text-sm sm:text-lg font-black text-[hsl(var(--site-fg))] block tracking-tighter whitespace-nowrap">
                    {formatBRL(Number(bev.price))}
                  </span>
              )}
            </div>

            {/* `flex-wrap`: em coluna estreita o subtotal desce para a linha
                de baixo em vez de espremer os botões para fora do card. Quem
                precisa caber inteiro é o controle de quantidade — é ele que
                faz o pedido acontecer. */}
            <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2 sm:pt-3 border-t border-[hsl(var(--site-border))] relative z-10">
              <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 bg-[hsl(var(--site-card))] p-0.5 sm:p-1 rounded-lg sm:rounded-xl border border-[hsl(var(--site-border))]">
                 <button 
                   onClick={(e) => handleRemove(bev, e)}
                   disabled={qty === 0}
                   aria-label={`Tirar uma unidade de ${bev.name}`}
                   className="h-9 w-9 shrink-0 flex items-center justify-center site-btn-secondary !rounded-md sm:!rounded-lg active:scale-90 transition-transform"
                 >
                   <Minus className="h-4 w-4" />
                 </button>
                 <span className="w-6 shrink-0 text-center font-black text-sm sm:text-base tabular-nums">{qty}</span>
                 <button 
                   onClick={(e) => handleAdd(bev, e)}
                   aria-label={`Adicionar uma unidade de ${bev.name}`}
                   className="h-9 w-9 shrink-0 flex items-center justify-center site-btn-primary !rounded-md sm:!rounded-lg active:scale-90 shadow-lg transition-transform"
                 >
                   <Plus className="h-4 w-4" />
                 </button>
              </div>
              
              {isBarPrime ? (
                <div className="text-right min-w-0 shrink">
                  <span className="text-sm sm:text-lg font-black text-[hsl(var(--site-fg))] block tracking-tighter whitespace-nowrap">
                    {formatBRL(Number(bev.price))}
                  </span>
                </div>
              ) : qty > 0 && (
                <div className="text-right min-w-0 shrink animate-in fade-in slide-in-from-right-2">
                  <p className="text-[8px] uppercase font-bold text-[hsl(var(--site-muted-fg))] leading-none">Subtotal</p>
                  <p className="font-black text-[hsl(var(--site-fg))] text-xs sm:text-base">{formatBRL(qty * Number(bev.price))}</p>
                </div>
              )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const activeCatalogs = catalogs?.filter(c => beverages.some(b => b.catalog_id === c.id)) || [];
  const uncategorizedBeverages = beverages.filter(b => !b.catalog_id || !activeCatalogs.some(c => c.id === b.catalog_id));

  return (
    <div id="bebidas" className="py-6 sm:py-20 bg-[hsl(var(--site-muted))] rounded-2xl sm:rounded-[3rem] px-2 sm:px-8">
      <div className="text-center mb-6 sm:mb-16">
        <span className="inline-block px-3 py-1 rounded-full bg-[hsl(var(--site-primary)/0.15)] text-[hsl(var(--site-primary))] text-[8px] sm:text-[10px] font-black tracking-[0.2em] sm:tracking-[0.3em] uppercase mb-2 sm:mb-4 border border-[hsl(var(--site-primary)/0.25)]">
          Refresque sua experiência
        </span>
        <div className="flex items-center justify-center gap-2 sm:gap-4 mb-2 sm:mb-4">
          <div className="h-[1px] sm:h-[2px] w-6 sm:w-16 bg-gradient-to-r from-transparent to-[hsl(var(--site-primary)/0.4)]" />
          <h2 className="text-2xl sm:text-5xl font-black tracking-tighter uppercase text-[hsl(var(--site-fg))] drop-shadow-sm">
            Bebidas
          </h2>
          <div className="h-[1px] sm:h-[2px] w-6 sm:w-16 bg-gradient-to-l from-transparent to-[hsl(var(--site-primary)/0.4)]" />
        </div>
        <p className="text-[hsl(var(--site-muted-fg))] mt-1 max-w-xl mx-auto italic text-[10px] sm:text-base opacity-90 px-2">
          Acompanhamento perfeito para a sua experiência gastronômica.
        </p>
      </div>

      <div className="space-y-8 sm:space-y-20">
        {activeCatalogs.map(catalog => (
          <div key={catalog.id} className="space-y-6 sm:space-y-10">
            <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 border-l-4 border-[hsl(var(--site-primary))] pl-4 sm:pl-8 py-1 sm:py-2 bg-gradient-to-r from-[hsl(var(--site-primary)/0.05)] to-transparent rounded-r-2xl sm:rounded-r-3xl">
              {catalog.image_url && (
                <div className="w-full sm:w-56 h-24 sm:h-40 rounded-xl sm:rounded-3xl overflow-hidden border border-[hsl(var(--site-border))] shrink-0 shadow-lg sm:shadow-xl">
                  <img src={catalog.image_url} alt={catalog.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
              )}
              <div className="text-center sm:text-left">
                <h3 className="text-xl sm:text-4xl font-black uppercase tracking-tight text-[hsl(var(--site-fg))]">{catalog.name}</h3>
                {catalog.description && (
                  <p className="text-[hsl(var(--site-muted-fg))] mt-0.5 italic text-[10px] sm:text-base opacity-90">{catalog.description}</p>
                )}
              </div>
            </div>
            {renderBeverageList(beverages.filter(b => b.catalog_id === catalog.id), verPausadas.filter(b => b.catalog_id === catalog.id))}
          </div>
        ))}

        {(uncategorizedBeverages.length > 0 || verPausadas.some(b => !b.catalog_id || !activeCatalogs.some(c => c.id === b.catalog_id))) && (
          <div className="space-y-6 sm:space-y-12">
            {activeCatalogs.length > 0 && (
              <div className="flex items-center gap-3 px-2">
                 <h3 className="text-lg sm:text-2xl font-black uppercase tracking-tight text-[hsl(var(--site-fg))]">Outras Bebidas</h3>
                 <div className="h-px flex-1 bg-[hsl(var(--site-border))]" />
              </div>
            )}
            {renderBeverageList(uncategorizedBeverages, verPausadas.filter(b => !b.catalog_id || !activeCatalogs.some(c => c.id === b.catalog_id)))}
          </div>
        )}
      </div>
    </div>
  );
}