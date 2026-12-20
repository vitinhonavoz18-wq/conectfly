import { describe, expect, it } from "vitest";
import { CHAVE_DA_FORMA, type FormaDePedido } from "../formaDePedido";
import { aplicarPrecosDoServidor } from "../pizza/linhaDoCarrinho";
import {
  catalogoDaCategoria,
  catalogoDoSite,
  conferirItensDoNicho,
  fichaDoProduto,
  identidadeDoItem,
  linhaDoNicho,
  nichoDoProduto,
  produtoSobConsulta,
  relogioDaLoja,
  sanearFormaDePedido,
  type DadosDaLoja,
} from "./pedidoPorNicho";
import { montarItem } from "../formaDePedido";

// Fixtures: nenhuma loja real.
const forma: FormaDePedido = {
  versao: 1,
  nicho: "acai",
  aplicado_em: "2026-12-19T12:00:00.000Z",
  origem: "painel",
  ajustes: {},
  regras: {},
  categorias: { "c-acai": "acai", "c-pizza": "pizzaria", "c-lanche": "hamburgueria" },
};

const catalogo = catalogoDoSite({
  categorias: [
    { id: "c-acai", name: "Açaí" },
    { id: "c-pizza", name: "Pizzas" },
    { id: "c-lanche", name: "Lanches" },
    { id: "c-doce", name: "Doces" },
  ],
  itens: [
    { id: "acai", name: "Açaí da casa", category_id: "c-acai", price: 15 },
    { id: "pausado", name: "Açaí zero", category_id: "c-acai", price: 15, is_active: false },
    { id: "xburguer", name: "X-Burguer", category_id: "c-lanche", price: 22.9 },
  ],
  tamanhos: [],
  bordas: [],
  adicionais: [
    { id: "nutella", name: "Nutella", price: 6 },
    { id: "bacon", name: "Bacon", price: 4 },
  ],
  bebidas: [{ id: "coca", name: "Coca lata", price: 7, is_active: true }],
});
const categorias = [
  { id: "c-acai", is_pizza: false },
  { id: "c-pizza", is_pizza: true },
  { id: "c-lanche", is_pizza: false },
  { id: "c-doce", is_pizza: false },
];
// Bacon só vale nos lanches; Nutella não tem vínculo (vale em tudo).
const vinculos = { bacon: ["c-lanche"] };
const dados: DadosDaLoja = { forma, catalogo, categorias, vinculos };

function montarAcai(quantidade = 1) {
  const ficha = fichaDoProduto({ forma, nicho: "acai", catalogo, produtoId: "acai", vinculos })!;
  const tam = ficha.etapas.find((e) => e.id === "tamanho")!.opcoes_resolvidas[1]; // 500 ml
  const base = ficha.etapas.find((e) => e.id === "base")!.opcoes_resolvidas[0];
  const escolhas = {
    selecoes: {
      tamanho: [{ id: tam.id }],
      base: [{ id: base.id }],
      adicionais: [{ id: "nutella" }],
    },
    quantidade,
  };
  const r = montarItem(ficha, escolhas);
  expect(r.ok).toBe(true);
  return { ficha, escolhas, r };
}

function itemDoPedido(quantidade = 2) {
  const { ficha, escolhas, r } = montarAcai(1);
  const linha = linhaDoNicho({ ficha, categoriaId: "c-acai", escolhas, resultado: r });
  return {
    type: "other",
    name: linha.name,
    quantity: quantidade,
    unit_price: linha.unitPrice,
    total_price: linha.unitPrice * quantidade,
    notes: linha.description,
    nicho: linha.nicho,
  };
}

describe("forma de pedido no site — configuração recebida do painel", () => {
  it("forma válida é gravada limpa; escrita errada é descartada; null continua (apaga)", () => {
    const ok = sanearFormaDePedido({ entry_mode: "direct", [CHAVE_DA_FORMA]: forma });
    expect((ok[CHAVE_DA_FORMA] as FormaDePedido).nicho).toBe("acai");
    expect(ok.entry_mode).toBe("direct");
    const ruim = sanearFormaDePedido({
      entry_mode: "direct",
      [CHAVE_DA_FORMA]: { nicho: "inventado" },
    });
    expect(ruim).toEqual({ entry_mode: "direct" });
    expect(sanearFormaDePedido({ [CHAVE_DA_FORMA]: null })).toEqual({ [CHAVE_DA_FORMA]: null });
    const sem = { entry_mode: "cards" };
    expect(sanearFormaDePedido(sem)).toBe(sem);
  });
});

