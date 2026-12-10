"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import clsx from "clsx";
import { useEffect, useState } from "react";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsappIcon } from "./icons";

const links = [
  { href: "#inicio", label: "Início" },
  { href: "#destaques", label: "Destaques" },
  { href: "#produtos", label: "Produtos" },
  { href: "#sobre", label: "Sobre nós" },
  { href: "#contato", label: "Contato" },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={clsx(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        scrolled ? "bg-cream/85 shadow-[0_8px_30px_-18px_rgba(13,31,92,0.45)] backdrop-blur-xl" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:h-[84px] sm:px-6 lg:px-8">
        <a href="#inicio" className="relative flex items-center" aria-label="AMICÃO PET SHOP — voltar ao início">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/logo-transparent-240.webp"
            srcSet="/images/brand/logo-transparent-240.webp 240w, /images/brand/logo-transparent-480.webp 480w"
            sizes="90px"
            alt="AMICÃO PET SHOP"
            width={240}
            height={182}
            className={clsx("w-auto drop-shadow-md transition-all duration-300", scrolled ? "h-14 sm:h-16" : "h-16 sm:h-[76px]")}
          />
        </a>

        <nav aria-label="Menu principal" className="hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="group relative rounded-xl px-4 py-2 font-display text-[17px] font-bold text-blue-900 transition hover:text-orange-600"
            >
              {l.label}
              <span className="absolute inset-x-4 -bottom-0.5 h-[3px] origin-left scale-x-0 rounded-full bg-orange-500 transition-transform duration-300 group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-2 rounded-2xl bg-gradient-to-b from-orange-400 to-orange-600 px-5 py-3 font-display text-base font-bold text-white shadow-lg shadow-orange-600/30 transition hover:-translate-y-0.5 hover:shadow-xl active:scale-95 sm:flex"
          >
            <WhatsappIcon className="h-5 w-5" /> Fale com a gente
          </a>
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu-celular"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            className="grid h-12 w-12 place-items-center rounded-2xl bg-white text-blue-900 shadow-md ring-1 ring-blue-900/10 transition active:scale-90 lg:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={open ? "x" : "m"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.18 }}>
                {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu-celular"
            className="fixed inset-x-0 bottom-0 top-[72px] z-40 bg-blue-950/40 backdrop-blur-sm sm:top-[84px] lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
          >
            <motion.nav
              aria-label="Menu do celular"
              onClick={(e) => e.stopPropagation()}
              className="mx-3 mt-2 overflow-hidden rounded-[2rem] bg-cream p-3 shadow-2xl ring-1 ring-orange-200"
              initial={{ y: -20, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: -16, scale: 0.98, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
            >
              {links.map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i + 0.05 }}
                  className="flex items-center justify-between rounded-2xl px-5 py-4 font-display text-xl font-bold text-blue-900 active:bg-orange-100"
                >
                  {l.label}
                  <span className="h-2 w-2 rounded-full bg-orange-400" />
                </motion.a>
              ))}
              <a
                href={whatsappLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 flex items-center justify-center gap-2 rounded-2xl bg-[#1faa59] px-5 py-4 font-display text-lg font-bold text-white active:scale-95"
              >
                <WhatsappIcon className="h-6 w-6" /> Fale com a gente
              </a>
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
