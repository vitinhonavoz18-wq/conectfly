import { createFileRoute } from "@tanstack/react-router";
import { LinsDafneSite } from "@/components/lins-dafne/LinsDafneSite";
import { imagemCompartilhamento, imagemProduto, logo } from "@/components/lins-dafne/assets";
import { marca, seo } from "@/components/lins-dafne/content";
import { vitrine3D } from "@/components/lins-dafne/products";
import { dadosEstruturados, urlPublica, obterOrigem } from "@/components/lins-dafne/seo";

// Folha de estilo exclusiva da ótica: só é baixada por quem abre esta página.
import ldCss from "@/components/lins-dafne/theme.css?url";
import favicon from "@/assets/lins-dafne/icone-64.png?url";
import iconeApple from "@/assets/lins-dafne/icone-apple.png?url";

/**
 * Endereço do site: /lins-dafne
 *
 * Rotas com nome fixo têm prioridade sobre a rota curinga `/$slug` dos
 * cardápios, e "lins-dafne" está na lista de nomes reservados — nunca será
 * confundido com uma loja nem redirecionado para o endereço dos cardápios.
 */

const primeiraFoto = imagemProduto(vitrine3D[0].produto.id, vitrine3D[0].variante.id);

export const Route = createFileRoute("/lins-dafne")({
  loader: () => obterOrigem(),
  head: ({ loaderData }) => {
    const origem = loaderData ?? null;
    const url = origem ? urlPublica(origem) : undefined;
    const imagem =
      origem && imagemCompartilhamento ? new URL(imagemCompartilhamento, origem).href : undefined;

    return {
      meta: [
        { title: seo.titulo },
        { name: "description", content: seo.descricao },
        { name: "author", content: marca.nome },
        { name: "robots", content: "index, follow, max-image-preview:large" },
        { name: "theme-color", content: "#ffffff" },
        { name: "geo.region", content: "BR-BA" },
        { name: "geo.placename", content: "Salvador" },
        { name: "format-detection", content: "telephone=no" },

        // Prévia do link no WhatsApp, Instagram e Facebook.
        { property: "og:site_name", content: marca.nome },
        { property: "og:title", content: seo.titulo },
        { property: "og:description", content: seo.descricao },
        { property: "og:type", content: "website" },
        { property: "og:locale", content: "pt_BR" },
        ...(url ? [{ property: "og:url", content: url }] : []),
        { property: "og:image", content: imagem ?? "" },
        ...(imagem
          ? [
              { property: "og:image:width", content: "1200" },
              { property: "og:image:height", content: "630" },
              { property: "og:image:alt", content: `${marca.nome} — ${marca.slogan}` },
            ]
          : []),
        { name: "twitter:card", content: imagem ? "summary_large_image" : "summary" },
        { name: "twitter:title", content: seo.titulo },
        { name: "twitter:description", content: seo.descricao },
        { name: "twitter:image", content: imagem ?? "" },
        // A base do sistema anuncia o perfil de outra empresa; aqui não.
        { name: "twitter:site", content: "" },
      ],
      links: [
        { rel: "stylesheet", href: ldCss },
        { rel: "icon", type: "image/png", href: favicon },
        { rel: "apple-touch-icon", sizes: "180x180", href: iconeApple },
        ...(url ? [{ rel: "canonical", href: url }] : []),
        // Fontes e imagens da primeira tela pedidas com antecedência: o
        // título aparece direto na letra certa e o óculos já vem a caminho.
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: "/fontes/cormorant-garamond-500-latin.woff2",
          crossOrigin: "anonymous",
        },
        {
          rel: "preload",
          as: "font",
          type: "font/woff2",
          href: "/fontes/manrope-400-latin.woff2",
          crossOrigin: "anonymous",
        },
        { rel: "preload", as: "image", href: logo.pequena },
        { rel: "preload", as: "image", href: primeiraFoto, fetchPriority: "high" as const },
      ],
      scripts: [
        {
          type: "application/ld+json",
          children: dadosEstruturados(origem, logo.grande, imagemCompartilhamento),
        },
      ],
    };
  },
  component: PaginaLinsDafne,
});

function PaginaLinsDafne() {
  return <LinsDafneSite />;
}
