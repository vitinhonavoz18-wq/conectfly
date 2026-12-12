/**
 * ============================================================
 *  CATÁLOGO DA AMICÃO PET SHOP
 * ============================================================
 *  Para mudar um preço: troque o número em `price` (ex.: 39.9).
 *  `price: null` = o site mostra "Consulte o preço".
 *
 *  Regras que este arquivo segue:
 *  - Só aparece o que se vê nas fotos enviadas pela loja.
 *    Nada de marca, material ou característica inventada.
 *  - Itens com `demo: true` são EXEMPLOS (ainda sem produto real).
 *    Eles aparecem com o selo "Exemplo" e o botão pergunta pela
 *    categoria, nunca por um produto que não existe.
 *
 *  Para adicionar um produto novo: copie um bloco, mude o `id`
 *  e o `slug` (únicos), e coloque as fotos em
 *  public/images/products/<categoria>/<slug>-600.webp e -1200.webp.
 */

export type CategoryId = "racoes" | "roupinhas" | "acessorios" | "brinquedos";

export type Category = {
  id: CategoryId;
  label: string;
  /** Usado na mensagem do WhatsApp: "quais opções de ___ vocês têm" */
  whatsappLabel: string;
};

export const categories: Category[] = [
  { id: "racoes", label: "Rações", whatsappLabel: "rações" },
  { id: "roupinhas", label: "Roupinhas", whatsappLabel: "roupinhas" },
  { id: "acessorios", label: "Acessórios", whatsappLabel: "acessórios" },
  { id: "brinquedos", label: "Brinquedos", whatsappLabel: "brinquedos" },
];

export type ProductImage = {
  /** Caminho sem o sufixo de tamanho. O site usa `${base}-600.webp` e `${base}-1200.webp`. */
  base: string;
  alt: string;
};

export type ProductVariant = {
  label: string;
  price: number | null;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: CategoryId;
  /** Linha curta acima do nome. Ex.: "Higiene", "Passeio". */
  tag: string;
  description: string;
  /** Marca visível na embalagem. `null` quando a foto não mostra. */
  brand: string | null;
  /** Preço único. Se houver tamanhos com preços diferentes, use `variants`. */
  price: number | null;
  /** Tamanhos/opções. O cliente escolhe e a opção vai junto na mensagem do WhatsApp. */
  variants?: ProductVariant[];
  variantLabel?: string;
  /** Cores que aparecem na foto. */
  colors?: string[];
  images: ProductImage[];
  /** Versão sem fundo (transparente), usada em destaques e animações. */
  cutout?: string;
  featured?: boolean;
  demo?: boolean;
};

const P = "/images/products";

