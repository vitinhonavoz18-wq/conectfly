/**
 * INVENTÁRIO DE MODELOS — Lins & Dáfne Óptica
 *
 * Tudo aqui foi tirado das fotografias publicadas no Instagram da ótica. Nada
 * de produto inventado: cada modelo abaixo aparece em pelo menos uma foto, e a
 * foto de origem fica registrada em `fotoReal`.
 *
 * O mesmo cadastro alimenta as duas vitrines do site:
 *  - o carrossel 3D da primeira tela;
 *  - o catálogo logo abaixo.
 * Como os dois leem a mesma "ficha técnica 3D" (`spec`), o óculos que gira na
 * abertura é exatamente o mesmo que aparece no card — como a foto do prato no
 * cardápio ser a mesma do cartaz da vitrine.
 *
 * O QUE NÃO ESTÁ AQUI, DE PROPÓSITO
 *  - Preço: a única menção (R$ 89,90 nos óculos de sol) é de uma promoção de
 *    setembro. Mostrar preço antigo gera cliente frustrado no balcão.
 *  - Marca: só aparece o que está gravado na peça (ex.: "BS 83114").
 *  - Material técnico, garantia, proteção UV: não foram informados.
 *
 * Os nomes ("Panto Clássico", "Geométrico Sem Aro"...) são nomes de vitrine
 * para o cliente conseguir pedir pelo WhatsApp. Podem ser trocados à vontade.
 */

/** Formato de uma lente, em unidades da cena 3D (≈ 1 unidade = 10 cm). */
export type LensShape = {
  /** Largura e altura da lente. */
  w: number;
  h: number;
  /** Curvatura dos cantos: 2 = elipse; maior = mais quadrado. */
  superN?: number;
  /** Polígono de base (6 = hexágono, 8 = octógono) e quanto dele aparece (0–1). */
  poly?: number;
  polyMix?: number;
  /** Achata o topo (0–1). Típico do formato panto. */
  topFlat?: number;
  /** Estreita a parte de baixo, perto do nariz (0–0.3). */
  bottomTaper?: number;
  /** Levanta o canto de fora (efeito "gatinho" discreto). */
  outerLift?: number;
};

export type FrameKind = "acetate" | "metal" | "rimless";

export type GlassesSpec = {
  kind: FrameKind;
  lens: LensShape;
  /** Distância entre as duas lentes (ponte). */
  bridge: number;
  /** Cor principal da armação (aro). */
  frame: string;
  finish: "gloss" | "crystal" | "tortoise" | "metal";
  /** Peças metálicas: ponte, hastes de metal, rebites, enfeites. */
  metal?: string;
  /** Cor das hastes, quando diferente da armação. */
  temple?: string;
  /** Ponteira da haste (a parte que encosta atrás da orelha). */
  tip?: string;
  tipTranslucent?: boolean;
  /** Lente: cor e opacidade. Degradê = escura em cima, clara embaixo. */
  lensTint: string;
  lensOpacity: number;
  lensGradient?: boolean;
  /** Detalhes que aparecem nas fotos. */
  rivets?: boolean;
  ornament?: boolean;
  nosePads?: boolean;
  /** Grossura do aro (acetato) ou do fio (metal). */
  rim?: number;
};

export type Linha = "grau" | "sol";

export type Variante = {
  id: string;
  /** Nome da cor, como o cliente diria no balcão. */
  cor: string;
  /** Cores da bolinha de seleção (1 ou 2 tons). */
  amostra: [string] | [string, string];
  /** Categorias que valem só para esta cor (ex.: "Armações rosé"). */
  categorias: string[];
  lente: string;
  spec: GlassesSpec;
};

export type Produto = {
  id: string;
  nome: string;
  linha: Linha;
  /** Categorias que valem para todas as cores. */
  categorias: string[];
  descricao: string;
  /** Foto real (Instagram) em que o modelo aparece. */
  fotoReal: FotoReal;
  /** Texto gravado na peça e visível na foto, quando existir. */
  gravacao?: string;
  variantes: Variante[];
};

export type FotoReal =
  "ig-oculos-sol-89" | "ig-metal-moderno" | "ig-geometricos" | "ig-tartaruga" | "ig-bs-83114";

/* --------------------------------------------------------------------------
 * Formatos de lente reconstruídos a partir das fotos
 * ------------------------------------------------------------------------ */

