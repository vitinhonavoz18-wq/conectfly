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

export type CategoryId = "racoes" | "saude" | "roupinhas" | "acessorios" | "brinquedos";

export type Category = {
  id: CategoryId;
  label: string;
  /** Usado na mensagem do WhatsApp: "quais opções de ___ vocês têm" */
  whatsappLabel: string;
};

export const categories: Category[] = [
  { id: "racoes", label: "Rações", whatsappLabel: "rações" },
  { id: "saude", label: "Saúde", whatsappLabel: "antipulgas, vermífugos e medicamentos" },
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

  /* ---------- RAÇÕES E SAÚDE (fotos enviadas pela loja) ---------- */
  {
    id: "racao-champ-filhote-900g",
    slug: "racao-champ-filhote-900g",
    name: "Ração Champ Filhote 900 g",
    category: "racoes",
    tag: "Cães filhotes",
    description: "Ração para cães filhotes de 2 a 18 meses, sabor carne e cereal. Pacote de 900 g.",
    brand: "Champ",
    price: null,
    images: [{ base: `${P}/racoes/racao-champ-filhote-900g`, alt: "Pacote laranja da ração Champ Filhote sabor carne e cereal, 900 g" }],
    cutout: `${P}/racoes/racao-champ-filhote-900g-recorte`,
    featured: true,
  },
  {
    id: "racao-dog-chow-adultos-minis-pequenos",
    slug: "racao-dog-chow-adultos-minis-pequenos",
    name: "Ração Dog Chow Adultos Minis e Pequenos",
    category: "racoes",
    tag: "Cães adultos",
    description: "Ração Purina Dog Chow para cães adultos de raças minis e pequenas, sabor carne e frango.",
    brand: "Purina Dog Chow",
    price: null,
    images: [{ base: `${P}/racoes/racao-dog-chow-adultos-minis-pequenos`, alt: "Pacote verde da ração Purina Dog Chow Adultos Minis e Pequenos sabor carne e frango" }],
    cutout: `${P}/racoes/racao-dog-chow-adultos-minis-pequenos-recorte`,
  },
  {
    id: "racao-pedigree-racas-pequenas-10kg",
    slug: "racao-pedigree-racas-pequenas-10kg",
    name: "Ração Pedigree Raças Pequenas 10,1 kg",
    category: "racoes",
    tag: "Cães adultos",
    description: "Ração para cães de raças pequenas e minis a partir de 12 meses, sabor carne e vegetais. Pacote de 10,1 kg.",
    brand: "Pedigree",
    price: null,
    images: [{ base: `${P}/racoes/racao-pedigree-racas-pequenas-10kg`, alt: "Pacote amarelo da ração Pedigree Raças Pequenas sabor carne e vegetais, 10,1 kg" }],
    cutout: `${P}/racoes/racao-pedigree-racas-pequenas-10kg-recorte`,
    featured: true,
  },
  {
    id: "racao-whiskas-mix-carnes-10kg",
    slug: "racao-whiskas-mix-carnes-10kg",
    name: "Ração Whiskas Mix de Carnes 10,1 kg",
    category: "racoes",
    tag: "Gatos adultos",
    description: "Ração para gatos a partir de 1 ano, sabor mix de carnes. Pacote de 10,1 kg.",
    brand: "Whiskas",
    price: null,
    images: [{ base: `${P}/racoes/racao-whiskas-mix-carnes-10kg`, alt: "Pacote roxo da ração Whiskas sabor mix de carnes para gatos 1+ anos, 10,1 kg" }],
    cutout: `${P}/racoes/racao-whiskas-mix-carnes-10kg-recorte`,
    featured: true,
  },
  {
    id: "racao-gatsy-carne-20kg",
    slug: "racao-gatsy-carne-20kg",
    name: "Ração Gatsy Carne 20 kg",
    category: "racoes",
    tag: "Gatos",
    description: "Ração Purina Gatsy para gatos, sabor carne. Pacote de 20 kg.",
    brand: "Purina Gatsy",
    price: null,
    images: [{ base: `${P}/racoes/racao-gatsy-carne-20kg`, alt: "Pacote vermelho da ração Purina Gatsy sabor carne, 20 kg" }],
    cutout: `${P}/racoes/racao-gatsy-carne-20kg-recorte`,
  },
  {
    id: "racao-golden-gatos-adultos-carne",
    slug: "racao-golden-gatos-adultos-carne",
    name: "Ração Golden Gatos Adultos Carne",
    category: "racoes",
    tag: "Gatos adultos",
    description: "Ração PremieRpet Golden para gatos adultos, sabor carne.",
    brand: "PremieRpet Golden",
    price: null,
    images: [{ base: `${P}/racoes/racao-golden-gatos-adultos-carne`, alt: "Pacote preto da ração Golden Gatos Adultos sabor carne" }],
    cutout: `${P}/racoes/racao-golden-gatos-adultos-carne-recorte`,
  },
  {
    id: "simparic-20mg-5-10kg",
    slug: "simparic-20mg-5-10kg",
    name: "Simparic 20 mg (cães de 5,1 a 10 kg)",
    category: "saude",
    tag: "Antipulgas",
    description: "Comprimido mastigável contra pulgas, carrapatos e sarnas para cães de 5,1 a 10 kg. Caixa com 1 comprimido. Uso veterinário.",
    brand: "Zoetis",
    price: null,
    images: [{ base: `${P}/saude/simparic-20mg-5-10kg`, alt: "Caixa do Simparic 20 mg para cães de 5,1 a 10 kg, com 1 comprimido" }],
    cutout: `${P}/saude/simparic-20mg-5-10kg-recorte`,
    featured: true,
  },
  {
    id: "nexgard-spectra-30-60kg",
    slug: "nexgard-spectra-30-60kg",
    name: "NexGard Spectra (cães de 30,1 a 60 kg)",
    category: "saude",
    tag: "Antipulgas",
    description: "Tablete mastigável para cães de 30,1 a 60 kg. Caixa com 1 tablete. Uso veterinário.",
    brand: "Boehringer Ingelheim",
    price: null,
    images: [{ base: `${P}/saude/nexgard-spectra-30-60kg`, alt: "Caixa do NexGard Spectra para cães de 30,1 a 60 kg, com 1 tablete" }],
    cutout: `${P}/saude/nexgard-spectra-30-60kg-recorte`,
  },
  {
    id: "firocoxib-vetnil",
    slug: "firocoxib-vetnil",
    name: "Firocoxib Vetnil",
    category: "saude",
    tag: "Medicamento",
    description: "Comprimidos de 25 mg, 50 mg e 150 mg. Uso veterinário, venda sob prescrição do médico veterinário.",
    brand: "Vetnil",
    price: null,
    images: [{ base: `${P}/saude/firocoxib-vetnil`, alt: "Três caixas de Firocoxib Vetnil, de 25 mg, 50 mg e 150 mg" }],
    cutout: `${P}/saude/firocoxib-vetnil-recorte`,
  },
  {
    id: "natu-verm-comprimido",
    slug: "natu-verm-comprimido",
    name: "Natu Verm comprimido",
    category: "saude",
    tag: "Vermífugo",
    description: "Vermífugo oral para cães e gatos. Caixa com 1 blister de 4 comprimidos. Uso veterinário.",
    brand: "VetBras",
    price: null,
    images: [{ base: `${P}/saude/natu-verm-comprimido`, alt: "Caixa verde do vermífugo Natu Verm comprimido para cães e gatos" }],
    cutout: `${P}/saude/natu-verm-comprimido-recorte`,
  },
  {
    id: "drontal-cats",
    slug: "drontal-cats",
    name: "Drontal Cats",
    category: "saude",
    tag: "Vermífugo",
    description: "Vermífugo para gatos. Caixa com 2 comprimidos. Uso veterinário.",
    brand: "Bayer",
    price: null,
    images: [{ base: `${P}/saude/drontal-cats`, alt: "Caixa do vermífugo Drontal Cats com 2 comprimidos" }],
    cutout: `${P}/saude/drontal-cats-recorte`,
  },
  {
    id: "meloxivet-gatos-20ml",
    slug: "meloxivet-gatos-20ml",
    name: "Meloxivet Gatos 20 mL",
    category: "saude",
    tag: "Medicamento",
    description: "Solução oral para gatos, frasco de 20 mL. Uso veterinário.",
    brand: "Drag Pharma",
    price: null,
    images: [{ base: `${P}/saude/meloxivet-gatos-20ml`, alt: "Caixa do Meloxivet Gatos solução oral de 20 mL" }],
    cutout: `${P}/saude/meloxivet-gatos-20ml-recorte`,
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