export const products: Product[] = [
  {
    id: "roupa-pos-cirurgica",
    slug: "roupa-pos-cirurgica-ziper",
    name: "Roupa pós-cirúrgica com zíper",
    category: "roupinhas",
    tag: "Roupinhas",
    description:
      "Roupinha de corpo inteiro com zíper frontal. Disponível nos tamanhos N-0 ao N-4, nas cores mostradas na foto.",
    brand: null,
    price: null,
    variantLabel: "Tamanho",
    variants: [
      { label: "N-0", price: 42 },
      { label: "N-1", price: 53 },
      { label: "N-2", price: 65 },
      { label: "N-3", price: 65 },
      { label: "N-4", price: 80 },
    ],
    colors: ["Verde", "Vermelho", "Azul"],
    images: [
      {
        base: `${P}/roupinhas/roupa-pos-cirurgica-ziper`,
        alt: "Três roupas pós-cirúrgicas para pet com zíper branco, nas cores verde, vermelho e azul",
      },
    ],
    cutout: `${P}/roupinhas/roupa-pos-cirurgica-ziper-recorte`,
    featured: true,
  },
  {
    id: "peitoral-guia-rosa",
    slug: "peitoral-guia-rosa",
    name: "Peitoral com guia rosa",
    category: "acessorios",
    tag: "Passeio",
    description: "Peitoral em fita rosa com guia e mosquetão de metal para o passeio do seu pet.",
    brand: null,
    price: null,
    colors: ["Rosa"],
    images: [
      {
        base: `${P}/acessorios/peitoral-guia-rosa`,
        alt: "Peitoral rosa com guia vestido em um cachorrinho de demonstração",
      },
    ],
    cutout: `${P}/acessorios/peitoral-guia-rosa-recorte`,
    featured: true,
  },
  {
    id: "mordedor-bola-tenis",
    slug: "mordedor-corda-bola-tenis",
    name: "Mordedor de corda com bola de tênis",
    category: "brinquedos",
    tag: "Mordedor",
    description: "Brinquedo de corda colorida com nós nas pontas e bola de tênis no meio.",
    brand: "BBB Pet",
    price: null,
    images: [
      {
        base: `${P}/brinquedos/mordedor-corda-bola-tenis`,
        alt: "Mordedor de corda colorida com bola de tênis amarela, na cartela BBB Pet",
      },
    ],
    cutout: `${P}/brinquedos/mordedor-corda-bola-tenis-recorte`,
    featured: true,
  },
  {
    id: "mordedor-bola-cravos",
    slug: "mordedor-corda-bola-cravos",
    name: "Mordedor de corda com bola de cravos",
    category: "brinquedos",
    tag: "Mordedor",
    description: "Brinquedo de corda colorida com nós nas pontas e bola rosa com cravos no meio.",
    brand: "BBB Pet",
    price: null,
    images: [
      {
        base: `${P}/brinquedos/mordedor-corda-bola-cravos`,
        alt: "Mordedor de corda colorida com bola rosa de cravos, na cartela BBB Pet",
      },
    ],
    cutout: `${P}/brinquedos/mordedor-corda-bola-cravos-recorte`,
  },
  {
    id: "escova-dupla",
    slug: "escova-dupla-cerdas-pinos",
    name: "Escova dupla: cerdas e pinos",
    category: "acessorios",
    tag: "Higiene",
    description: "Escova com dois lados: cerdas de um lado e pinos de metal do outro. Cabo vermelho e preto.",
    brand: null,
    price: null,
    images: [
      {
        base: `${P}/acessorios/escova-dupla-cerdas-pinos`,
        alt: "Escova dupla para pet com cabo vermelho e preto, cerdas pretas de um lado e pinos de metal do outro",
      },
    ],
    cutout: `${P}/acessorios/escova-dupla-cerdas-pinos-recorte`,
    featured: true,
  },
  {
    id: "kit-cortador-lixa",
    slug: "kit-cortador-unhas-lixa",
    name: "Kit cortador de unhas e lixa",
    category: "acessorios",
    tag: "Higiene",
    description: "Cortador de unhas com cabo vermelho e preto e trava, acompanhado de lixa com cabo vermelho.",
    brand: null,
    price: null,
    images: [
      {
        base: `${P}/acessorios/kit-cortador-unhas-lixa`,
        alt: "Cortador de unhas para pet com cabo vermelho e preto ao lado de uma lixa de cabo vermelho",
      },
      {
        base: `${P}/acessorios/kit-cortador-unhas-lixa-detalhes`,
        alt: "Detalhes do cortador de unhas: lâmina, textura da lixa e trava do cabo",
      },
    ],
  },

  /* ---------- EXEMPLOS (substituir pelos produtos reais) ---------- */
  {
    id: "exemplo-racao-caes",
    slug: "exemplo-racao-caes",
    name: "Rações para cães",
    category: "racoes",
    tag: "Exemplo",
    description:
      "Espaço reservado para as rações de cães da loja (marcas, tamanhos, portes e fases da vida). Pergunte as opções disponíveis.",
    brand: null,
    price: null,
    images: [],
    demo: true,
  },
  {
    id: "exemplo-racao-gatos",
    slug: "exemplo-racao-gatos",
    name: "Rações para gatos",
    category: "racoes",
    tag: "Exemplo",
    description:
      "Espaço reservado para as rações de gatos da loja (marcas, tamanhos e fases da vida). Pergunte as opções disponíveis.",
    brand: null,
    price: null,
    images: [],
    demo: true,
  },
];

export function categoryLabel(id: CategoryId): string {
  return categories.find((c) => c.id === id)?.label ?? id;
}

export function categoryWhatsappLabel(id: CategoryId): string {
  return categories.find((c) => c.id === id)?.whatsappLabel ?? id;
}

/** Menor preço entre as opções, para mostrar "a partir de". */
export function startingPrice(p: Product): number | null {
  if (p.price != null) return p.price;
  const prices = (p.variants ?? []).map((v) => v.price).filter((v): v is number => v != null);
  return prices.length ? Math.min(...prices) : null;
}