const PANTO: LensShape = { w: 0.5, h: 0.44, superN: 2.25, topFlat: 0.45, bottomTaper: 0.12 };
const GEOMETRICO: LensShape = {
  w: 0.6,
  h: 0.45,
  poly: 6,
  polyMix: 0.72,
  superN: 2,
  outerLift: 0.04,
};
const REDONDO: LensShape = { w: 0.46, h: 0.44, superN: 2 };
const OVAL_METAL: LensShape = {
  w: 0.56,
  h: 0.38,
  superN: 2.5,
  outerLift: 0.035,
  bottomTaper: 0.06,
};
const OCTA_BS: LensShape = {
  w: 0.55,
  h: 0.37,
  poly: 8,
  polyMix: 0.38,
  superN: 2.3,
  bottomTaper: 0.05,
};
const RETANGULAR: LensShape = { w: 0.56, h: 0.4, superN: 3.4, topFlat: 0.2, bottomTaper: 0.05 };

const PRATA = "#d9d9d6";
const OURO = "#d6ad62";

/* --------------------------------------------------------------------------
 * Os modelos
 * ------------------------------------------------------------------------ */

export const produtos: Produto[] = [
  {
    id: "panto-classico",
    nome: "Panto Clássico",
    linha: "sol",
    categorias: ["Modelos sofisticados e modernos"],
    descricao:
      "Acetato encorpado em formato panto, com rebites prateados que dão acabamento de ateliê. O tipo de óculos que acompanha do café da manhã ao fim de tarde na orla.",
    fotoReal: "ig-oculos-sol-89",
    variantes: [
      {
        id: "preto",
        cor: "Preto brilhante",
        amostra: ["#111111"],
        categorias: ["Armações pretas", "Lentes escuras"],
        lente: "Escura, em tom cinza",
        spec: {
          kind: "acetate",
          lens: PANTO,
          bridge: 0.15,
          frame: "#0d0d0e",
          finish: "gloss",
          metal: PRATA,
          lensTint: "#1d2124",
          lensOpacity: 0.9,
          rivets: true,
          rim: 0.036,
        },
      },
      {
        id: "cristal",
        cor: "Cristal transparente",
        amostra: ["#e9ece9"],
        categorias: ["Armações transparentes"],
        lente: "Cinza-claro",
        spec: {
          kind: "acetate",
          lens: PANTO,
          bridge: 0.15,
          frame: "#cfd6d2",
          finish: "crystal",
          metal: PRATA,
          lensTint: "#56616a",
          lensOpacity: 0.62,
          rivets: true,
          rim: 0.036,
        },
      },
      {
        id: "mel",
        cor: "Mel (caramelo translúcido)",
        amostra: ["#b8761f"],
        categorias: ["Lentes escuras"],
        lente: "Escura",
        spec: {
          kind: "acetate",
          lens: PANTO,
          bridge: 0.15,
          frame: "#7a3d0b",
          finish: "crystal",
          metal: PRATA,
          lensTint: "#2a221c",
          lensOpacity: 0.88,
          rivets: true,
          rim: 0.036,
        },
      },
    ],
  },
  {
    id: "geometrico-sem-aro",
    nome: "Geométrico Sem Aro",
    linha: "sol",
    categorias: ["Modelos geométricos", "Modelos sofisticados e modernos"],
    descricao:
      "Lentes recortadas em formato geométrico, sem aro, presas por ponte e hastes douradas com enfeite delicado na lateral. Leve no rosto e marcante na foto.",
    fotoReal: "ig-geometricos",
    variantes: [
      {
        id: "ambar",
        cor: "Dourado com lente âmbar",
        amostra: [OURO, "#7a4a26"],
        categorias: ["Lentes marrons"],
        lente: "Marrom em degradê",
        spec: {
          kind: "rimless",
          lens: GEOMETRICO,
          bridge: 0.13,
          frame: OURO,
          finish: "metal",
          metal: OURO,
          tip: "#2a1c14",
          lensTint: "#4a2810",
          lensOpacity: 0.86,
          lensGradient: true,
          ornament: true,
          nosePads: true,
        },
      },
      {
        id: "oliva",
        cor: "Dourado com lente oliva",
        amostra: [OURO, "#8a7a2c"],
        categorias: [],
        lente: "Oliva em degradê",
        spec: {
          kind: "rimless",
          lens: GEOMETRICO,
          bridge: 0.13,
          frame: OURO,
          finish: "metal",
          metal: OURO,
          tip: "#2a2418",
          lensTint: "#55501a",
          lensOpacity: 0.82,
          lensGradient: true,
          ornament: true,
          nosePads: true,
        },
      },
    ],
  },
  {
    id: "redondo-metal",
    nome: "Redondo Metal",
    linha: "grau",
    categorias: ["Armações redondas", "Armações metálicas"],
    descricao:
      "Aro fino e totalmente redondo, em metal preto. Um clássico de inspiração vintage que deixa o rosto em evidência sem pesar.",
    fotoReal: "ig-geometricos",
    variantes: [
      {
        id: "preto",
        cor: "Preto",
        amostra: ["#151515"],
        categorias: [],
        lente: "Recebe lentes de grau conforme a sua receita",
        spec: {
          kind: "metal",
          lens: REDONDO,
          bridge: 0.16,
          frame: "#141414",
          finish: "metal",
          metal: "#1b1b1b",
          tip: "#121212",
          lensTint: "#e8eef2",
          lensOpacity: 0.1,
          nosePads: true,
          rim: 0.011,
        },
      },
    ],
  },
  {
    id: "oval-metal",
    nome: "Oval Metal",
    linha: "grau",
    categorias: ["Armações ovais", "Armações metálicas"],
    descricao:
      "Metal leve em formato oval alongado, com ponteiras em acetato no tom da armação. Visual moderno e cheio de estilo, como na nossa vitrine.",
    fotoReal: "ig-metal-moderno",
    variantes: [
      {
        id: "bronze",
        cor: "Bronze",
        amostra: ["#8b5e48"],
        categorias: [],
        lente: "Recebe lentes de grau conforme a sua receita",
        spec: ovalMetal("#8b5a43", "#161616", false),
      },
      {
        id: "grafite",
        cor: "Grafite",
        amostra: ["#4a4e55"],
        categorias: [],
        lente: "Recebe lentes de grau conforme a sua receita",
        spec: ovalMetal("#4a4e55", "#3a3d42", false),
      },
      {
        id: "rose",
        cor: "Rosé",
        amostra: ["#d6a597"],
        categorias: ["Armações rosé"],
        lente: "Recebe lentes de grau conforme a sua receita",
        spec: ovalMetal("#d2a090", "#e3b2ab", true),
      },
      {
        id: "azul-petroleo",
        cor: "Azul petróleo",
        amostra: ["#2f6676"],
        categorias: [],
        lente: "Recebe lentes de grau conforme a sua receita",
        spec: ovalMetal("#2c6373", "#3f7f93", true),
      },
    ],
  },
  {
    id: "bs-83114",
    nome: "Metal BS 83114",
    linha: "grau",
    gravacao: "BS 83114 · 55□18-139",
    categorias: ["Armações ovais", "Armações metálicas"],
    descricao:
      "Desenho sofisticado em metal fino com ponte dourada e acabamento impecável. Linhas suaves que valorizam o olhar com muito conforto no dia a dia.",
    fotoReal: "ig-bs-83114",
    variantes: [
      {
        id: "preto-dourado",
        cor: "Preto e dourado",
        amostra: ["#151515", OURO],
        categorias: [],
        lente: "Recebe lentes de grau conforme a sua receita",
        spec: bsMetal("#161616", "#1a1a1a"),
      },
      {
        id: "dourado",
        cor: "Dourado",
        amostra: [OURO],
        categorias: ["Armações douradas"],
        lente: "Recebe lentes de grau conforme a sua receita",
        spec: bsMetal(OURO, "#3a2a1a"),
      },
      {
        id: "rose",
        cor: "Rosé",
        amostra: ["#d7a091", OURO],
        categorias: ["Armações rosé"],
        lente: "Recebe lentes de grau conforme a sua receita",
        spec: bsMetal("#d49c8c", "#e2aea6"),
      },
      {
        id: "marrom-dourado",
        cor: "Marrom e dourado",
        amostra: ["#5b3a2b", OURO],
        categorias: [],
        lente: "Recebe lentes de grau conforme a sua receita",
        spec: bsMetal("#5a3828", "#4a2e20"),
      },
    ],
  },
  {
    id: "tartaruga",
    nome: "Tartaruga Retangular",
    linha: "grau",
    categorias: ["Armações retangulares", "Armações em acetato", "Modelos tartaruga"],
    descricao:
      "Acetato em tom tartaruga com formato retangular de cantos suaves. Tendência forte de 2026: sofisticação e personalidade para qualquer look.",
    fotoReal: "ig-tartaruga",
    variantes: [
      {
        id: "tartaruga",
        cor: "Tartaruga",
        amostra: ["#6b3a1c", "#c98a3c"],
        categorias: [],
        lente: "Recebe lentes de grau conforme a sua receita",
        spec: {
          kind: "acetate",
          lens: RETANGULAR,
          bridge: 0.15,
          frame: "#4a2410",
          finish: "tortoise",
          metal: PRATA,
          lensTint: "#eef3f5",
          lensOpacity: 0.1,
          rim: 0.046,
        },
      },
    ],
  },
];

