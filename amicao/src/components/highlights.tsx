"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { CategoryId } from "@/data/products";
import { goToCatalog } from "./catalog-events";
import { FoodBowlIllustration } from "./illustrations";
import { Reveal } from "./reveal";

type Card = {
  title: string;
  text: string;
  cta: string;
  filter: CategoryId;
  bg: string;
  accent: string;
  visual: React.ReactNode;
};

const cards: Card[] = [
  {
    title: "Alimentação",
    text: "Tudo para uma alimentação adequada, para cães e gatos de todas as fases.",
    cta: "Ver rações",
    filter: "racoes",
    bg: "from-orange-100 via-orange-50 to-white",
    accent: "text-orange-600",
    visual: <FoodBowlIllustration className="h-full w-full drop-shadow-xl" />,
  },
  {
    title: "Estilo",
    text: "Roupinhas e acessórios para seu pet ficar confortável e cheio de charme.",
    cta: "Ver roupinhas",
    filter: "roupinhas",
    bg: "from-blue-100 via-blue-50 to-white",
    accent: "text-blue-600",
    visual: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/images/products/roupinhas/roupa-pos-cirurgica-ziper-recorte-600.webp" alt="Roupinhas para pet nas cores verde, vermelho e azul" width={600} height={600} loading="lazy" decoding="async" className="h-full w-full object-contain drop-shadow-xl" />
    ),
  },
  {
    title: "Diversão",
    text: "Brinquedos para brincar, morder e gastar energia — alegria garantida.",
    cta: "Ver brinquedos",
    filter: "brinquedos",
    bg: "from-amber-100 via-orange-50 to-white",
    accent: "text-orange-600",
    visual: (
      // eslint-disable-next-line @next/next/no-img-element
      <img src="/images/products/brinquedos/mordedor-corda-bola-tenis-recorte-600.webp" alt="Mordedor de corda com bola de tênis" width={600} height={600} loading="lazy" decoding="async" className="h-full w-full object-contain drop-shadow-xl" />
    ),
  },
];

export function Highlights() {
  return (
    <section id="destaques" aria-labelledby="destaques-titulo" className="relative scroll-mt-20 bg-white pb-6 pt-20 sm:pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="font-display text-lg font-bold text-orange-600">Feito para cada momento</p>
          <h2 id="destaques-titulo" className="mt-1 font-display text-4xl font-extrabold leading-tight text-blue-900 sm:text-5xl">
            Comer, passear, <span className="text-brand-gradient">brincar</span>
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.12}>
              <motion.button
                type="button"
                onClick={() => goToCatalog(c.filter)}
                whileHover={{ y: -8 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
                className={`group relative flex h-full w-full flex-col overflow-hidden rounded-[2rem] bg-gradient-to-b ${c.bg} p-7 text-left shadow-[0_16px_40px_-22px_rgba(13,31,92,0.4)] ring-1 ring-blue-900/[0.06]`}
              >
                <div className="relative mx-auto aspect-[4/3] w-full max-w-[300px]">
                  <div className="absolute inset-x-8 bottom-2 h-6 rounded-full bg-blue-900/10 blur-md transition-all duration-500 group-hover:inset-x-14 group-hover:bg-blue-900/5" />
                  <div className="relative h-full w-full transition-transform duration-500 ease-out group-hover:-translate-y-3 group-hover:rotate-[-3deg] group-hover:scale-105">
                    {c.visual}
                  </div>
                </div>
                <h3 className={`mt-4 font-display text-3xl font-extrabold ${c.accent}`}>{c.title}</h3>
                <p className="mt-2 text-base leading-relaxed text-blue-950/75">{c.text}</p>
                <span className="mt-5 inline-flex items-center gap-2 font-display text-lg font-bold text-blue-900">
                  {c.cta}
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-blue-900 text-white transition-all duration-300 group-hover:translate-x-1 group-hover:bg-orange-500">
                    <ArrowRight className="h-4 w-4" />
                  </span>
                </span>
              </motion.button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
