import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { clientSitePath } from "@/lib/site/publicDomain";
import { endereco, instagram, mapa, marca, seo, TELEFONE_INTERNACIONAL } from "./content";

export const CAMINHO = "/lins-dafne";

/** Endereço público da página: no subdomínio próprio é a raiz, senão /lins-dafne. */
export function urlPublica(origem: string): string {
  const host = new URL(origem).hostname;
  return clientSitePath(host) ? `${origem}/` : `${origem}${CAMINHO}`;
}

/**
 * Descobre, no servidor, por qual endereço a pessoa abriu o site.
 *
 * O WhatsApp e o Instagram só mostram a imagem do link compartilhado quando
 * recebem o endereço COMPLETO dela ("https://.../imagem.jpg"). Como o site
 * ainda não tem domínio próprio, em vez de escrever um endereço fixo (que
 * ficaria errado no dia em que o domínio mudar), o servidor olha o endereço
 * pelo qual a página foi pedida e monta tudo a partir dele. Quando o domínio
 * próprio da ótica for apontado para cá, a prévia passa a usá-lo sozinha.
 */
export const obterOrigem = createServerFn({ method: "GET" }).handler(async () => {
  try {
    return new URL(getRequest().url).origin;
  } catch {
    return null;
  }
});

/**
 * Ficha da ótica para o Google ("dados estruturados"). É a mesma informação
 * do site, escrita no formato que o buscador lê para montar o quadro da loja
 * com endereço, telefone e mapa.
 *
 * Só entra o que foi informado. Horário de funcionamento e coordenadas exatas
 * ficam de fora até serem confirmados — dado errado para o Google é pior que
 * dado nenhum.
 */
export function dadosEstruturados(origem: string | null, logo?: string, imagem?: string) {
  const url = origem ? urlPublica(origem) : undefined;
  const ficha: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Optician",
    name: marca.nome,
    alternateName: marca.nomeCurto,
    slogan: marca.slogan,
    description: seo.descricao,
    telephone: TELEFONE_INTERNACIONAL,
    address: {
      "@type": "PostalAddress",
      streetAddress: endereco.rua,
      addressLocality: endereco.cidade,
      addressRegion: endereco.estado,
      postalCode: endereco.cep,
      addressCountry: endereco.pais,
    },
    areaServed: { "@type": "City", name: "Salvador" },
    hasMap: mapa.abrir,
    sameAs: [instagram.url],
    knowsAbout: ["Lentes finas", "Óculos de grau", "Óculos de sol", "Armações femininas"],
  };
  if (url) {
    ficha.url = url;
    ficha["@id"] = `${url}#otica`;
  }
  if (origem && logo) ficha.logo = new URL(logo, origem).href;
  if (origem && imagem) ficha.image = new URL(imagem, origem).href;
  return JSON.stringify(ficha);
}
