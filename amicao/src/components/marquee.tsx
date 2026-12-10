import { PawIcon } from "./icons";

const items = ["Rações", "Roupinhas", "Coleiras e guias", "Brinquedos", "Higiene", "Acessórios de passeio", "Para cães", "Para gatos"];

/** Faixa laranja que desliza com as categorias da loja. */
export function Marquee() {
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden py-3" aria-label="Categorias da loja">
    <div className="relative -mx-4 -rotate-1 overflow-hidden bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 py-4 shadow-lg">
      <ul className="flex w-max animate-marquee items-center gap-8 pr-8 motion-reduce:animate-none">
        {row.map((t, i) => (
          <li key={i} aria-hidden={i >= items.length} className="flex items-center gap-8 font-display text-xl font-extrabold uppercase tracking-wide text-white sm:text-2xl">
            {t}
            <PawIcon className="h-6 w-6 text-white/70" />
          </li>
        ))}
      </ul>
    </div>
    </div>
  );
}
