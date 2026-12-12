import { API_ORIGIN, MENU_ORIGIN } from "./publicDomain";

// Endereço oficial dos cardápios — definido em publicDomain.ts.
const PUBLIC_SITE_URL = MENU_ORIGIN;

/**
 * Nomes que já são páginas do próprio sistema. Uma loja não pode usar um
 * deles como endereço: o sistema abriria a página interna no lugar da loja.
 */
export const RESERVED_SITE_PATHS = [
  "admin",
  "dashboard",
  "settings",
  "create",
  "restaurants",
  "pizzerias",
  "templates",
  "configuracoes",
  "login",
  "api",
  "edit",
  "export",
  "debug-host",
  "paulo-ferraro",
  "lins-dafne",
  // Palavras que o site usa ou pode vir a usar como página, e que confundiriam
  // o cliente se fossem o nome de uma loja ("conectfly.com.br/checkout" tem
  // que ser o caixa, não uma lanchonete). "mesa", "table" e "m" já têm
  // significado na leitura do QR Code da mesa.
  "assets",
  "static",
  "public",
  "www",
  "app",
  "auth",
  "logout",
  "signup",
  "cadastro",
  "checkout",
  "carrinho",
  "pedido",
  "pedidos",
  "cardapio",
  "menu",
  "mesa",
  "table",
  "pagamento",
  "billing",
  "planos",
  "plans",
  "privacidade",
  "privacy",
  "termos",
  "terms",
  "suporte",
  "ajuda",
  "contato",
  "flycontrol",
  "sitecreatorfly",
  "flydelivery",
  "favicon",
  "robots",
  "sitemap",
  "index",
  "null",
  "undefined",
];

/**
 * Endereço público da loja. Usa o nome curto (ex.: /acaielove) quando a loja
 * tem um, e cai no endereço longo (slug) só quando não tem. Os dois continuam
 * abrindo a loja, então links antigos já espalhados não quebram.
 */
export function getPizzeriaPublicUrl(slug: string, subdomain?: string | null): string {
  const short = (subdomain ?? "").trim();
  const path = short || slug;
  if (!path) return PUBLIC_SITE_URL;
  // Remove trailing slash from base if present, then add /path
  const base = PUBLIC_SITE_URL.replace(/\/$/, "");
  return `${base}/${path}`;
}

/**
 * Endereço que o FlyControl usa para puxar o cardápio deste restaurante.
 *
 * Quem monta é o SiteCreatorFly, e não o FlyControl: o formato da rota é
 * decisão daqui, e deixar o outro lado adivinhá-lo foi o que obrigou o cliente
 * a colar essa URL à mão no painel.
 *
 * Precisa acompanhar a rota /api/public/menu-sync/$slug/$token.
 */
export function getMenuSyncEndpoint(
  slug: string | null | undefined,
  menuSyncToken: string | null | undefined,
): string | null {
  if (!slug || !menuSyncToken) return null;
  // API: servidor com servidor, continua no endereço de sempre (publicDomain.ts).
  const base = API_ORIGIN.replace(/\/$/, "");
  return `${base}/api/public/menu-sync/${slug}/${menuSyncToken}`;
}

export function formatDateTime(date?: string | Date): string {
  const d = date ? new Date(date) : new Date();
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
export function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
  });
}

export const formatCurrency = formatBRL;

export function formatPhoneMask(v: string): string {
  const digits = v.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 60);
}

export function subdomainify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "") // Somente letras e números
    .trim()
    .slice(0, 40);
}

export function getPrimaryButtonText(project: any): string {
  if (!project) return "EXPLORAR CARDÁPIO";
  
  return (
    project.site_settings?.primaryButtonText ||
    project.site_settings?.hero_button_text || // Compatibility with existing field
    project.theme_settings?.primaryButtonText ||
    project.customization?.primaryButtonText ||
    project.hero_settings?.primaryButtonText ||
    "EXPLORAR CARDÁPIO"
  );
}