"use client";

import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from "framer-motion";
import { ArrowRight, Heart, MapPin, PawPrint } from "lucide-react";
import { useRef } from "react";
import { siteConfig } from "@/config/site";
import { whatsappLink } from "@/lib/whatsapp";
import { PawIcon, WhatsappIcon } from "./icons";

const ease = [0.22, 1, 0.36, 1] as const;

/** Profundidade: cada camada se move um pouco diferente com o mouse e com a rolagem. */
function useDepth(mx: MotionValue<number>, my: MotionValue<number>, depth: number) {
  const x = useSpring(useTransform(mx, [-1, 1], [-depth, depth]), { stiffness: 80, damping: 18 });
  const y = useSpring(useTransform(my, [-1, 1], [-depth, depth]), { stiffness: 80, damping: 18 });
  return { x, y };
}

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const scrollLogo = useTransform(scrollYProgress, [0, 1], [0, 90]);
  const scrollBack = useTransform(scrollYProgress, [0, 1], [0, -140]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, 0.2]);

  const logo = useDepth(mx, my, 10);
  const dog = useDepth(mx, my, 28);
  const cat = useDepth(mx, my, 22);
  const prod = useDepth(mx, my, 36);
  const blob = useDepth(mx, my, -18);

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  return (
    <section
      id="inicio"
      ref={ref}
      onPointerMove={onMove}
      aria-labelledby="hero-titulo"
      className="relative isolate overflow-hidden bg-gradient-to-b from-orange-100 via-cream to-cream pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36"
    >
      {/* Fundo: manchas de cor + patinhas */}
      <motion.div aria-hidden style={{ y: scrollBack }} className="pointer-events-none absolute inset-0 -z-10">
        <motion.div style={blob} className="absolute -right-32 -top-24 h-[34rem] w-[34rem] rounded-full bg-orange-300/40 blur-3xl" />
        <motion.div style={blob} className="absolute -left-40 top-40 h-[28rem] w-[28rem] rounded-full bg-blue-200/50 blur-3xl" />
        <div className="bg-paws absolute inset-0" />
      </motion.div>
      <FloatingPaws />

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:px-8">
        {/* Texto */}
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease, delay: 0.25 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-sm font-bold text-blue-900 shadow-sm ring-1 ring-orange-200 backdrop-blur"
          >
            <MapPin className="h-4 w-4 text-orange-500" /> Pet shop em {siteConfig.address.city} · {siteConfig.address.state}
          </motion.p>

          <h1 id="hero-titulo" className="mt-5 font-display text-[2.6rem] font-extrabold leading-[1.02] tracking-tight text-blue-900 sm:text-6xl lg:text-[4.4rem]">
            {["Tudo que seu", "melhor amigo", "precisa está aqui!"].map((line, i) => (
              <motion.span
                key={line}
                className="block"
                initial={{ opacity: 0, y: 40, rotateX: -40 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.8, ease, delay: 0.35 + i * 0.12 }}
              >
                {i === 1 ? (
                  <span className="relative inline-block">
                    <span className="text-brand-gradient">{line}</span>
                    <motion.svg
                      aria-hidden
                      viewBox="0 0 300 20"
                      className="absolute -bottom-2 left-0 h-4 w-full text-orange-500"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                    >
                      <motion.path
                        d="M4 14 C 80 2, 200 2, 296 12"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="7"
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.9, delay: 1.1, ease }}
                      />
                    </motion.svg>
                  </span>
                ) : (
                  line
                )}
              </motion.span>
            ))}
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.8 }}
            className="mx-auto mt-6 max-w-xl text-lg font-semibold text-blue-950/75 sm:text-xl lg:mx-0"
          >
            Carinho, cuidado e diversão para quem faz parte da família.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease, delay: 0.95 }}
            className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center lg:justify-start"
          >
            <a
              href="#produtos"
              className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-b from-orange-400 to-orange-600 px-7 py-4 font-display text-lg font-bold text-white shadow-xl shadow-orange-600/30 transition hover:-translate-y-1 hover:shadow-2xl active:scale-95"
            >
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/35 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
              <PawPrint className="h-5 w-5" /> Conheça nossos produtos
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </a>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-7 py-4 font-display text-lg font-bold text-blue-900 shadow-lg ring-2 ring-blue-600/15 transition hover:-translate-y-1 hover:ring-blue-600/40 active:scale-95"
            >
              <WhatsappIcon className="h-5 w-5 text-[#1faa59]" /> Fale com a gente
            </a>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-bold text-blue-900/70 lg:justify-start"
          >
            <li className="flex items-center gap-1.5"><Heart className="h-4 w-4 text-orange-500" /> Cães e gatos</li>
            <li className="flex items-center gap-1.5"><WhatsappIcon className="h-4 w-4 text-[#1faa59]" /> Atendimento pelo WhatsApp</li>
            <li className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-blue-600" /> Loja física em Salvador</li>
          </motion.ul>
        </div>

        {/* Composição visual: logo + personagens + produtos flutuando */}
        <motion.div style={{ y: scrollLogo, opacity: fade }} className="relative order-1 mx-auto w-full max-w-[560px] lg:order-2">
          <div className="relative aspect-[1341/1018]">
            <motion.div
              aria-hidden
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1.1, ease, delay: 0.1 }}
              className="absolute inset-[6%] rounded-full bg-gradient-to-br from-white via-orange-50 to-orange-200 shadow-[inset_0_-20px_60px_rgba(255,122,15,0.25)]"
            />
            <motion.div style={logo} className="absolute inset-0">
              <motion.img
                src="/images/brand/logo-transparent-800.webp"
                srcSet="/images/brand/logo-transparent-480.webp 480w, /images/brand/logo-transparent-800.webp 800w, /images/brand/logo-transparent-1080.webp 1080w"
                sizes="(min-width: 1024px) 560px, 92vw"
                alt="AMICÃO PET SHOP — mascote abraçando cachorro, gato, coelho, hamster e papagaio"
                width={1341}
                height={1018}
                fetchPriority="high"
                decoding="async"
                initial={{ opacity: 0, scale: 0.85, y: 30, rotate: -3 }}
                animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.2 }}
                className="relative h-full w-full object-contain drop-shadow-[0_30px_40px_rgba(200,67,10,0.28)]"
              />
            </motion.div>

            {/* Personagens da marca */}
            <Bubble src="/images/brand/personagem-cachorro.webp" alt="" style={dog} className="-left-2 top-[2%] h-20 w-20 sm:h-24 sm:w-24 lg:-left-10" delay={0.9} rotate={-8} />
            <Bubble src="/images/brand/personagem-gato.webp" alt="" style={cat} className="-right-1 top-[-4%] h-16 w-16 sm:h-20 sm:w-20 lg:-right-6" delay={1.05} rotate={10} slow />

            {/* Produtos reais surgindo */}
            <FloatingProduct src="/images/products/acessorios/peitoral-guia-rosa-recorte-600.webp" style={prod} className="-left-1 top-[34%] hidden w-[19%] sm:block lg:-left-16" delay={1.2} rotate={-10} />
            <FloatingProduct src="/images/products/acessorios/escova-dupla-cerdas-pinos-recorte-600.webp" style={prod} className="-right-1 top-[30%] hidden w-[19%] sm:block lg:-right-14" delay={1.35} rotate={12} />
          </div>
        </motion.div>
      </div>

      {/* Onda de transição */}
      <svg aria-hidden viewBox="0 0 1440 80" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-10 w-full text-white sm:h-16">
        <path fill="currentColor" d="M0 50 C 240 90, 480 10, 720 40 S 1200 80, 1440 30 V80 H0 Z" />
      </svg>
    </section>
  );
}

