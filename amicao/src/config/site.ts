/**
 * ============================================================
 *  CONFIGURAÇÃO DA AMICÃO PET SHOP — EDITE SÓ ESTE ARQUIVO
 * ============================================================
 *  Tudo que aparece no site sobre a loja (WhatsApp, endereço,
 *  horário, Instagram) sai daqui. Trocou aqui, muda no site todo.
 *
 *  Regra: nada aqui foi inventado. O que a loja ainda não informou
 *  fica como `null` e o site esconde ou mostra "consulte pelo WhatsApp".
 */

export type OpeningHour = {
  /** Ex.: "Segunda a sexta" */
  days: string;
  /** Ex.: "8h às 18h" */
  hours: string;
};

export const siteConfig = {
  name: "AMICÃO PET SHOP",
  shortName: "Amicão Pet Shop",
  description:
    "Pet shop em Salvador, Bahia: rações, roupinhas, acessórios e brinquedos para cães e gatos. Atendimento rápido pelo WhatsApp.",

  /**
   * Endereço público do site, sem barra no final.
   * Defina a variável NEXT_PUBLIC_SITE_URL na hospedagem quando o domínio existir.
   * Ele é usado no Google (sitemap) e na prévia de links no WhatsApp/Instagram.
   */
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),

  /** WhatsApp oficial: só números, com 55 (Brasil) + DDD. */
  whatsappNumber: "5571988089260",
  /** Como o número aparece escrito no site. */
  whatsappDisplay: "(71) 98808-9260",

  /**
   * Instagram oficial, só o nome do perfil, sem @. Ex.: "amicaopetshop".
   * Enquanto estiver null, o ícone do Instagram não aparece no site.
   */
  instagram: null as string | null,

  address: {
    line1: "Nº 5, próximo à Farmácia Jardim",
    city: "Salvador",
    state: "BA",
    stateName: "Bahia",
    postalCode: "41370-030",
    country: "BR",
  },

  /**
   * Texto usado para achar a loja no Google Maps.
   * Quando tiver o nome da rua, coloque aqui para o mapa ficar mais preciso.
   */
  mapsQuery: "Farmácia Jardim, CEP 41370-030, Salvador - BA",

  /**
   * Horário de funcionamento. Lista vazia = o site mostra
   * "Consulte nosso horário pelo WhatsApp".
   * Exemplo de preenchimento:
   *   [{ days: "Segunda a sábado", hours: "8h às 18h" }]
   */
  openingHours: [] as OpeningHour[],
} as const;

/** Mensagens automáticas enviadas ao abrir o WhatsApp. */
export const whatsappMessages = {
  general: "Olá! Conheci a AMICÃO PET SHOP pelo site e gostaria de conhecer os produtos disponíveis.",
  product: (name: string) =>
    `Olá! Vim pelo site da AMICÃO PET SHOP e gostaria de saber mais sobre este produto: ${name}.`,
  category: (category: string) =>
    `Olá! Vim pelo site da AMICÃO PET SHOP e gostaria de saber quais opções de ${category} vocês têm disponíveis.`,
  location: "Olá! Vim pelo site da AMICÃO PET SHOP e gostaria de confirmar o endereço e o horário da loja.",
} as const;
