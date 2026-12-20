/**
 * A forma de pedido por nicho, do lado do SITE.
 *
 * O motor (etapas, conta em centavos, descrição para a cozinha) está em
 * `lib/site/formaDePedido.ts`, cópia do painel. Aqui fica só a cola com o
 * jeito do site guardar as coisas:
 *
 *   1. `catalogoDoSite` — o cardápio do banco do site no formato do motor;
 *   2. `fluxoDoItem` — este produto tem passo a passo? qual?;
 *   3. `linhaDoNicho` — o item montado vira uma linha do carrinho;
 *   4. `conferirItensDoNicho` — o servidor refaz a conta antes do pedido
 *      seguir para o painel (o navegador mostra; quem decide é o servidor).
 *
 * REGRA DE OURO: loja sem `order_flow` (ou categoria no genérico) = o
 * cardápio de sempre, sem passo a passo. Categorias de pizza (`is_pizza`)
 * continuam no montador da Pizza Premium, que já é o fluxo da pizzaria.
 */

import {
  CHAVE_DA_FORMA,
  conferirFormaDePedido,
  fichaDoItem,
  lerFormaDePedido,
  montarItem,
  nichoDaCategoria,
  registrarMontagem,
  type CatalogoDaLoja,
  type Escolhas,
  type FichaDoItem,
  type FormaDePedido,
  type Nicho,
  type RegistroDaMontagem,
  type ResultadoDaMontagem,
} from "../formaDePedido";
import { adicionaisDaCategoria, type VinculosDeAdicional } from "../adicionaisDaCategoria";
import { FUSO_PADRAO, lerProgramacao } from "../heroSchedule";
import { centavosParaReais, chaveDeNome, reaisParaCentavos } from "../pizza/motorDePreco";
import type { CartLine } from "../types";

// ---------------------------------------------------------------------------
// 0. Configuração recebida do painel
// ---------------------------------------------------------------------------

/**
 * Confere a forma de pedido que chegou do painel antes de gravar. Escrita
 * errada é descartada — a loja fica no cardápio de sempre, em vez de abrir
 * para o cliente um passo a passo quebrado. `null` passa (é o "apagar").
 */
export function sanearFormaDePedido<T extends Record<string, unknown>>(ss: T): T {
  if (!ss || typeof ss !== "object" || !(CHAVE_DA_FORMA in ss)) return ss;
  const bruto = ss[CHAVE_DA_FORMA];
  if (bruto === null) return ss;
  const { forma } = conferirFormaDePedido(bruto);
  const limpo: Record<string, unknown> = { ...ss };
  if (forma) limpo[CHAVE_DA_FORMA] = forma;
  else delete limpo[CHAVE_DA_FORMA];
  return limpo as T;
}

// ---------------------------------------------------------------------------
// 1. O cardápio do site no formato do motor
// ---------------------------------------------------------------------------

type Linha = Record<string, unknown>;

export type LinhasDoSite = {
  /** Categorias de produto (sem as de bordas/adicionais). */
  categorias: Linha[];
  /** Itens dessas categorias (`menu_items`). */
  itens: Linha[];
  /** Tamanhos da loja (`pizzeria_pizza_sizes`, ou o formato da página). */
  tamanhos: Linha[];
  bordas: Linha[];
  adicionais: Linha[];
  /** `pizzeria_beverages`. */
  bebidas: Linha[];
};

const texto = (v: unknown) => String(v ?? "").trim();
const ativo = (l: Linha) => l.is_active !== false && l.active !== false;

function precosPorTamanho(bruto: unknown): Record<string, number> {
  const saida: Record<string, number> = {};
  if (!bruto || typeof bruto !== "object" || Array.isArray(bruto)) return saida;
  for (const [k, v] of Object.entries(bruto as Record<string, unknown>)) {
    if (typeof v === "number" && Number.isInteger(v) && v >= 0) saida[chaveDeNome(k)] = v;
  }
  return saida;
}