describe("forma de pedido no site — qual produto tem passo a passo", () => {
  it("loja sem forma, categoria genérica ou não mapeada: cardápio de sempre", () => {
    expect(nichoDoProduto(null, categorias[0])).toBeNull();
    expect(nichoDoProduto(forma, categorias[3])).toBeNull();
    expect(nichoDoProduto(forma, undefined)).toBeNull();
  });
  it("categoria de pizza continua no montador da Pizza Premium", () => {
    expect(nichoDoProduto(forma, categorias[1])).toBeNull();
  });
  it("açaí e lanche ganham o passo a passo do nicho deles (carrinho misto)", () => {
    expect(nichoDoProduto(forma, categorias[0])).toBe("acai");
    expect(nichoDoProduto(forma, categorias[2])).toBe("hamburgueria");
  });
});

describe("forma de pedido no site — catálogo", () => {
  it("reais viram centavos e bebidas entram como bebida", () => {
    expect(catalogo.produtos.find((p) => p.id === "xburguer")!.precoCentavos).toBe(2290);
    expect(catalogo.produtos.find((p) => p.id === "coca")).toMatchObject({
      tipo: "beverage",
      precoCentavos: 700,
    });
    expect(catalogo.produtos.find((p) => p.id === "pausado")!.disponivel).toBe(false);
  });
  it("adicional vinculado a outra categoria não aparece (bacon fora do açaí)", () => {
    const doAcai = catalogoDaCategoria(catalogo, "c-acai", vinculos);
    expect(doAcai.complementos.map((c) => c.id)).toEqual(["nutella"]);
    const doLanche = catalogoDaCategoria(catalogo, "c-lanche", vinculos);
    expect(doLanche.complementos.map((c) => c.id).sort()).toEqual(["bacon", "nutella"]);
  });
});

describe("forma de pedido no site — carrinho", () => {
  it("a linha leva a receita e o preço; escolhas diferentes = linhas diferentes", () => {
    const { ficha, escolhas, r } = montarAcai();
    const linha = linhaDoNicho({ ficha, categoriaId: "c-acai", escolhas, resultado: r });
    expect(linha.unitPrice * 100).toBe(r.precoUnitarioCentavos);
    expect(linha.nicho).toMatchObject({ categoriaId: "c-acai", produtoId: "acai" });
    expect(linha.nicho!.escolhas.quantidade).toBeUndefined();
    expect(linha.description).toContain("Nutella");
    const sem = identidadeDoItem({
      ...linha.nicho!,
      escolhas: { ...linha.nicho!.escolhas, selecoes: {} },
    });
    expect(sem).not.toBe(linha.itemId);
    // A ordem das chaves não muda a identidade.
    const mesma = identidadeDoItem({
      produtoId: "acai",
      categoriaId: "c-acai",
      escolhas: Object.fromEntries(Object.entries(linha.nicho!.escolhas).reverse()),
    });
    expect(mesma).toBe(linha.itemId);
  });

  it("preço novo devolvido pelo servidor atualiza a linha montada", () => {
    const { ficha, escolhas, r } = montarAcai();
    const linha = {
      ...linhaDoNicho({ ficha, categoriaId: "c-acai", escolhas, resultado: r }),
      quantity: 1,
    };
    const [nova] = aplicarPrecosDoServidor([linha], [{ indice: 0, preco_atual_centavos: 9999 }]);
    expect(nova.unitPrice).toBe(99.99);
  });
});

