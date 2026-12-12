import type { CategoryId } from "@/data/products";

export type CatalogFilter = CategoryId | "todos";

const EVENT = "amicao:filtrar-catalogo";

/** Leva o visitante até o catálogo já filtrado (usado pelos destaques, menu e rodapé). */
export function goToCatalog(filter: CatalogFilter) {
  window.dispatchEvent(new CustomEvent<CatalogFilter>(EVENT, { detail: filter }));
  document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function onCatalogFilter(handler: (f: CatalogFilter) => void) {
  const listener = (e: Event) => handler((e as CustomEvent<CatalogFilter>).detail);
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}