function maxQuantidade(v: unknown) {
  const n = Number(v);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

/** Reais com casas decimais (como o site guarda) → centavos inteiros. */
export function catalogoDoSite(l: LinhasDoSite): CatalogoDaLoja {
  const complemento = (tipo: string) => (c: Linha) => ({
    id: texto(c.id),
    nome: texto(c.name),
    tipo,
    precoCentavos: reaisParaCentavos(c.price),
    ativo: ativo(c),
    precosPorTamanho: precosPorTamanho(c.pizza_size_prices_cents),
    maxQuantidade: maxQuantidade(c.max_quantity),
  });
  return {
    categorias: l.categorias.map((c) => ({
      id: texto(c.id),
      nome: texto(c.name),
      ativa: ativo(c),
    })),
    produtos: [
      ...l.itens.map((p) => ({
        id: texto(p.id),
        nome: texto(p.name),
        categoriaId: p.category_id ? texto(p.category_id) : null,
        precoCentavos: reaisParaCentavos(p.price),
        tipo: null,
        disponivel: ativo(p),
        precosPorTamanho: precosPorTamanho(p.pizza_size_prices_cents),
        ingredientes: Array.isArray(p.ingredients)
          ? (p.ingredients as unknown[]).map(texto).filter(Boolean).slice(0, 40)
          : [],
      })),
      ...l.bebidas.map((b) => ({
        id: texto(b.id),
        nome: texto(b.name),
        categoriaId: null,
        precoCentavos: reaisParaCentavos(b.price),
        tipo: "beverage",
        disponivel: ativo(b),
        precosPorTamanho: {},
        ingredientes: [],
      })),
    ],
    tamanhos: [...l.tamanhos]
      .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0))
      .map((t) => ({
        id: texto(t.id ?? t.name ?? t.label),
        nome: texto(t.name ?? t.label),
        precoCentavos: reaisParaCentavos(t.price),
        maxSabores: Math.max(1, Math.round(Number(t.max_flavors) || 1)),
        ativo: ativo(t),
      })),
    complementos: [
      ...l.bordas.map(complemento("borda")),
      ...l.adicionais.map(complemento("adicional")),
    ],
  };
}

/**
 * Só os adicionais que valem para a categoria do produto (os mesmos vínculos
 * do card de sempre). Sem isto, quem monta o açaí veria bacon.
 */
export function catalogoDaCategoria(
  base: CatalogoDaLoja,
  categoriaId: string | null,
  vinculos?: VinculosDeAdicional,
): CatalogoDaLoja {
  const adicionais = base.complementos.filter((c) => c.tipo === "adicional");
  const validos = new Set(
    adicionaisDaCategoria(adicionais, categoriaId, vinculos).map((a) => a.id),
  );
  return {
    ...base,
    complementos: base.complementos.filter((c) => c.tipo !== "adicional" || validos.has(c.id)),
  };
}

// ---------------------------------------------------------------------------
// 2. Este produto tem passo a passo?
// ---------------------------------------------------------------------------

/**
 * O nicho do produto, ou `null` quando ele segue no cardápio de sempre:
 * loja sem forma escolhida, categoria no genérico, ou categoria de pizza
 * (essa já tem o montador próprio). A pizzaria fora de uma categoria de
 * pizza também fica no simples: o montador de pizza é o da Pizza Premium.
 */
export function nichoDoProduto(
  forma: FormaDePedido | null,
  categoria: { id: string; is_pizza?: boolean | null } | null | undefined,
): Exclude<Nicho, "generico" | "pizzaria"> | null {
  if (!forma || !categoria || categoria.is_pizza) return null;
  const nicho = nichoDaCategoria(forma, categoria.id);
  if (nicho === "generico" || nicho === "pizzaria") return null;
  return nicho;
}

export function fichaDoProduto(args: {
  forma: FormaDePedido;
  nicho: Nicho;
  catalogo: CatalogoDaLoja;
  produtoId: string;
  vinculos?: VinculosDeAdicional;
}): FichaDoItem | null {
  const produto = args.catalogo.produtos.find((p) => p.id === args.produtoId);
  if (!produto) return null;
  const cat = catalogoDaCategoria(args.catalogo, produto.categoriaId, args.vinculos);
  return fichaDoItem(args.forma, args.nicho, produto, cat);
}

/**
 * Produto "sob consulta": sem preço próprio e sem um tamanho obrigatório que
 * dê preço a ele. No cardápio de sempre ele aparece como "CONSULTAR" e não
 * pode ser pedido; o passo a passo respeita a mesma regra — senão o cliente
 * levaria por R$ 0 o que o lojista quis combinar por conversa.
 */
