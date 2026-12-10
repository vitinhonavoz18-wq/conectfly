"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { Search, X } from "lucide-react";
import clsx from "clsx";
import { useEffect, useMemo, useState } from "react";
import { categories, products, categoryLabel } from "@/data/products";
import { whatsappLink } from "@/lib/whatsapp";
import { onCatalogFilter, type CatalogFilter } from "./catalog-events";
import { WhatsappIcon } from "./icons";
import { ProductCard } from "./product-card";
import { Reveal } from "./reveal";

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");

/** Junta singular e plural: "rações" e "ração" viram "racao"; "roupinhas" vira "roupinha". */
const stem = (word: string) => word.replace(/(oes|aes)$/, "ao").replace(/ns$/, "m").replace(/s$/, "");

const words = (s: string) =>
  normalize(s)
    .split(/[^a-z0-9-]+/)
    .filter(Boolean)
    .map(stem);

export function Catalog() {
  const [filter, setFilter] = useState<CatalogFilter>("todos");
  const [query, setQuery] = useState("");

  useEffect(() => onCatalogFilter((f) => {
    setFilter(f);
    setQuery("");
  }), []);

  const counts = useMemo(() => {
    const c: Record<string, number> = { todos: products.length };
    for (const p of products) c[p.category] = (c[p.category] ?? 0) + 1;
    return c;
  }, []);

  const visible = useMemo(() => {
    const q = query.trim();
    return products.filter((p) => {
      if (filter !== "todos" && p.category !== filter) return false;
      if (!q) return true;
      const hay = words([p.name, p.tag, p.description, p.brand ?? "", categoryLabel(p.category), ...(p.colors ?? [])].join(" "));
      return words(q).every((w) => hay.some((h) => h.startsWith(w) || h.includes(w)));
    });
  }, [filter, query]);

  const chips: { id: CatalogFilter; label: string }[] = [{ id: "todos", label: "Todos" }, ...categories];

  return (
    <section id="produtos" aria-labelledby="produtos-titulo" className="relative scroll-mt-20 bg-white py-20 sm:py-28">
      <div className="bg-paws pointer-events-none absolute inset-0 opacity-60" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-lg font-bold text-orange-600">Nossa vitrine</p>
          <h2 id="produtos-titulo" className="mt-1 font-display text-4xl font-extrabold leading-tight text-blue-900 sm:text-5xl">
            Produtos para o seu <span className="text-brand-gradient">melhor amigo</span>
          </h2>
          <p className="mt-4 text-lg text-blue-950/70">
            Escolha, toque em <strong>Consultar pelo WhatsApp</strong> e a nossa equipe responde com preço e disponibilidade.
          </p>
        </Reveal>

        {/* Busca + filtros */}
        <Reveal delay={0.1} className="sticky top-[72px] z-30 mt-10 rounded-[1.75rem] bg-white/85 p-3 shadow-[0_12px_40px_-20px_rgba(13,31,92,0.35)] ring-1 ring-blue-900/[0.06] backdrop-blur-xl sm:top-[84px]">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <label className="relative flex-1">
              <span className="sr-only">Buscar produtos</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-blue-900/40" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar: roupinha, mordedor, escova..."
                className="h-12 w-full rounded-2xl bg-cream pl-12 pr-11 text-base font-semibold text-blue-950 outline-none ring-2 ring-transparent transition placeholder:font-normal placeholder:text-blue-900/40 focus:bg-white focus:ring-orange-400"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Limpar busca"
                  className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full bg-blue-900/10 text-blue-900 transition hover:bg-orange-500 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
            <LayoutGroup id="chips">
              <div role="group" aria-label="Filtrar por categoria" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-0.5">
                {chips.map((c) => {
                  const on = filter === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setFilter(c.id)}
                      className={clsx(
                        "relative shrink-0 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition active:scale-95",
                        on ? "text-white" : "text-blue-900 hover:bg-orange-50",
                      )}
                    >
                      {on && (
                        <motion.span
                          layoutId="chip-bg"
                          className="absolute inset-0 rounded-2xl bg-gradient-to-b from-orange-400 to-orange-600 shadow-md shadow-orange-600/30"
                          transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className="relative">
                        {c.label}
                        <span className={clsx("ml-1.5 text-xs", on ? "text-white/80" : "text-blue-900/45")}>{counts[c.id] ?? 0}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>
        </Reveal>

        <p className="sr-only" aria-live="polite">
          {visible.length} {visible.length === 1 ? "produto encontrado" : "produtos encontrados"}
        </p>

        <motion.div layout className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </AnimatePresence>
        </motion.div>

        {visible.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-6 max-w-md rounded-3xl bg-orange-50 p-8 text-center ring-1 ring-orange-200">
            <p className="font-display text-2xl font-bold text-blue-900">Não encontramos “{query}” na vitrine</p>
            <p className="mt-2 text-blue-950/70">A loja tem mais produtos do que os do site. Pergunte direto para a nossa equipe!</p>
            <a
              href={whatsappLink(`Olá! Vim pelo site da AMICÃO PET SHOP e procuro: ${query}. Vocês têm?`)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-2xl bg-[#1faa59] px-5 py-3 font-extrabold text-white transition hover:bg-[#178f4a] active:scale-95"
            >
              <WhatsappIcon className="h-5 w-5" /> Perguntar pelo WhatsApp
            </a>
          </motion.div>
        )}

        <p className="mt-10 text-center text-sm text-blue-900/55">
          Preços, cores, tamanhos e estoque podem mudar. Confirme sempre pelo WhatsApp antes de ir à loja.
        </p>
      </div>
    </section>
  );
}
