"use client";

import { MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import { categories } from "@/data/products";
import { instagramLink, mapsLink, whatsappLink } from "@/lib/whatsapp";
import { goToCatalog } from "./catalog-events";
import { InstagramIcon, PawIcon, WhatsappIcon } from "./icons";

export function Footer() {
  const a = siteConfig.address;
  const insta = instagramLink();
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-blue-950 text-blue-50">
      {/* Borda laranja ondulada, como o contorno da logo */}
      <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-8 w-full text-cream sm:h-12">
        <path fill="currentColor" d="M0 0 H1440 V20 C 1200 60, 960 0, 720 30 S 240 60, 0 18 Z" />
      </svg>
      <div aria-hidden className="h-1.5 bg-gradient-to-r from-orange-500 via-orange-400 to-orange-600" />
      <PawIcon className="pointer-events-none absolute -right-10 bottom-10 h-64 w-64 rotate-12 text-white/[0.03]" />

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1.2fr] lg:px-8">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/brand/logo-fundo-escuro-800.webp"
            alt="AMICÃO PET SHOP"
            width={800}
            height={612}
            loading="lazy"
            decoding="async"
            className="h-auto w-56"
          />
          <p className="mt-5 max-w-sm leading-relaxed text-blue-100/75">
            Pet shop em Salvador com rações, roupinhas, acessórios e brinquedos para cães e gatos. Carinho e cuidado para quem faz parte da família.
          </p>
          <div className="mt-6 flex gap-3">
            <a
              href={whatsappLink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp da AMICÃO PET SHOP"
              className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/10 transition hover:-translate-y-1 hover:bg-[#1faa59]"
            >
              <WhatsappIcon className="h-6 w-6" />
            </a>
            {insta && (
              <a
                href={insta}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram da AMICÃO PET SHOP"
                className="grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-white ring-1 ring-white/10 transition hover:-translate-y-1 hover:bg-gradient-to-br hover:from-orange-500 hover:to-pink-600"
              >
                <InstagramIcon className="h-6 w-6" />
              </a>
            )}
          </div>
        </div>

        <nav aria-label="Categorias">
          <h2 className="font-display text-lg font-bold text-orange-300">Categorias</h2>
          <ul className="mt-4 space-y-2.5">
            {categories.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => goToCatalog(c.id)}
                  className="group inline-flex items-center gap-2 text-blue-100/80 transition hover:text-white"
                >
                  <PawIcon className="h-3.5 w-3.5 text-orange-400 transition group-hover:rotate-12" />
                  {c.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-display text-lg font-bold text-orange-300">Onde estamos</h2>
          <address className="mt-4 not-italic leading-relaxed text-blue-100/80">
            {a.line1}
            <br />
            {a.city}, {a.stateName}
            <br />
            CEP {a.postalCode}
          </address>
          <a href={mapsLink()} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 font-bold text-white underline-offset-4 hover:underline">
            <MapPin className="h-4 w-4 text-orange-400" /> Ver no mapa
          </a>
          <p className="mt-5">
            <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-display text-xl font-bold text-white hover:text-orange-300">
              <WhatsappIcon className="h-5 w-5 text-[#25d366]" /> {siteConfig.whatsappDisplay}
            </a>
          </p>
          {insta && (
            <p className="mt-2">
              <a href={insta} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-bold text-blue-100/80 hover:text-white">
                <InstagramIcon className="h-5 w-5" /> @{siteConfig.instagram}
              </a>
            </p>
          )}
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-blue-100/60 sm:flex-row sm:px-6 lg:px-8">
          <p>
            © {year} {siteConfig.name}. Todos os direitos reservados.
          </p>
          <p>
            Feito pela{" "}
            <a href="https://site.conectfly.com.br" className="font-semibold text-blue-100/80 underline-offset-4 hover:underline">
              CONNECTFLY
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