export function produtoSobConsulta(ficha: FichaDoItem): boolean {
  const p = ficha.produto;
  if (p.precoCentavos > 0) return false;
  const tamanho = ficha.etapas.find((e) => e.tipo === "tamanho");
  if (!tamanho || !tamanho.obrigatoria) return true;
  const disponiveis = tamanho.opcoes_resolvidas.filter((o) => o.disponivel);
  if (!disponiveis.length) return true;
  return disponiveis.some((o) => {
    const proprio = p.precosPorTamanho[chaveDeNome(o.nome)];
    return (typeof proprio === "number" ? proprio : o.precoCentavos) <= 0;
  });
}

/** O fuso da loja (o mesmo da programação da capa), ou o de Brasília. */
export function fusoDaLoja(siteSettings: unknown): string {
  return lerProgramacao(siteSettings).fuso || FUSO_PADRAO;
}

/**
 * "Agora" no relógio da loja, no formato que o motor usa para a data da
 * encomenda: o horário de parede da loja escrito como se fosse UTC. Sem
 * isto, o servidor (que roda em UTC) e um celular em outro fuso achariam que
 * são 3 horas mais tarde do que na loja e recusariam horários válidos.
 */
export function relogioDaLoja(fuso: string, instante: Date = new Date()): Date {
  const tentar = (tz: string) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", {
        timeZone: tz,
        hourCycle: "h23",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
        .formatToParts(instante)
        .map((x) => [x.type, x.value]),
    ) as Record<string, string>;
    const n = [p.year, p.month, p.day, p.hour, p.minute, p.second].map(Number);
    if (n.some((x) => !Number.isFinite(x))) return null;
    return new Date(Date.UTC(n[0], n[1] - 1, n[2], n[3] % 24, n[4], n[5]));
  };
  for (const tz of [fuso, FUSO_PADRAO]) {
    try {
      const r = tentar(tz);
      if (r) return r;
    } catch {
      // Fuso desconhecido: tenta o padrão.
    }
  }
  return instante;
}

// ---------------------------------------------------------------------------
// 3. Linha do carrinho
// ---------------------------------------------------------------------------

/** O que a linha guarda para o servidor refazer a conta e para editar depois. */
export type ItemDoNicho = {
  categoriaId: string;
  produtoId: string;
  /** A receita de UMA unidade (a quantidade é a do carrinho). */
  escolhas: Escolhas;
};

function resumo(t: string): string {
  let h = 5381;
  for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

/**
 * Identidade da linha: tudo que muda o item entra aqui. Dois açaís de 500 ml,
 * um com granola e outro sem, são duas linhas — como dois pedidos diferentes
 * na comanda.
 */
export function identidadeDoItem(item: ItemDoNicho): string {
  const { quantidade: _q, ...receita } = item.escolhas;
  void _q;
  const ordenar = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(ordenar);
    if (v && typeof v === "object")
      return Object.fromEntries(
        Object.keys(v as object)
          .sort()
          .map((k) => [k, ordenar((v as Record<string, unknown>)[k])]),
      );
    return v;
  };
  return `nicho-${item.produtoId}-${resumo(JSON.stringify(ordenar(receita)))}`;
}

export function linhaDoNicho(args: {
  ficha: FichaDoItem;
  categoriaId: string;
  escolhas: Escolhas;
  resultado: ResultadoDaMontagem;
}): Omit<CartLine, "quantity"> {
  const { quantidade: _q, ...receita } = args.escolhas;
  void _q;
  const nicho: ItemDoNicho = {
    categoriaId: args.categoriaId,
    produtoId: args.ficha.produto.id,
    escolhas: receita,
  };
  return {
    itemId: identidadeDoItem(nicho),
    name: args.ficha.produto.nome,
    description: args.resultado.linhas.map((l) => `${l.titulo}: ${l.texto}`).join(" • "),
    unitPrice: centavosParaReais(args.resultado.precoUnitarioCentavos),
    nicho,
  };
}

// ---------------------------------------------------------------------------
// 4. Conferência no servidor
// ---------------------------------------------------------------------------

