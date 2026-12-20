import { describe, expect, it } from "vitest";
import {
  categoriaParaLeitura,
  complementoParaLeitura,
  ehCategoriaDeAdicional,
  ehCategoriaDeBorda,
} from "./leituraParaOPainel";

describe("leitura do cardápio para o painel conferir", () => {
  it("categoria vai com a foto (e sem foto vira null)", () => {
    const comFoto = categoriaParaLeitura({
      id: "c1",
      name: "Bebidas",
      image_url: "https://img.exemplo/heineken.webp",
      is_active: true,
      sort_order: 0,
    });
    expect(comFoto.image_url).toBe("https://img.exemplo/heineken.webp");
    expect(comFoto.active).toBe(true);
    expect(categoriaParaLeitura({ id: "c2", name: "Petiscos" }).image_url).toBeNull();
  });

  it("adicional vai com a foto e com o código da loja", () => {
    const a = complementoParaLeitura(
      {
        id: "a1",
        name: "Canudos - 10 unidades",
        price: 2,
        image_url: "https://img.exemplo/c.webp",
        is_active: true,
      },
      "loja-1",
    );
    expect(a).toMatchObject({
      id: "a1",
      pizzeria_id: "loja-1",
      name: "Canudos - 10 unidades",
      image_url: "https://img.exemplo/c.webp",
      active: true,
    });
    expect(
      complementoParaLeitura({ id: "a2", name: "Limão", price: 1 }, "loja-1").image_url,
    ).toBeNull();
  });

  it("reconhece a categoria ADICIONAIS que o próprio site cria (antes ficava de fora)", () => {
    expect(ehCategoriaDeAdicional({ name: "ADICIONAIS" })).toBe(true);
    expect(ehCategoriaDeAdicional({ name: "Adicional" })).toBe(true);
    expect(ehCategoriaDeAdicional({ name: "Complementos" })).toBe(true);
    expect(ehCategoriaDeAdicional({ name: "Bebidas" })).toBe(false);
    expect(ehCategoriaDeBorda({ name: "BORDAS RECHEADAS" })).toBe(true);
    expect(ehCategoriaDeBorda({ name: "ADICIONAIS" })).toBe(false);
  });
});
