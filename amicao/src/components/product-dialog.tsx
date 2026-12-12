"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X, ZoomIn } from "lucide-react";
import clsx from "clsx";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { categoryLabel, startingPrice, type Product } from "@/data/products";
import { formatPrice, productWhatsappLink } from "@/lib/whatsapp";
import { WhatsappIcon } from "./icons";

type Ctx = { open: (p: Product) => void };
const ProductDialogContext = createContext<Ctx>({ open: () => {} });

export function useProductDialog() {
  return useContext(ProductDialogContext);
}

export function ProductDialogProvider({ children }: { children: React.ReactNode }) {
  const [product, setProduct] = useState<Product | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  const open = useCallback((p: Product) => {
    lastFocus.current = document.activeElement as HTMLElement | null;
    setProduct(p);
  }, []);
  const close = useCallback(() => {
    setProduct(null);
    lastFocus.current?.focus?.();
  }, []);

  return (
    <ProductDialogContext.Provider value={{ open }}>
      {children}
      <AnimatePresence>{product && <ProductDialog key={product.id} product={product} onClose={close} />}</AnimatePresence>
    </ProductDialogContext.Provider>
  );
}

function ProductDialog({ product, onClose }: { product: Product; onClose: () => void }) {
  const [active, setActive] = useState(0);
  const [variant, setVariant] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // Fecha com Esc, prende o foco dentro da janela e trava a rolagem do fundo
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && panelRef.current) {
        const els = panelRef.current.querySelectorAll<HTMLElement>("a[href],button:not([disabled])");
        if (!els.length) return;
        const first = els[0];
        const last = els[els.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const selected = product.variants?.find((v) => v.label === variant) ?? null;
  const price = selected ? selected.price : startingPrice(product);
  const fromLabel = !selected && product.variants?.length ? "a partir de " : "";
  const image = product.images[active];
  const variantText = selected ? `${product.variantLabel ?? "Opção"} ${selected.label}` : undefined;

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <button aria-label="Fechar" tabIndex={-1} onClick={onClose} className="absolute inset-0 bg-blue-950/55 backdrop-blur-sm" />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="produto-titulo"
        className="relative z-10 max-h-[92dvh] w-full max-w-4xl overflow-y-auto rounded-t-[2rem] bg-white shadow-2xl sm:rounded-[2rem]"
        initial={{ y: 60, scale: 0.97, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 40, scale: 0.98, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 28 }}
      >
        <button
          onClick={onClose}
          data-autofocus
          aria-label="Fechar detalhes do produto"
          className="absolute right-4 top-4 z-20 grid h-11 w-11 place-items-center rounded-full bg-white/90 text-blue-900 shadow-md ring-1 ring-blue-900/10 transition hover:rotate-90 hover:bg-orange-50"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid gap-0 md:grid-cols-2">
          <div className="flex flex-col justify-center bg-white p-5 sm:p-8">
            {image && <ZoomImage key={image.base} base={image.base} alt={image.alt} />}
            {product.images.length > 1 && (
              <div className="mt-4 flex gap-3" role="tablist" aria-label="Fotos do produto">
                {product.images.map((img, i) => (
                  <button
                    key={img.base}
                    role="tab"
                    aria-selected={i === active}
                    aria-label={`Foto ${i + 1}`}
                    onClick={() => setActive(i)}
                    className={clsx(
                      "h-20 w-20 overflow-hidden rounded-2xl border-2 bg-white p-1 transition",
                      i === active ? "border-orange-500 shadow-md" : "border-blue-900/10 hover:border-orange-300",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`${img.base}-600.webp`} alt="" className="h-full w-full object-contain" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5 bg-gradient-to-b from-orange-50 to-cream p-6 sm:p-8 md:rounded-r-[2rem]">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-orange-600">
                {categoryLabel(product.category)}
                {product.tag !== categoryLabel(product.category) ? ` · ${product.tag}` : ""}
              </p>
              <h2 id="produto-titulo" className="mt-1 font-display text-3xl font-extrabold leading-tight text-blue-900 sm:text-4xl">
                {product.name}
              </h2>
              {product.brand && <p className="mt-1 text-sm font-semibold text-blue-900/60">Marca: {product.brand}</p>}
            </div>

            <p className="text-base leading-relaxed text-blue-950/80">{product.description}</p>

            {product.colors && (
              <div>
                <p className="mb-2 text-sm font-bold text-blue-900">Cores na foto</p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((c) => (
                    <span key={c} className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-blue-900 ring-1 ring-blue-900/10">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {product.variants && (
              <fieldset>
                <legend className="mb-2 text-sm font-bold text-blue-900">
                  Escolha o {product.variantLabel?.toLowerCase() ?? "tamanho"}
                </legend>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => {
                    const on = v.label === variant;
                    return (
                      <button
                        key={v.label}
                        type="button"
                        aria-pressed={on}
                        onClick={() => setVariant(on ? null : v.label)}
                        className={clsx(
                          "rounded-2xl px-4 py-2 text-left text-sm font-bold ring-2 transition active:scale-95",
                          on ? "bg-blue-600 text-white ring-blue-600 shadow-lg shadow-blue-600/25" : "bg-white text-blue-900 ring-blue-900/10 hover:ring-orange-400",
                        )}
                      >
                        <span className="block font-display text-base">{v.label}</span>
                        {v.price != null && <span className={clsx("block text-xs", on ? "text-white/80" : "text-blue-900/60")}>{formatPrice(v.price)}</span>}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            <div className="mt-auto rounded-3xl bg-white p-5 ring-1 ring-orange-200">
              <p className="text-sm font-semibold text-blue-900/60">{price != null ? "Preço" : "Preço e disponibilidade"}</p>
              <p className="font-display text-3xl font-extrabold text-blue-900">
                {price != null ? (
                  <>
                    <span className="text-base font-bold text-blue-900/60">{fromLabel}</span>
                    {formatPrice(price)}
                  </>
                ) : (
                  "Consulte pelo WhatsApp"
                )}
              </p>
              <a
                href={productWhatsappLink(product.name, variantText)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#1faa59] px-5 py-4 font-display text-lg font-bold text-white shadow-lg shadow-green-700/25 transition hover:-translate-y-0.5 hover:bg-[#178f4a] active:scale-[0.98]"
              >
                <WhatsappIcon className="h-6 w-6" />
                Consultar pelo WhatsApp
              </a>
              <p className="mt-3 text-center text-xs text-blue-900/55">
                {selected ? `A mensagem já vai com o tamanho ${selected.label}.` : "Confirme cores, tamanhos e estoque com a nossa equipe."}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Zoom: no computador acompanha o mouse; no celular, toque para ampliar e toque de novo para voltar. */
function ZoomImage({ base, alt }: { base: string; alt: string }) {
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");

  const setFromPoint = (clientX: number, clientY: number, el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    setOrigin(`${((clientX - r.left) / r.width) * 100}% ${((clientY - r.top) / r.height) * 100}%`);
  };

  return (
    <div
      className={clsx("group relative aspect-square overflow-hidden rounded-3xl bg-white", zoom ? "cursor-zoom-out" : "cursor-zoom-in")}
      onPointerMove={(e) => {
        if (e.pointerType === "mouse") setFromPoint(e.clientX, e.clientY, e.currentTarget);
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setZoom(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setZoom(false)}
      onClick={(e) => {
        setFromPoint(e.clientX, e.clientY, e.currentTarget);
        setZoom((z) => !z);
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`${base}-1200.webp`}
        alt={alt}
        width={1200}
        height={1200}
        draggable={false}
        className="h-full w-full select-none object-contain transition-transform duration-300 ease-out"
        style={{ transform: zoom ? "scale(2.2)" : "scale(1)", transformOrigin: origin }}
      />
      <span className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-blue-950/70 px-3 py-1.5 text-xs font-semibold text-white opacity-90 backdrop-blur transition group-hover:opacity-0">
        <ZoomIn className="h-3.5 w-3.5" /> Toque ou passe o mouse para ampliar
      </span>
    </div>
  );
}