export type DadosDaLoja = {
  forma: FormaDePedido | null;
  /** Fuso da loja, para conferir a data das encomendas no relógio dela. */
  fuso?: string;
  catalogo: CatalogoDaLoja;
  categorias: { id: string; is_pizza?: boolean | null }[];
  vinculos?: VinculosDeAdicional;
};

export type ItemRecebido = Record<string, unknown> & {
  name?: string;
  quantity?: number;
  unit_price?: number;
  total_price?: number;
  nicho?: ItemDoNicho;
};

export type ResultadoDaConferenciaDoNicho =
  | { ok: true; itens: ItemRecebido[]; conferidos: number }
  | {
      ok: false;
      motivo: "montagem_invalida";
      indice: number;
      erros: { etapa: string; mensagem: string }[];
    }
  | {
      ok: false;
      motivo: "preco_mudou";
      diferencas: {
        indice: number;
        nome: string;
        preco_enviado_centavos: number;
        preco_atual_centavos: number;
      }[];
    }
  | {
      ok: false;
      motivo: "subtotal_inconsistente";
      subtotal_enviado: number;
      soma_dos_itens: number;
    }
  | { ok: false; motivo: "cardapio_indisponivel"; indice: number };

export function temNicho(item: unknown): item is ItemRecebido & { nicho: ItemDoNicho } {
  if (!item || typeof item !== "object") return false;
  const n = (item as ItemRecebido).nicho;
  return (
    !!n &&
    typeof n === "object" &&
    typeof n.produtoId === "string" &&
    typeof n.categoriaId === "string" &&
    !!n.escolhas &&
    typeof n.escolhas === "object"
  );
}

/**
 * Refaz, com o cardápio oficial, a conta de cada item montado por nicho:
 *   - escolha que não existe mais / obrigatória vazia → recusa e diz o motivo;
 *   - preço mudou desde que o cliente montou → recusa com o preço novo (quem
 *     aceita pagar o novo valor é o cliente, nunca o sistema em silêncio);
 *   - tudo certo → troca pelo item oficial, com a fotografia
 *     `montagem_nicho` que o painel mostra na comanda, na impressão e na
 *     notificação.
 * Também confere o subtotal: senão bastaria mandar os itens certos com um
 * subtotal menor.
 */
