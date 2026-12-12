"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsappIcon } from "./icons";

/** Botão fixo do WhatsApp. Aparece depois que o visitante começa a rolar a página. */
export function WhatsappFloat() {
  const [show, setShow] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const t = window.setTimeout(() => setHint(true), 6000);
    const t2 = window.setTimeout(() => setHint(false), 14000);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-[60] flex items-center gap-3 sm:right-6"
        >
          <AnimatePresence>
            {hint && (
              <motion.span
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                className="hidden rounded-2xl bg-white px-4 py-2 font-display text-sm font-bold text-blue-900 shadow-lg ring-1 ring-blue-900/10 sm:block"
              >
                Posso ajudar? Fale com a gente!
              </motion.span>
            )}
          </AnimatePresence>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Falar com a AMICÃO PET SHOP pelo WhatsApp"
            className="relative grid h-16 w-16 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_14px_30px_-8px_rgba(18,140,70,0.7)] transition hover:scale-110 active:scale-95"
          >
            <span aria-hidden className="absolute inset-0 animate-pulse-ring rounded-full bg-[#25d366]" />
            <WhatsappIcon className="relative h-9 w-9" />
          </a>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