function ovalMetal(cor: string, ponteira: string, translucida: boolean): GlassesSpec {
  return {
    kind: "metal",
    lens: OVAL_METAL,
    bridge: 0.17,
    frame: cor,
    finish: "metal",
    metal: cor,
    tip: ponteira,
    tipTranslucent: translucida,
    lensTint: "#eef3f5",
    lensOpacity: 0.1,
    nosePads: true,
    rim: 0.012,
  };
}

function bsMetal(cor: string, ponteira: string): GlassesSpec {
  return {
    kind: "metal",
    lens: OCTA_BS,
    bridge: 0.18,
    frame: cor,
    finish: "metal",
    metal: OURO,
    temple: OURO,
    tip: ponteira,
    lensTint: "#eef3f5",
    lensOpacity: 0.1,
    nosePads: true,
    rim: 0.011,
  };
}

/* --------------------------------------------------------------------------
 * Ajudantes
 * ------------------------------------------------------------------------ */

export type ItemVitrine = { produto: Produto; variante: Variante };

/** Chave única de uma cor de um modelo — usada para achar a imagem renderizada. */
export function chaveRender(produtoId: string, varianteId: string) {
  return `${produtoId}--${varianteId}`;
}

export function nomeCompleto(produto: Produto, variante: Variante) {
  return produto.variantes.length > 1 ? `${produto.nome} · ${variante.cor}` : produto.nome;
}

