/**
 * Layout dos cards do cardápio — o que o lojista escolhe em
 * FlyDelivery → Minha Loja → Comportamento → "Layout do Cardápio".
 *
 * ONDE MORA
 *
 * `site_settings.card_layout`, dentro da mesma ficha da loja que já traz a
 * capa e o modo de navegação. O painel manda a ficha pela sincronização de
 * sempre e o servidor daqui mescla `site_settings` (não substitui).
 *
 * Atenção: NÃO confundir com `site_settings.menu_layout`, que é outra coisa
 * (o "segmento" do cardápio: pizzaria, adega, farmácia...).
 *
 * A REGRA DE OURO
 *
 * Loja que nunca abriu o editor (`card_layout` ausente) continua com o
 * cardápio que já tinha — só com o nome do produto sem cortar no meio da
 * palavra. Nenhuma loja muda de cara sozinha.
 *
 * Este arquivo tem uma cópia de mesma regra no painel
 * (`flycontrol-dash/src/lib/site/layoutDoCard.ts`). Os valores aceitos
 * precisam ser iguais nos dois lados.
 */

export type ColunasCelular = 1 | 2 | 3 | 4;
export type ColunasComputador = 2 | 3 | 4 | 5 | 6;
export type Densidade = "compacto" | "normal" | "amplo";
export type FormatoDaFoto = "quadrada" | "retrato" | "paisagem";
export type EstiloDasCategorias = "grade" | "lista";

export type LayoutDoCard = {
  colunas_celular: ColunasCelular;
  colunas_computador: ColunasComputador;
  densidade: Densidade;
  formato_foto: FormatoDaFoto;
  linhas_nome: 1 | 2;
  mostrar_descricao: boolean;
  destacar_preco: boolean;
  mostrar_indisponivel: boolean;
  categorias: EstiloDasCategorias;
  imagem_categoria: boolean;
};

/** O ponto de partida do editor: o mais parecido possível com o cardápio de hoje. */
export const LAYOUT_PADRAO: LayoutDoCard = {
  colunas_celular: 1,
  colunas_computador: 3,
  densidade: "normal",
  formato_foto: "paisagem",
  linhas_nome: 2,
  mostrar_descricao: true,
  destacar_preco: true,
  mostrar_indisponivel: false,
  categorias: "grade",
  imagem_categoria: true,
};

const OPCOES = {
  colunas_celular: [1, 2, 3, 4],
  colunas_computador: [2, 3, 4, 5, 6],
  densidade: ["compacto", "normal", "amplo"],
  formato_foto: ["quadrada", "retrato", "paisagem"],
  linhas_nome: [1, 2],
  categorias: ["grade", "lista"],
} as const;

const BOOLEANOS = [
  "mostrar_descricao",
  "destacar_preco",
  "mostrar_indisponivel",
  "imagem_categoria",
] as const;

/**
 * Lê o que veio do banco SEM quebrar: valor desconhecido cai no padrão daquele
 * campo. Devolve `null` quando a loja nunca configurou nada.
 */
export function lerLayoutDoCard(bruto: unknown): LayoutDoCard | null {
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return null;
  const b = bruto as Record<string, unknown>;
  const l: LayoutDoCard = { ...LAYOUT_PADRAO };
  for (const [campo, aceitos] of Object.entries(OPCOES)) {
    if ((aceitos as readonly unknown[]).includes(b[campo]))
      (l as Record<string, unknown>)[campo] = b[campo];
  }
  for (const campo of BOOLEANOS) if (typeof b[campo] === "boolean") l[campo] = b[campo];
  return l;
}

// ---------------------------------------------------------------------------
// Classes. Todas escritas por inteiro: o gerador de estilos só enxerga classe
// que aparece literal no código.
// ---------------------------------------------------------------------------

const GRADE_CELULAR: Record<ColunasCelular, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-3",
  4: "grid-cols-4",
};

/**
 * No computador a grade cresce aos poucos com a largura da tela: 6 colunas
 * num notebook pequeno deixariam cada card estreito demais. A partir de
 * 640px nunca fica abaixo de 2.
 */
const GRADE_COMPUTADOR: Record<ColunasComputador, string> = {
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-2 lg:grid-cols-3",
  4: "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
  5: "sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
  6: "sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6",
};

const ESPACO: Record<Densidade, string> = {
  compacto: "gap-2 sm:gap-3",
  normal: "gap-3 sm:gap-5",
  amplo: "gap-4 sm:gap-8",
};