describe("forma de pedido no site — conferência no servidor", () => {
  const conferir = (itens: unknown[], subtotal: number, d: DadosDaLoja | null = dados) =>
    conferirItensDoNicho({ itens, subtotalEnviado: subtotal, carregar: async () => d });

  it("item certo vira a fotografia oficial `montagem_nicho`, sem a receita", async () => {
    const it = itemDoPedido(2);
    const bebida = { type: "beverage", name: "Coca", quantity: 1, unit_price: 7, total_price: 7 };
    const r = await conferir([it, bebida], it.total_price + 7);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.conferidos).toBe(1);
    const oficial = r.itens[0];
    expect(oficial.nicho).toBeUndefined();
    expect(oficial.montagem_nicho).toMatchObject({
      nicho: "acai",
      produto_id: "acai",
      quantidade: 2,
    });
    expect(oficial.total_price).toBe(it.total_price);
    expect(r.itens[1]).toBe(bebida);
  });

  it("pedido sem item montado passa intacto, sem nem ler o cardápio", async () => {
    let leu = false;
    const itens = [{ type: "other", name: "Pastel", quantity: 1, unit_price: 9 }];
    const r = await conferirItensDoNicho({
      itens,
      subtotalEnviado: 9,
      carregar: async () => {
        leu = true;
        return dados;
      },
    });
    expect(r).toEqual({ ok: true, itens, conferidos: 0 });
    expect(leu).toBe(false);
  });

  it("preço adulterado (ou reajustado no meio) volta com o preço atual", async () => {
    const it = { ...itemDoPedido(1), unit_price: 1, total_price: 1 };
    const r = await conferir([it], 1);
    expect(r).toMatchObject({ ok: false, motivo: "preco_mudou" });
    if (r.ok || r.motivo !== "preco_mudou") return;
    expect(r.diferencas[0].preco_atual_centavos).toBe(Math.round(itemDoPedido(1).unit_price * 100));
  });

  it("subtotal menor que a soma é recusado", async () => {
    const it = itemDoPedido(1);
    expect(await conferir([it], 1)).toMatchObject({ ok: false, motivo: "subtotal_inconsistente" });
  });

  it("escolha obrigatória vazia, produto pausado, produto de outra categoria: montagem inválida", async () => {
    const vazio = { ...itemDoPedido(1), nicho: { ...itemDoPedido(1).nicho!, escolhas: {} } };
    expect(await conferir([vazio], vazio.total_price)).toMatchObject({
      ok: false,
      motivo: "montagem_invalida",
    });

    const pausado = {
      ...itemDoPedido(1),
      nicho: { ...itemDoPedido(1).nicho!, produtoId: "pausado" },
    };
    expect(await conferir([pausado], pausado.total_price)).toMatchObject({
      ok: false,
      motivo: "montagem_invalida",
    });

    const outraCategoria = {
      ...itemDoPedido(1),
      nicho: { ...itemDoPedido(1).nicho!, categoriaId: "c-lanche" },
    };
    expect(await conferir([outraCategoria], outraCategoria.total_price)).toMatchObject({
      ok: false,
      motivo: "montagem_invalida",
    });
  });

  it("lojista voltou ao genérico depois que o cliente montou: pede para montar de novo", async () => {
    const it = itemDoPedido(1);
    const r = await conferir([it], it.total_price, { ...dados, forma: null });
    expect(r).toMatchObject({ ok: false, motivo: "montagem_invalida" });
  });

  it("cardápio fora do ar: avisa, não deixa passar sem conferir", async () => {
    const it = itemDoPedido(1);
    expect(await conferir([it], it.total_price, null)).toMatchObject({
      ok: false,
      motivo: "cardapio_indisponivel",
    });
  });
});

describe("forma de pedido no site — pedido enviado", () => {
  it("o item montado vai com a receita (o servidor confere) e nunca como pizza, mesmo com 'pizza' no nome", async () => {
    const { buildOrderPayload } = await import("../flycontrol");
    const payload = buildOrderPayload({
      name: "Cliente",
      phone: "71999999999",
      address: "Rua A",
      items: [
        {
          itemId: "nicho-x-1",
          name: "Açaí pizza doce",
          description: "Tamanho do copo: 500 ml",
          unitPrice: 21,
          quantity: 2,
          nicho: { categoriaId: "c-acai", produtoId: "acai", escolhas: { selecoes: {} } },
        },
      ],
      subtotal: 42,
      total: 42,
      pizzeria_slug: "loja",
      pizzeria_name: "Loja",
      whatsapp_message: "",
    });
    const item = (payload as unknown as { order: { items: Record<string, unknown>[] } }).order
      .items[0];
    expect(item).toMatchObject({ type: "other", quantity: 2, unit_price: 21, total_price: 42 });
    expect(item.nicho).toMatchObject({ produtoId: "acai" });
  });
});