export function categoriasDe(produto: Produto, variante?: Variante) {
  if (variante) return [...produto.categorias, ...variante.categorias];
  return [...produto.categorias, ...produto.variantes.flatMap((v) => v.categorias)];
}

export function buscarItem(produtoId: string, varianteId: string): ItemVitrine {
  const produto = produtos.find((p) => p.id === produtoId);
  const variante = produto?.variantes.find((v) => v.id === varianteId);
  if (!produto || !variante) throw new Error(`Modelo não encontrado: ${produtoId}/${varianteId}`);
  return { produto, variante };
}

/**
 * Ordem da vitrine giratória da primeira tela. Alterna sol e grau, e cores
 * escuras e claras, para cada giro mostrar algo realmente diferente.
 */
export const vitrine3D: ItemVitrine[] = [
  buscarItem("panto-classico", "preto"),
  buscarItem("geometrico-sem-aro", "ambar"),
  buscarItem("bs-83114", "dourado"),
  buscarItem("oval-metal", "rose"),
  buscarItem("tartaruga", "tartaruga"),
  buscarItem("panto-classico", "mel"),
  buscarItem("redondo-metal", "preto"),
  buscarItem("panto-classico", "cristal"),
  buscarItem("geometrico-sem-aro", "oliva"),
];

/** Categorias de cada linha, na ordem em que aparecem nos filtros. */
export const categoriasPorLinha: Record<Linha, string[]> = {
  grau: [
    "Armações redondas",
    "Armações ovais",
    "Armações retangulares",
    "Armações metálicas",
    "Armações douradas",
    "Armações rosé",
    "Armações em acetato",
    "Modelos tartaruga",
  ],
  sol: [
    "Lentes escuras",
    "Lentes marrons",
    "Armações pretas",
    "Armações transparentes",
    "Modelos geométricos",
    "Modelos sofisticados e modernos",
  ],
};
