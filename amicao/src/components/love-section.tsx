"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Heart, HeartHandshake, PawPrint, Smile } from "lucide-react";
import { useRef } from "react";
import { whatsappLink } from "@/lib/whatsapp";
import { PawIcon, WhatsappIcon } from "./icons";
import { Reveal } from "./reveal";

const values = [
  { icon: HeartHandshake, title: "Atendimento com carinho", text: "Tiramos suas dúvidas com calma, pelo WhatsApp ou na loja." },
  { icon: PawPrint, title: "Para cães e gatos", text: "Alimentação, roupinhas, acessórios e brinquedos em um só lugar." },
  { icon: Smile, title: "Pet feliz, família feliz", text: "Produtos escolhidos para o dia a dia do seu melhor amigo." },
];

const hearts = [
  { left: "8%", top: "18%", d: 0, s: 22 },
  { left: "86%", top: "10%", d: 1.2, s: 28 },
  { left: "92%", top: "62%", d: 2.1, s: 18 },
  { left: "4%", top: "70%", d: 0.7, s: 24 },
];

export function LoveSection() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const rotate = useTransform(scrollYProgress, [0, 1], [-4, 4]);

  return (
    <section id="sobre" ref={ref} aria-labelledby="sobre-titulo" className="relative isolate scroll-mt-20 overflow-hidden bg-gradient-to-br from-blue-800 via-blue-700 to-blue-900 py-20 text-white sm:py-28">
      <div aria-hidden className="absolute inset-0 -z-10 opacity-[0.08] [background-image:radial-gradient(#fff_1.5px,transparent_1.5px)] [background-size:26px_26px]" />
      <div aria-hidden className="absolute -left-24 top-1/3 -z-10 h-96 w-96 rounded-full bg-blue-400/25 blur-3xl" />
      <div aria-hidden className="absolute -bottom-32 right-0 -z-10 h-[28rem] w-[28rem] rounded-full bg-blue-400/30 blur-3xl" />

      {hearts.map((h, i) => (
        <motion.div
          key={i}
          aria-hidden
          className="absolute text-orange-400"
          style={{ left: h.left, top: h.top }}
          animate={{ y: [0, -16, 0], scale: [1, 1.15, 1], rotate: [0, 8, 0] }}
          transition={{ duration: 4 + i, repeat: Infinity, delay: h.d, ease: "easeInOut" }}
        >
          <Heart style={{ width: h.s, height: h.s }} fill="currentColor" />
        </motion.div>
      ))}

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <motion.div style={{ y, rotate }} className="relative mx-auto w-full max-w-xl">
          <div aria-hidden className="absolute inset-x-[8%] bottom-[6%] top-[18%] rounded-[45%] bg-gradient-to-b from-orange-300 to-orange-500 shadow-[0_30px_80px_-20px_rgba(255,122,15,0.7)]" />
          <PawIcon className="absolute -right-2 top-4 h-14 w-14 animate-wiggle text-white/80" />
          <motion.img
            src="/images/brand/mascote-amicao-600.webp"
            srcSet="/images/brand/mascote-amicao-600.webp 600w, /images/brand/mascote-amicao.webp 1090w"
            sizes="(min-width: 1024px) 560px, 92vw"
            alt="Mascote da AMICÃO PET SHOP abraçando um cachorro, um gato, um coelho, um hamster e um papagaio"
            width={1090}
            height={640}
            loading="lazy"
            decoding="async"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ type: "spring", stiffness: 80, damping: 14 }}
            className="relative w-full drop-shadow-[0_24px_30px_rgba(8,19,56,0.5)]"
          />
        </motion.div>

        <div>
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 font-display font-bold text-orange-200 ring-1 ring-white/15">
              <Heart className="h-4 w-4" fill="currentColor" /> Amor pelos pets
            </p>
            <h2 id="sobre-titulo" className="mt-5 font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl">
              Mais que uma loja, um lugar feito para quem <span className="text-orange-300">ama os animais.</span>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-blue-50/90 sm:text-xl">
              Seu pet merece carinho, cuidado e produtos de qualidade. Na AMICÃO PET SHOP, você encontra opções para deixar a vida do seu melhor amigo ainda mais feliz.
            </p>
          </Reveal>

          <ul className="mt-8 grid gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {values.map((v, i) => (
              <Reveal as="li" key={v.title} delay={0.1 * i} className="rounded-3xl bg-white/[0.08] p-5 ring-1 ring-white/10 backdrop-blur transition hover:bg-white/[0.13]">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-900/30">
                  <v.icon className="h-6 w-6" />
                </span>
                <h3 className="mt-3 font-display text-lg font-bold">{v.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-blue-50/75">{v.text}</p>
              </Reveal>
            ))}
          </ul>

          <Reveal delay={0.2}>
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-9 inline-flex items-center gap-2 rounded-2xl px-7 py-4 font-display text-lg font-bold bg-[#1e9e50] text-white shadow-lg shadow-green-700/25 hover:bg-[#167f3f] transition hover:-translate-y-1 active:scale-95"
            >
              <WhatsappIcon className="h-6 w-6" /> Converse com a nossa equipe
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
