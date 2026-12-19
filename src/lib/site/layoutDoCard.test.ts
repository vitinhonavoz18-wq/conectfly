import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  LAYOUT_PADRAO,
  classesDaGrade,
  classesDoCard,
  lerLayoutDoCard,
  linhasDoNome,
  QUEBRA_DO_NOME,
} from "./layoutDoCard";
import { layoutDaUrl, origemDoPainelPermitida } from "./useLayoutDoCard";

const fonte = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");

describe("layout dos cards — leitura da ficha", () => {
  it("loja que nunca abriu o editor fica sem configuração (cardápio de sempre)", () => {
    expect(lerLayoutDoCard(undefined)).toBeNull();
    expect(lerLayoutDoCard(null)).toBeNull();
    expect(lerLayoutDoCard("grade")).toBeNull();
    expect(lerLayoutDoCard([1, 2])).toBeNull();
  });

  it("valor desconhecido cai no padrão daquele campo, sem derrubar os outros", () => {
    const l = lerLayoutDoCard({ colunas_celular: 9, densidade: "amplo", mostrar_descricao: "sim" });
    expect(l).toEqual({ ...LAYOUT_PADRAO, densidade: "amplo" });
  });

  it("lê todas as escolhas válidas", () => {
    const escolhas = {
      colunas_celular: 2,
      colunas_computador: 5,
      densidade: "compacto",
      formato_foto: "quadrada",
      linhas_nome: 1,
      mostrar_descricao: false,
      destacar_preco: false,
      mostrar_indisponivel: true,
      categorias: "lista",
      imagem_categoria: false,
    };
    expect(lerLayoutDoCard(escolhas)).toEqual(escolhas);
  });
});

describe("layout dos cards — classes", () => {
  it("grade segue o número de produtos por linha no celular e no computador", () => {
    const g = classesDaGrade({ ...LAYOUT_PADRAO, colunas_celular: 2, colunas_computador: 6 });
    expect(g).toContain("grid-cols-2");
    expect(g).toContain("xl:grid-cols-6");
    expect(g).toContain("sm:grid-cols-3"); // nunca 6 colunas num tablet
  });

  it("nome nunca é limitado no modo amplo (cabe inteiro)", () => {
    expect(linhasDoNome({ ...LAYOUT_PADRAO, densidade: "amplo", linhas_nome: 1 })).toBeNull();
  });

  it("card estreito (3 ou 4 por linha) dá 3 linhas ao nome e esconde a descrição", () => {
    const l = { ...LAYOUT_PADRAO, colunas_celular: 4 as const };
    expect(linhasDoNome(l)).toBe(3);
    expect(classesDoCard(l).estreito).toBe(true);
  });

  it("com 2+ por linha no celular o nome sai em letras normais (maiúsculas partiam palavras)", () => {
    expect(classesDoCard({ ...LAYOUT_PADRAO, colunas_celular: 2 }).caixa).toContain("normal-case");
    expect(classesDoCard({ ...LAYOUT_PADRAO, colunas_celular: 4 }).caixa).toContain("sm:uppercase");
    expect(classesDoCard(LAYOUT_PADRAO).caixa).toBe("uppercase [hyphens:manual]");
  });

  it("nome quebra só entre palavras (o corte 'CALAB-RESA' acabou)", () => {
    expect(QUEBRA_DO_NOME).toContain("[overflow-wrap:break-word]");
    expect(QUEBRA_DO_NOME).not.toContain("anywhere");
    const card = fonte("components/site/SiteMenuItemCard.tsx");
    const bebida = fonte("components/site/SiteBeverageSection.tsx");
    expect(card).toContain("QUEBRA_DO_NOME");
    expect(bebida).toContain("QUEBRA_DO_NOME");
    // o nome do produto não divide mais a linha com o preço
    expect(card).not.toMatch(/font-black[^"]*\[overflow-wrap:anywhere\]/);
  });
});

describe("prévia ao vivo vinda do painel", () => {
  it("só aceita mensagens do painel oficial", () => {
    expect(origemDoPainelPermitida("https://flydelivery.app")).toBe(true);
    expect(origemDoPainelPermitida("https://flycontrol.conectfly.com.br")).toBe(true);
    expect(origemDoPainelPermitida("https://flydelivery.app.golpe.com")).toBe(false);
    expect(origemDoPainelPermitida("https://golpe.com")).toBe(false);
    expect(origemDoPainelPermitida("")).toBe(false);
  });

  it("lê o rascunho do endereço e ignora lixo", () => {
    const json = JSON.stringify({ colunas_celular: 2 });
    const b64 = btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    expect(layoutDaUrl(`?previa_layout=${b64}`)?.colunas_celular).toBe(2);
    expect(layoutDaUrl("?previa_layout=%%%")).toBeNull();
    expect(layoutDaUrl("")).toBeNull();
  });
});
