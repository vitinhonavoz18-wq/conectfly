import { siteConfig, whatsappMessages } from "@/config/site";

/** Monta o link wa.me com o número oficial e a mensagem já escrita. */
export function whatsappLink(message: string = whatsappMessages.general): string {
  return `https://wa.me/${siteConfig.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function productWhatsappLink(productName: string, variant?: string): string {
  const name = variant ? `${productName} (${variant})` : productName;
  return whatsappLink(whatsappMessages.product(name));
}

export function categoryWhatsappLink(category: string): string {
  return whatsappLink(whatsappMessages.category(category));
}

export function mapsLink(): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteConfig.mapsQuery)}`;
}

export function mapsEmbedUrl(): string {
  return `https://www.google.com/maps?q=${encodeURIComponent(siteConfig.mapsQuery)}&output=embed`;
}

export function instagramLink(): string | null {
  return siteConfig.instagram ? `https://www.instagram.com/${siteConfig.instagram}/` : null;
}

export function formatPrice(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
