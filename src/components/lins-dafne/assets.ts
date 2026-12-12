import type { FotoReal } from "./products";
import { chaveRender } from "./products";

import logo640 from "@/assets/lins-dafne/logo-640.webp?url";
import logo1200 from "@/assets/lins-dafne/logo-1200.webp?url";

/**
 * Endereços das imagens do site. O sistema de publicação dá a cada arquivo um
 * nome com "impressão digital" (ex.: logo-640-a1b2c3.webp): quando a imagem
 * muda, o nome muda junto, e nenhum celular fica preso à versão antiga
 * guardada no cache.
 */

export const logo = {
  pequena: logo640,
  grande: logo1200,
  larguraPequena: 640,
  larguraGrande: 1200,
};

/** Fotos geradas no estúdio 3D — uma por cor de cada modelo. */
const renders = import.meta.glob<string>("../../assets/lins-dafne/produtos/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

/** Fotos reais publicadas no Instagram da ótica. */
const fotos = import.meta.glob<string>("../../assets/lins-dafne/ig-*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

function porNome(mapa: Record<string, string>, nome: string) {
  const chave = Object.keys(mapa).find((k) => k.endsWith(`/${nome}.webp`));
  return chave ? mapa[chave] : undefined;
}

export function imagemProduto(produtoId: string, varianteId: string) {
  return porNome(renders, chaveRender(produtoId, varianteId)) ?? "";
}

export function fotoReal(nome: FotoReal) {
  return porNome(fotos, nome) ?? "";
}

/** Imagem de compartilhamento (WhatsApp, Instagram, Facebook): 1200 × 630. */
const compartilhar = import.meta.glob<string>("../../assets/lins-dafne/compartilhar.jpg", {
  eager: true,
  query: "?url",
  import: "default",
});
export const imagemCompartilhamento = Object.values(compartilhar)[0];