export async function conferirItensDoNicho(args: {
  itens: unknown[];
  subtotalEnviado: number;
  carregar: () => Promise<DadosDaLoja | null>;
  agora?: Date;
}): Promise<ResultadoDaConferenciaDoNicho> {
  if (!args.itens.some(temNicho))
    return { ok: true, itens: args.itens as ItemRecebido[], conferidos: 0 };
  const dados = await args.carregar();
  const saida: ItemRecebido[] = [];
  const diferencas: Extract<
    ResultadoDaConferenciaDoNicho,
    { motivo: "preco_mudou" }
  >["diferencas"] = [];
  let conferidos = 0;

  for (let i = 0; i < args.itens.length; i++) {
    const item = args.itens[i] as ItemRecebido;
    if (!temNicho(item)) {
      // A fotografia oficial só pode nascer AQUI. Uma que chegue pronta do
      // navegador é descartada — senão qualquer um mandaria à cozinha uma
      // "montagem conferida" inventada.
      if (item && typeof item === "object" && ("montagem_nicho" in item || "nicho" in item)) {
        const { montagem_nicho: _m, nicho: _n, ...limpo } = item;
        void _m;
        void _n;
        saida.push(limpo as ItemRecebido);
      } else saida.push(item);
      continue;
    }
    if (!dados) return { ok: false, motivo: "cardapio_indisponivel", indice: i };
    const forma = dados.forma;
    const produto = dados.catalogo.produtos.find((p) => p.id === item.nicho.produtoId);
    const categoria = dados.categorias.find((c) => c.id === produto?.categoriaId);
    const nicho = nichoDoProduto(forma, categoria);
    if (!forma || !produto || !nicho || categoria?.id !== item.nicho.categoriaId) {
      return {
        ok: false,
        motivo: "montagem_invalida",
        indice: i,
        erros: [
          { etapa: "produto", mensagem: "Este item mudou no cardápio. Monte de novo, por favor." },
        ],
      };
    }
    const ficha = fichaDoProduto({
      forma,
      nicho,
      catalogo: dados.catalogo,
      produtoId: produto.id,
      vinculos: dados.vinculos,
    })!;
    if (produtoSobConsulta(ficha)) {
      return {
        ok: false,
        motivo: "montagem_invalida",
        indice: i,
        erros: [
          {
            etapa: "produto",
            mensagem: `${produto.nome} é sob consulta: fale com a loja para combinar o preço.`,
          },
        ],
      };
    }
    // A quantidade que vale é a do carrinho, que é a que o cliente vê e paga.
    const quantidade = Number(item.quantity) || 1;
    // O site ainda não recebe arquivos: endereço de "foto" vindo do navegador
    // não é aceito (a comanda diz para apresentar a receita na entrega).
    const { anexos: _a, ...receita } = item.nicho.escolhas;
    void _a;
    const agora = args.agora ?? relogioDaLoja(dados.fuso ?? FUSO_PADRAO);
    const r = montarItem(ficha, { ...receita, quantidade }, { agora });
    if (!r.ok)
      return {
        ok: false,
        motivo: "montagem_invalida",
        indice: i,
        erros: r.erros.map((e) => ({ etapa: e.etapa, mensagem: e.mensagem })),
      };

    const enviado = reaisParaCentavos(item.unit_price);
    if (enviado !== r.precoUnitarioCentavos) {
      diferencas.push({
        indice: i,
        nome: String(item.name ?? produto.nome),
        preco_enviado_centavos: enviado,
        preco_atual_centavos: r.precoUnitarioCentavos,
      });
      continue;
    }

    const registro: RegistroDaMontagem = registrarMontagem(ficha, r);
    conferidos += 1;
    const { nicho: _n, ...resto } = item;
    void _n;
    saida.push({
      ...resto,
      name: produto.nome,
      quantity: registro.quantidade,
      unit_price: centavosParaReais(registro.preco_unitario_centavos),
      total_price: centavosParaReais(registro.total_centavos),
      notes: registro.descricao,
      montagem_nicho: registro,
    });
  }

  if (diferencas.length > 0) return { ok: false, motivo: "preco_mudou", diferencas };

  const soma = saida.reduce((s, it) => {
    const total = it.total_price ?? Number(it.unit_price ?? 0) * Number(it.quantity ?? 1);
    return s + reaisParaCentavos(total);
  }, 0);
  if (conferidos > 0 && Math.abs(soma - reaisParaCentavos(args.subtotalEnviado)) > 1) {
    return {
      ok: false,
      motivo: "subtotal_inconsistente",
      subtotal_enviado: args.subtotalEnviado,
      soma_dos_itens: centavosParaReais(soma),
    };
  }
  return { ok: true, itens: saida, conferidos };
}

/** A forma de pedido gravada na loja (`site_settings.order_flow`), ou `null`. */
export function formaDaLoja(siteSettings: unknown): FormaDePedido | null {
  return lerFormaDePedido(siteSettings);
}

// ---------------------------------------------------------------------------
// 5. Do jeito que o cardápio público já vem carregado (navegador)
// ---------------------------------------------------------------------------

/**
 * O catálogo a partir dos dados que a página do cardápio já tem em mãos
 * (`SiteData`), sem nova consulta ao banco. Usa as mesmas regras do servidor
 * (`carregarDadosDaLoja.server.ts`) para o cliente ver o mesmo preço que o
 * servidor vai conferir.
 */
export function catalogoDaPagina(dados: {
  categories: (Linha & { items?: Linha[] })[];
  pizzaSizes?: Linha[];
  beverages?: Linha[];
  ehBordas: (c: Linha) => boolean;
  ehAdicionais: (c: Linha) => boolean;
}): CatalogoDaLoja {
  const comuns = dados.categories.filter((c) => !dados.ehBordas(c) && !dados.ehAdicionais(c));
  return catalogoDoSite({
    categorias: comuns,
    itens: comuns.flatMap((c) => c.items ?? []),
    tamanhos: dados.pizzaSizes ?? [],
    bordas: dados.categories.filter(dados.ehBordas).flatMap((c) => c.items ?? []),
    adicionais: dados.categories.filter(dados.ehAdicionais).flatMap((c) => c.items ?? []),
    bebidas: dados.beverages ?? [],
  });
}