export function classesDaGrade(l: LayoutDoCard): string {
  // Com 3 ou 4 por linha no celular a folga entre cards precisa ser mínima,
  // senão o espaço vai embora no vão e não no produto.
  const espaco = l.colunas_celular >= 3 ? "gap-1.5 sm:gap-3" : ESPACO[l.densidade];
  return `grid ${GRADE_CELULAR[l.colunas_celular]} ${GRADE_COMPUTADOR[l.colunas_computador]} ${espaco}`;
}

export const PROPORCAO_DA_FOTO: Record<FormatoDaFoto, string> = {
  quadrada: "aspect-square",
  retrato: "aspect-[4/5]",
  paisagem: "aspect-video",
};

export type ClassesDoCard = {
  corpo: string;
  nome: string;
  preco: string;
  descricao: string;
  botao: string;
  textoDoBotao: string;
  /**
   * Caixa do nome. Com 2 ou mais produtos por linha no celular o nome sai em
   * letras normais: em maiúsculas, palavras longas não cabem no card
   * ("REFRIGERAN-TE", "PASSARINH-O"). A partir de 640px volta às maiúsculas.
   */
  caixa: string;
  /** Card estreito (3-4 por linha no celular): só o essencial. */
  estreito: boolean;
};

/**
 * Tamanhos de texto e espaçamento do card. "Estreito" vale só no celular,
 * quando cabem 3 ou 4 cards por linha: a partir de 640px volta ao normal.
 */
export function classesDoCard(l: LayoutDoCard): ClassesDoCard {
  const estreito = l.colunas_celular >= 3;
  const base: Record<Densidade, Omit<ClassesDoCard, "estreito" | "caixa">> = {
    compacto: {
      corpo: "p-2.5 sm:p-3.5 gap-1.5 sm:gap-2",
      nome: "text-sm sm:text-base",
      preco: "text-sm sm:text-base",
      descricao: "text-[11px] sm:text-xs",
      botao: "py-2 sm:py-2.5",
      textoDoBotao: "text-[10px] sm:text-[11px]",
    },
    normal: {
      corpo: "p-3.5 sm:p-5 gap-2.5 sm:gap-3",
      nome: "text-base sm:text-lg",
      preco: "text-base sm:text-lg",
      descricao: "text-xs sm:text-sm",
      botao: "py-2.5 sm:py-3",
      textoDoBotao: "text-[11px] sm:text-xs",
    },
    amplo: {
      corpo: "p-4 sm:p-7 gap-3 sm:gap-4",
      nome: "text-lg sm:text-2xl",
      preco: "text-lg sm:text-2xl",
      descricao: "text-sm sm:text-base",
      botao: "py-3 sm:py-3.5",
      textoDoBotao: "text-xs sm:text-sm",
    },
  };
  const c = base[l.densidade];
  // Com 2 por linha no celular, maiúsculas ainda partem palavras longas
  // ("REFRIGERAN-TE"): no celular o nome vai em letras normais.
  const caixa =
    l.colunas_celular >= 2 ? "normal-case sm:uppercase [hyphens:manual]" : CAIXA_DO_NOME;
  if (!estreito) return { ...c, caixa, estreito };
  return {
    corpo: "p-1.5 sm:p-3.5 gap-1 sm:gap-2",
    nome: "text-[11px] sm:text-base",
    preco: "text-[11px] sm:text-base",
    descricao: "text-[10px] sm:text-xs",
    botao: "py-2 sm:py-2.5",
    textoDoBotao: "text-[9px] sm:text-[11px]",
    caixa,
    estreito,
  };
}

/**
 * Quantas linhas o nome pode ocupar. `null` = sem limite (modo amplo: o nome
 * inteiro aparece sempre).
 */
export function linhasDoNome(l: LayoutDoCard): 1 | 2 | 3 | null {
  if (l.densidade === "amplo") return null;
  // No card estreito uma linha só cortaria quase todo nome.
  if (l.colunas_celular >= 3) return 3;
  return l.linhas_nome;
}

export const CLAMP: Record<1 | 2 | 3, string> = {
  1: "line-clamp-1",
  2: "line-clamp-2",
  3: "line-clamp-3 sm:line-clamp-2",
};

/**
 * O jeito certo de quebrar o nome do produto: só entre palavras. Uma palavra
 * só é partida se, sozinha, for maior que a linha inteira (último recurso,
 * para não vazar do card). Antes valia `overflow-wrap: anywhere`, que deixava
 * o navegador partir em qualquer letra — "CALAB-RESA".
 */
export const QUEBRA_DO_NOME = "[overflow-wrap:break-word] [word-break:normal]";

/** Caixa e hifenização do nome no card comum (sem configuração, ou largo). */
export const CAIXA_DO_NOME = "uppercase [hyphens:manual]";
