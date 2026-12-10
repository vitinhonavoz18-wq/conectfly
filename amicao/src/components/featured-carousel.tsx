"use client";

import { ChevronLeft, ChevronRight, Eye } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { products, startingPrice } from "@/data/products";
import { formatPrice } from "@/lib/whatsapp";
import { useProductDialog } from "./product-dialog";
import { Reveal } from "./reveal";

const featured = products.filter((p) => p.featured && p.cutout);

const tints = ["from-orange-200 to-orange-50", "from-blue-200 to-blue-50", "from-amber-200 to-orange-50", "from-sky-200 to-blue-50"];

export function FeaturedCarousel() {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const { open } = useProductDialog();

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 });
  }, []);

  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [update]);

  const scrollBy = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.clientWidth ?? 300) + 20), behavior: "smooth" });
  };

  if (!featured.length) return null;

  return (
    <section aria-labelledby="vitrine-titulo" className="overflow-hidden bg-white pb-4 pt-16 sm:pt-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="flex items-end justify-between gap-4">
          <div>
            <p className="font-display text-lg font-bold text-orange-600">Direto da loja</p>
            <h2 id="vitrine-titulo" className="font-display text-3xl font-extrabold text-blue-900 sm:text-4xl">
              Destaques da vitrine
            </h2>
          </div>
          <div className={edge.start && edge.end ? "hidden" : "hidden gap-2 sm:flex"}>
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              disabled={edge.start}
              aria-label="Produtos anteriores"
              className="grid h-12 w-12 place-items-center rounded-full bg-white text-blue-900 shadow-md ring-1 ring-blue-900/10 transition hover:bg-orange-500 hover:text-white active:scale-90 disabled:pointer-events-none disabled:opacity-35"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              disabled={edge.end}
              aria-label="Próximos produtos"
              className="grid h-12 w-12 place-items-center rounded-full bg-white text-blue-900 shadow-md ring-1 ring-blue-900/10 transition hover:bg-orange-500 hover:text-white active:scale-90 disabled:pointer-events-none disabled:opacity-35"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>
        </Reveal>
      </div>

      <ul
        ref={track}
        onScroll={update}
        aria-label="Produtos em destaque"
        className="no-scrollbar mx-auto mt-8 flex max-w-7xl snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-8 sm:px-6 lg:px-8"
      >
        {featured.map((p, i) => {
          const price = startingPrice(p);
          return (
            <li key={p.id} className="w-[74%] shrink-0 snap-start sm:w-[42%] lg:w-[calc(25%-15px)]">
              <button
                type="button"
                onClick={() => open(p)}
                className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[2rem] bg-gradient-to-br ${tints[i % tints.length]} p-5 text-left shadow-[0_14px_36px_-20px_rgba(13,31,92,0.45)] transition duration-300 hover:-translate-y-1.5 active:scale-[0.98]`}
              >
                <div className="relative aspect-square">
                  <div className="absolute inset-[12%] rounded-full bg-white/70 blur-xl" />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={`${p.cutout}-600.webp`}
                    alt={p.images[0]?.alt ?? p.name}
                    width={600}
                    height={600}
                    loading="lazy"
                    decoding="async"
                    className="relative h-full w-full object-contain drop-shadow-[0_18px_20px_rgba(13,31,92,0.25)] transition-transform duration-500 group-hover:-rotate-3 group-hover:scale-110"
                  />
                </div>
                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-orange-700">{p.tag}</p>
                <h3 className="font-display text-lg font-bold leading-snug text-blue-900">{p.name}</h3>
                <div className="mt-2 flex items-center justify-between">
                  <span className="font-display text-lg font-extrabold text-blue-900">
                    {price != null ? `${p.variants?.length ? "a partir de " : ""}${formatPrice(price)}` : "Consulte"}
                  </span>
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-blue-900 shadow transition group-hover:bg-blue-900 group-hover:text-white">
                    <Eye className="h-5 w-5" />
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
