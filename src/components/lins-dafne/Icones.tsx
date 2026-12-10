/**
 * Ícones desenhados em linha fina, no mesmo traço da logo (a armação
 * prateada). São desenhos em código — não pesam como imagem e ficam nítidos
 * em qualquer tela.
 */

type P = { className?: string };

const base = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
  focusable: false,
};

/** Ícone oficial do WhatsApp (desenho público da marca). */
export function IconeWhatsApp({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"
      />
    </svg>
  );
}

export function IconeInstagram({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.6}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconeSeta({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.6}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function IconeChevron({
  className,
  direcao = "direita",
}: P & { direcao?: "direita" | "esquerda" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.6}>
      <path d={direcao === "direita" ? "M9 5l7 7-7 7" : "M15 5l-7 7 7 7"} />
    </svg>
  );
}

export function IconeMapa({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <path d="M12 21s-6.5-6.1-6.5-11.2A6.5 6.5 0 0 1 12 3.3a6.5 6.5 0 0 1 6.5 6.5C18.5 14.9 12 21 12 21Z" />
      <circle cx="12" cy="9.8" r="2.3" />
    </svg>
  );
}

export function IconeRota({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.6}>
      <path d="M12 2.8 21.2 12 12 21.2 2.8 12Z" />
      <path d="M9 14.5v-2.2a1.5 1.5 0 0 1 1.5-1.5H15M13.2 9l1.8 1.8-1.8 1.8" />
    </svg>
  );
}

export function IconeMenu({ className, aberto }: P & { aberto: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base} strokeWidth={1.5}>
      {aberto ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M8 16h12" />}
    </svg>
  );
}

export function IconeGiro({ className }: P) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...base}>
      <ellipse cx="12" cy="12" rx="9" ry="3.6" />
      <path d="M17.5 6.2 19.8 8l-2.6 1" />
    </svg>
  );
}

/* --------------------------------------------------------------------------
 * Ícones dos diferenciais
 * ------------------------------------------------------------------------ */

export function IconeDiferencial({ nome, className }: P & { nome: string }) {
  switch (nome) {
    case "atendimento":
      return (
        <svg viewBox="0 0 48 48" className={className} {...base} strokeWidth={1.2}>
          <circle cx="24" cy="16" r="7" />
          <path d="M10 40c1.8-7.5 7.4-11.5 14-11.5S36.2 32.5 38 40" />
          <path d="M33 9.5c2.2 1.6 3.5 4 3.5 6.5M15 9.5c-2.2 1.6-3.5 4-3.5 6.5" opacity=".6" />
        </svg>
      );
    case "variedade":
      return (
        <svg viewBox="0 0 48 48" className={className} {...base} strokeWidth={1.2}>
          <circle cx="15" cy="17" r="6" />
          <circle cx="33" cy="17" r="6" />
          <path d="M21 17h6" />
          <rect x="8" y="28" width="13" height="9" rx="3.5" />
          <rect x="27" y="28" width="13" height="9" rx="3.5" />
          <path d="M21 31.5h6" />
        </svg>
      );
    case "elegancia":
      return (
        <svg viewBox="0 0 48 48" className={className} {...base} strokeWidth={1.2}>
          <path d="M24 6l3.2 9.8H37l-7.9 5.8 3 9.4-8.1-5.8-8.1 5.8 3-9.4-7.9-5.8h9.8Z" />
          <path d="M14 40h20" opacity=".6" />
        </svg>
      );
    case "orientacao":
      return (
        <svg viewBox="0 0 48 48" className={className} {...base} strokeWidth={1.2}>
          <rect x="12" y="6" width="24" height="34" rx="12" />
          <path d="M18 22c1.6-1.4 3.6-2.1 6-2.1s4.4.7 6 2.1" />
          <path d="M20 42h8" />
          <path d="M17 13.5c1.5-1.6 3.5-2.5 5.5-2.7" opacity=".6" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} {...base} strokeWidth={1.2}>
          <path d="M18 8c-5 4-7.5 9.5-7.5 16S13 36 18 40" />
          <path d="M22 8c-3.2 4-4.8 9.5-4.8 16s1.6 12 4.8 16" opacity=".55" />
          <path d="M30 8c5 4 7.5 9.5 7.5 16S35 36 30 40" />
          <path d="M26 8c3.2 4 4.8 9.5 4.8 16S29.2 36 26 40" opacity=".55" />
        </svg>
      );
  }
}
