import { describe, expect, it } from "vitest";
import { publicBeverageMenu } from "./publicBeverageMenu";
import type { SiteData } from "./types";

const data = {
  restaurant: { site_settings: {} },
  categories: [
    { name: "BEBIDAS", items: [
      { id: "legacy-water", name: "[agua] Água", price: 5 },
      { id: "juice", name: "Suco", sizes: [{ label: "300 ml", price: 8 }, { label: "500 ml", price: 12 }] },
      { id: "hidden", name: "Indisponível", is_active: false },
    ] },
    { name: "Combo com bebida", items: [] },
  ],
  beverages: [{ id: "official", name: "Água", price: 5, size: null }],
} as unknown as SiteData;

describe("bebidas do cardápio público", () => {
  it("reúne os cadastros, mantém tamanhos e preços e prioriza o registro da aba", () => {
    const menu = publicBeverageMenu(data);
    expect(menu.categories.map(c => c.name)).toEqual(["Combo com bebida"]);
    expect(menu.beverages?.map(b => [b.id, b.price])).toEqual([
      ["official", 5], ["juice-size-0", 8], ["juice-size-1", 12],
    ]);
    expect(data.categories).toHaveLength(2);
  });
  it("respeita a seção desativada e categorias ocultas", () => {
    expect(publicBeverageMenu({ ...data, restaurant: { ...data.restaurant, site_settings: { beverages_visibility: false } } }).beverages).toEqual([]);
    expect(publicBeverageMenu({ ...data, categories: data.categories.map(c => ({ ...c, show_on_public_site: false })) }).beverages).toEqual(data.beverages);
  });
});

describe("foto do card único de bebidas", () => {
  const base = (categories: unknown[]) =>
    ({ restaurant: { site_settings: {} }, categories, beverages: [] }) as unknown as SiteData;

  it("guarda a foto da categoria Bebidas, que sai da lista", () => {
    const menu = publicBeverageMenu(
      base([
        { name: "Cervejas", image_url: "https://img/cervejas.webp", items: [] },
        { name: "Bebidas", image_url: "https://img/heineken.webp", items: [] },
        { name: "Petiscos", image_url: "https://img/petiscos.webp", items: [] },
      ]),
    );
    expect(menu.imagemDasBebidas).toBe("https://img/heineken.webp");
    expect(menu.categories.map((c) => c.name)).toEqual(["Petiscos"]);
  });

  it("sem a categoria Bebidas, usa a primeira categoria de bebida com foto", () => {
    const menu = publicBeverageMenu(
      base([
        { name: "Refrigerantes", image_url: "", items: [] },
        { name: "Cervejas", image_url: "https://img/cervejas.webp", items: [] },
      ]),
    );
    expect(menu.imagemDasBebidas).toBe("https://img/cervejas.webp");
  });

  it("sem foto nenhuma (ou categoria oculta): null, e o card fica com o 🍺", () => {
    expect(publicBeverageMenu(base([{ name: "Bebidas", image_url: null, items: [] }])).imagemDasBebidas).toBeNull();
    expect(
      publicBeverageMenu(
        base([{ name: "Bebidas", image_url: "https://img/x.webp", show_on_public_site: false, items: [] }]),
      ).imagemDasBebidas,
    ).toBeNull();
  });
});
