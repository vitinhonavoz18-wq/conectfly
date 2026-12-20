/**
 * Como o site descreve o próprio cardápio quando o painel (FlyDelivery) pede
 * para conferir o que foi publicado — usado pelas duas portas de leitura
 * (/api/menu-sync e /api/public/menu-sync/<loja>/<token>).
 *
 * Fica aqui, e não dentro das rotas, para as duas portas responderem igual e
 * para dar para testar sem subir o servidor.
 */

type Linha = Record<string, unknown>;

function nomeDe(c: Linha): string {
  return String(c?.name ?? "").toLowerCase();
}

/** Categoria onde moram as bordas ("Bordas", "BORDAS RECHEADAS"). */
export function ehCategoriaDeBorda(c: Linha): boolean {
  return nomeDe(c).includes("borda");
}

/**
 * Categoria onde moram os adicionais. "adiciona" pega "adicional" e
 * "ADICIONAIS" — o nome que o próprio site dá à categoria criada para os
 * adicionais do painel. Antes só "adicional" era procurado, e "adicionais"
 * não contém essa palavra: a leitura voltava sem nenhum adicional.
 */
export function ehCategoriaDeAdicional(c: Linha): boolean {
  const nome = nomeDe(c);
  return nome.includes("adiciona") || nome.includes("extra") || nome.includes("complemento");
}

/** Categoria como o painel lê para conferir — com a foto. */
export function categoriaParaLeitura(c: Linha) {
  return {
    id: c.id,
    name: c.name,
    image_url: c.image_url ?? null,
    active: c.is_active ?? true,
    sort_order: c.sort_order,
    is_pizza: c.is_pizza,
    pizza_sizes: c.pizza_sizes,
    updated_at: c.updated_at,
  };
}

/** Adicional/borda como o painel lê para conferir — com a foto. */
export function complementoParaLeitura(i: Linha, restaurantId: string) {
  return {
    id: i.id,
    pizzeria_id: restaurantId,
    name: i.name,
    price: i.price,
    image_url: i.image_url ?? null,
    active: i.is_active ?? true,
    updated_at: i.updated_at,
  };
}
