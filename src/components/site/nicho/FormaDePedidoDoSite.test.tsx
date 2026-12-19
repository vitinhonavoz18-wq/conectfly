import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { MenuItemRow, SiteData } from "@/lib/site/types";

vi.mock("../CartContext", () => ({ useCart: () => ({ addLine: vi.fn() }) }));

const { FormaDePedidoProvider } = await import("./FormaDePedidoDoSite");
const { SiteMenuItemCard } = await import("../SiteMenuItemCard");
const { MontadorDoNicho } = await import("./MontadorDoNicho");
const { fichaDoProduto, catalogoDaPagina } = await import("@/lib/site/nicho/pedidoPorNicho");

// Fixture: nenhuma loja real.
const acai = {
  id: "acai",
  name: "Açaí da casa",
  category_id: "c-acai",
  restaurant_id: "r",
  description: null,
  price: 15,
  sizes: [{ label: "300 ml", price: 15 }],
  sort_order: 0,
  is_special: false,
  special_extra: 0,
} as MenuItemRow;

function dados(siteSettings: Record<string, unknown>): SiteData {
  return {
    restaurant: { id: "r", slug: "loja", site_settings: siteSettings, show_item_images: false },
    categories: [
      { id: "c-acai", name: "Açaí", is_pizza: false, items: [acai] },
      {
        id: "c-add",
        name: "Adicionais",
        is_pizza: false,
        items: [{ id: "nut", name: "Nutella", price: 6 }],
      },
    ],
    comboGroups: [],
  } as unknown as SiteData;
}

const forma = {
  versao: 1,
  nicho: "acai",
  aplicado_em: "2026-12-19T12:00:00.000Z",
  origem: "painel",
  ajustes: {},
  regras: {},
  categorias: { "c-acai": "acai" },
};

function cartao(siteSettings: Record<string, unknown>) {
  const d = dados(siteSettings);
  return renderToStaticMarkup(
    <FormaDePedidoProvider data={d}>
      <SiteMenuItemCard item={acai} restaurant={d.restaurant} />
    </FormaDePedidoProvider>,
  );
}

describe("cartão do produto com forma de pedido por nicho", () => {
  it("loja que nunca escolheu: cartão exatamente como antes (adiciona direto, com tamanhos)", () => {
    const html = cartao({});
    expect(html).toContain("Adicionar ao pedido");
    expect(html).toContain("300 ml");
    expect(html).not.toContain("Montar");
  });

  it("categoria no fluxo do açaí: o botão vira “Montar” e os atalhos de tamanho saem do cartão", () => {
    const html = cartao({ order_flow: forma });
    expect(html).toContain("Montar e adicionar");
    expect(html).toContain('aria-label="Montar Açaí da casa"');
    expect(html).not.toContain("300 ml");
  });

  it("forma escrita errada é ignorada: cartão de sempre", () => {
    expect(cartao({ order_flow: { nicho: "inventado" } })).toContain("Adicionar ao pedido");
  });

  it("o passo a passo abre na primeira etapa, com preço e uma decisão por vez", () => {
    const d = dados({});
    const catalogo = catalogoDaPagina({
      categories: d.categories as never,
      ehBordas: () => false,
      ehAdicionais: (c) => c.name === "Adicionais",
    });
    const ficha = fichaDoProduto({
      forma: forma as never,
      nicho: "acai",
      catalogo,
      produtoId: "acai",
    })!;
    const html = renderToStaticMarkup(
      <MontadorDoNicho ficha={ficha} onAdicionar={() => {}} onCancelar={() => {}} />,
    );
    expect(html).toContain("Tamanho do copo");
    expect(html).toContain("Próximo");
    expect(html).toContain("R$");
  });
});