function Bubble({ src, alt, style, className, delay, rotate, slow }: { src: string; alt: string; style: { x: MotionValue<number>; y: MotionValue<number> }; className: string; delay: number; rotate: number; slow?: boolean }) {
  return (
    <motion.div style={style} className={`absolute z-10 ${className}`}>
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 12, delay }}
        className="h-full w-full"
      >
        <div
          className={`h-full w-full overflow-hidden rounded-full border-4 border-white bg-white shadow-[0_18px_30px_-10px_rgba(13,31,92,0.45)] ring-4 ring-orange-400/70 ${slow ? "animate-float-slow" : "animate-float"}`}
          style={{ ["--r" as string]: `${rotate}deg` }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} width={160} height={160} className="h-full w-full object-cover" decoding="async" />
        </div>
      </motion.div>
    </motion.div>
  );
}

function FloatingProduct({ src, style, className, delay, rotate }: { src: string; style: { x: MotionValue<number>; y: MotionValue<number> }; className: string; delay: number; rotate: number }) {
  return (
    <motion.div style={style} className={`absolute z-10 ${className}`}>
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.6 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 14, delay }}
      >
        <div className="animate-float-slow rounded-[1.5rem] bg-white p-2 shadow-[0_20px_40px_-14px_rgba(13,31,92,0.4)] ring-1 ring-orange-200" style={{ ["--r" as string]: `${rotate}deg` }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="" width={300} height={300} className="aspect-square w-full object-contain" decoding="async" />
        </div>
      </motion.div>
    </motion.div>
  );
}

const paws = [
  { left: "6%", top: "22%", size: 28, delay: 0, rot: -20 },
  { left: "44%", top: "12%", size: 20, delay: 0.8, rot: 15 },
  { left: "88%", top: "70%", size: 26, delay: 1.6, rot: 25 },
  { left: "52%", top: "86%", size: 22, delay: 2.2, rot: -10 },
  { left: "14%", top: "78%", size: 18, delay: 1.1, rot: 30 },
];

function FloatingPaws() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 hidden sm:block">
      {paws.map((p, i) => (
        <motion.div
          key={i}
          className="absolute text-orange-400/35"
          style={{ left: p.left, top: p.top, rotate: p.rot, width: p.size, height: p.size }}
          initial={{ opacity: 0, scale: 0.4 }}
          animate={{ opacity: [0, 1, 1, 0], scale: [0.4, 1, 1, 0.8], y: [0, -10, -20, -30] }}
          transition={{ duration: 6, delay: p.delay, repeat: Infinity, repeatDelay: 1.5, ease: "easeInOut" }}
        >
          <PawIcon className="h-full w-full" />
        </motion.div>
      ))}
    </div>
  );
}
