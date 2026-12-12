"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { Eye, Sparkles } from "lucide-react";
import { categoryLabel, categoryWhatsappLabel, startingPrice, type Product } from "@/data/products";
import { categoryWhatsappLink, formatPrice, productWhatsappLink } from "@/lib/whatsapp";
import { WhatsappIcon } from "./icons";
import { FoodBagIllustration } from "./illustrations";
import { ProductImage } from "./product-image";
import { useProductDialog } from "./product-dialog";

export function ProductCard({ product }: { product: Product }) {
  const { open } = useProductDialog();
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 220, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 220, damping: 20 });
  const glareX = useTransform(mx, (v) => `${v * 100}%`);
  const glareY = useTransform(my, (v) => `${v * 100}%`);
  const glare = useTransform([glareX, glareY], ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,0.55), transparent 55%)`);

  const price = startingPrice(product);
  const from = product.price == null && product.variants?.length ? "a partir de " : "";
  const image = product.images[0];

  const onMove = (e: React.PointerEvent<HTMLElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1000 }}
      className="h-full"
    >
      <motion.div
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        whileTap={{ scale: 0.985 }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_10px_30px_-12px_rgba(13,31,92,0.25)] ring-1 ring-blue-900/[0.07] transition-shadow duration-300 hover:shadow-[0_24px_50px_-18px_rgba(242,90,13,0.45)]"
      >
        {/* Foto */}
        <div className="relative aspect-square overflow-hidden bg-white">
          {image ? (
            <button
              type="button"
              onClick={() => open(product)}
              className="block h-full w-full p-3"
              aria-label={`Ver detalhes: ${product.name}`}
            >
              <motion.div style={{ translateZ: 40 }} className="h-full w-full transition-transform duration-500 group-hover:scale-[1.06]">
                <ProductImage image={image} />
              </motion.div>
            </button>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-orange-50 to-cream-dark p-6">
              <FoodBagIllustration className="h-3/4 w-3/4" label={product.name} />
              <span className="mt-1 text-xs font-bold uppercase tracking-wider text-blue-900/50">Foto em breve</span>
            </div>
          )}
          <motion.div aria-hidden style={{ background: glare }} className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <span className="absolute left-3 top-3 rounded-full bg-blue-900/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-white backdrop-blur">
            {categoryLabel(product.category)}
          </span>
          {!product.demo && (
            <button
              type="button"
              onClick={() => open(product)}
              aria-label={`Ampliar foto: ${product.name}`}
              className="absolute bottom-3 right-3 grid h-11 w-11 place-items-center rounded-full bg-white/95 text-orange-600 shadow-md ring-1 ring-orange-200 transition hover:bg-orange-500 hover:text-white active:scale-90 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
            >
              <Eye className="h-5 w-5" />
            </button>
          )}
          {product.demo && (
            <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-orange-500 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">
              <Sparkles className="h-3 w-3" /> Exemplo
            </span>
          )}
        </div>

        {/* Texto */}
        <div className="flex flex-1 flex-col gap-2 p-5" style={{ transform: "translateZ(20px)" }}>
          <p className="text-xs font-bold uppercase tracking-wider text-orange-600">
            {[product.tag !== categoryLabel(product.category) ? product.tag : null, product.brand].filter(Boolean).join(" · ") || categoryLabel(product.category)}
          </p>
          <h3 className="font-display text-xl font-bold leading-snug text-blue-900">{product.name}</h3>
          <p className="line-clamp-3 text-sm leading-relaxed text-blue-950/70">{product.description}</p>

          <div className="mt-auto pt-3">
            <p className="font-display text-2xl font-extrabold text-blue-900">
              {price != null ? (
                <>
                  <span className="text-sm font-bold text-blue-900/55">{from}</span>
                  {formatPrice(price)}
                </>
              ) : (
                <span className="text-lg text-blue-900/70">{product.demo ? "Consulte as opções" : "Consulte o preço"}</span>
              )}
            </p>
            <div className="mt-3 flex gap-2">
              <a
                href={product.demo ? categoryWhatsappLink(categoryWhatsappLabel(product.category)) : productWhatsappLink(product.name)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-[#1faa59] px-3 py-3 text-sm font-extrabold text-white shadow-md shadow-green-700/20 transition hover:-translate-y-0.5 hover:bg-[#178f4a] active:scale-95"
              >
                <WhatsappIcon className="h-5 w-5" />
                {product.demo ? `Perguntar sobre ${categoryWhatsappLabel(product.category)}` : "Consultar pelo WhatsApp"}
              </a>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.article>
  );
}
