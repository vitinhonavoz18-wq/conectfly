import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { BeverageRow, RestaurantRow } from "@/lib/site/types";

vi.mock("./CartContext", () => ({
  useCart: () => ({ addLine: vi.fn(), replaceLine: vi.fn(), setCartOpen: vi.fn(), lines: [] }),
}));
vi.mock("./SiteBeverageSection", () => ({ SiteBeverageSection: () => null }));
vi.mock("./SitePizzaBuilder", () => ({ SitePizzaBuilder: () => null }));
vi.mock("./SiteMenuItemCard", () => ({ SiteMenuItemCard: () => null }));

const { SiteMenuSection, FundoDasBebidas } = await import("./SiteMenuSection");

const restaurante = {
  id: "r",
  name: "Adega",
  slug: "adega",
  site_settings: {},
} as unknown as RestaurantRow;
const bebidas = [
  { id: "b1", name: "Heineken Long 350ml", price: 8, is_active: true },
] as unknown as BeverageRow[];
const categorias = [
  { id: "c1", name: "Petiscos", image_url: "https://img/petiscos.webp", items: [] },
] as never[];

const FOTO = "https://img/heineken.webp";

describe("card virtual Bebidas", () => {
  for (const modo of ["cards", "navigation"] as const) {
    it(`[${modo}] com foto da categoria Bebidas: mostra a foto`, () => {
      const html = renderToStaticMarkup(
        <SiteMenuSection
          categories={categorias}
          restaurant={restaurante}
          entryMode={modo}
          beverages={bebidas}
          imagemDasBebidas={FOTO}
        />,
      );
      expect(html).toContain(`src="${FOTO}"`);
      expect(html).toContain("data-foto-das-bebidas");
      // A foto das outras categorias continua igual.
      expect(html).toContain('src="https://img/petiscos.webp"');
    });

    it(`[${modo}] sem foto: continua o 🍺, sem imagem no card`, () => {
      const html = renderToStaticMarkup(
        <SiteMenuSection
          categories={categorias}
          restaurant={restaurante}
          entryMode={modo}
          beverages={bebidas}
        />,
      );
      expect(html).toContain("🍺");
      expect(html).not.toContain("data-foto-das-bebidas");
    });
  }

  it("o 🍺 fica por baixo da foto (se a foto quebrar, o card não fica vazio)", () => {
    const html = renderToStaticMarkup(<FundoDasBebidas foto={FOTO} tamanhoDoEmoji="text-7xl" />);
    expect(html.indexOf("🍺")).toBeGreaterThan(-1);
    expect(html.indexOf("🍺")).toBeLessThan(html.indexOf("<img"));
  });

  it("foto vazia conta como sem foto", () => {
    const html = renderToStaticMarkup(<FundoDasBebidas foto="  " tamanhoDoEmoji="text-5xl" />);
    expect(html).not.toContain("<img");
  });
});