describe("forma de pedido no site — correções da revisão", () => {
  // Bolo de encomenda: a doceria tem a etapa "Data e horário".
  const formaDoce: FormaDePedido = {
    ...forma,
    nicho: "doceria",
    categorias: { "c-bolo": "doceria" },
    ajustes: { doceria: { quando: { antecedenciaHoras: 0 } } },
  };
  const catDoce = catalogoDoSite({
    categorias: [{ id: "c-bolo", name: "Bolos" }],
    itens: [
      { id: "bolo", name: "Bolo de pote", category_id: "c-bolo", price: 30 },
      { id: "consulta", name: "Bolo de casamento", category_id: "c-bolo", price: 0 },
    ],
    tamanhos: [],
    bordas: [],
    adicionais: [],
    bebidas: [],
  });
  const dadosDoce: DadosDaLoja = {
    forma: formaDoce,
    catalogo: catDoce,
    categorias: [{ id: "c-bolo", is_pizza: false }],
    fuso: "America/Sao_Paulo",
  };
  const pedidoDeBolo = (produtoId: string, escolhas: Record<string, unknown>, preco: number) => ({
    type: "other",
    name: "Bolo",
    quantity: 1,
    unit_price: preco,
    total_price: preco,
    nicho: { categoriaId: "c-bolo", produtoId, escolhas },
  });

  it("relógio da loja: meio-dia em Brasília é 12:00, não 15:00", () => {
    const r = relogioDaLoja("America/Sao_Paulo", new Date("2026-12-20T15:00:00Z"));
    expect(r.toISOString()).toBe("2026-12-20T12:00:00.000Z");
    // Fuso inválido cai no de Brasília em vez de quebrar.
    expect(relogioDaLoja("Lua/Base", new Date("2026-12-20T15:00:00Z")).toISOString()).toBe(
      "2026-12-20T12:00:00.000Z",
    );
  });

  it("encomenda para daqui a 2 horas é aceita no horário da loja", async () => {
    const it = pedidoDeBolo("bolo", { agendamento: "2026-12-20T14:00" }, 30);
    const meioDia = relogioDaLoja("America/Sao_Paulo", new Date("2026-12-20T15:00:00Z"));
    const r = await conferirItensDoNicho({
      itens: [it],
      subtotalEnviado: 30,
      carregar: async () => dadosDoce,
      agora: meioDia,
    });
    expect(r.ok).toBe(true);
    // Às 11h da loja, o mesmo horário das 10h já passou: recusado.
    const r2 = await conferirItensDoNicho({
      itens: [pedidoDeBolo("bolo", { agendamento: "2026-12-20T10:00" }, 30)],
      subtotalEnviado: 30,
      carregar: async () => dadosDoce,
      agora: meioDia,
    });
    expect(r2).toMatchObject({ ok: false, motivo: "montagem_invalida" });
  });

  it("produto sob consulta (preço zero) não é pedido pelo passo a passo", async () => {
    const ficha = fichaDoProduto({
      forma: formaDoce,
      nicho: "doceria",
      catalogo: catDoce,
      produtoId: "consulta",
    })!;
    expect(produtoSobConsulta(ficha)).toBe(true);
    const normal = fichaDoProduto({
      forma: formaDoce,
      nicho: "doceria",
      catalogo: catDoce,
      produtoId: "bolo",
    })!;
    expect(produtoSobConsulta(normal)).toBe(false);
    const r = await conferirItensDoNicho({
      itens: [pedidoDeBolo("consulta", {}, 0)],
      subtotalEnviado: 0,
      carregar: async () => dadosDoce,
    });
    expect(r).toMatchObject({ ok: false, motivo: "montagem_invalida" });
  });

  it("montagem 'oficial' forjada num item comum é descartada antes do painel", async () => {
    const forjado = {
      type: "other",
      name: "Água",
      quantity: 1,
      unit_price: 0.01,
      total_price: 0.01,
      montagem_nicho: { descricao: "AÇAÍ 1L COM TUDO", preco_unitario_centavos: 1 },
    };
    const it = itemDoPedido(1);
    const r = await conferirItensDoNicho({
      itens: [it, forjado],
      subtotalEnviado: it.total_price + 0.01,
      carregar: async () => dados,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.itens[1]).not.toHaveProperty("montagem_nicho");
    expect(r.itens[1]).toMatchObject({ name: "Água", unit_price: 0.01 });
  });

  it("'foto' enviada pelo navegador não entra: a comanda pede a receita na entrega", async () => {
    const formaFarma: FormaDePedido = {
      ...forma,
      nicho: "farmacia",
      categorias: { "c-bolo": "farmacia" },
      ajustes: {},
    };
    const d = { ...dadosDoce, forma: formaFarma };
    const it = pedidoDeBolo("bolo", { anexos: ["https://golpe.example/receita.jpg"] }, 30);
    const r = await conferirItensDoNicho({
      itens: [it],
      subtotalEnviado: 30,
      carregar: async () => d,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(JSON.stringify(r.itens[0])).not.toContain("golpe.example");
  });
});
