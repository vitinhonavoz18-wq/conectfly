/**
 * Lê do banco o cardápio OFICIAL da loja, para o servidor conferir os itens
 * montados por nicho. Servidor apenas (usa a chave de serviço).
 *
 * Mesmas regras do cardápio público (`lib/site/queries.ts`): só o que está
 * ativo, bordas e adicionais reconhecidos pelo nome da categoria e os
 * vínculos de adicional por categoria. Se cada lado lesse de um jeito, o
 * cliente veria um preço e o servidor cobraria outro.
 *
 * ISOLAMENTO ENTRE LOJAS: toda consulta é amarrada ao `restaurantId` do
 * pedido. Produto de outra loja simplesmente não existe aqui.
 */

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { montarVinculos } from "@/lib/site/adicionaisDaCategoria";
import { isAdicionaisCategory, isBordasCategory } from "@/lib/site/categoryKinds";
import { lerFormaDePedido } from "@/lib/site/formaDePedido";
import { catalogoDoSite, fusoDaLoja, type DadosDaLoja } from "./pedidoPorNicho";

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function carregarDadosDaLoja(restaurantId: string): Promise<DadosDaLoja | null> {
  const db = supabaseAdmin as any;
  const [rest, cats, itens, tamanhos, bebidas] = await Promise.all([
    db.from("restaurants").select("id, site_settings").eq("id", restaurantId).maybeSingle(),
    db
      .from("menu_categories")
      .select("id, name, is_pizza, is_active, sort_order")
      .eq("restaurant_id", restaurantId)
      .eq("is_active", true),
    db
      .from("menu_items")
      .select(
        "id, category_id, name, price, is_active, pizza_size_prices_cents, ingredients, max_quantity",
      )
      .eq("restaurant_id", restaurantId)
      .eq("is_active", true),
    db
      .from("pizzeria_pizza_sizes")
      .select("id, name, price, max_flavors, is_active, sort_order")
      .eq("pizzeria_id", restaurantId)
      .eq("is_active", true),
    db
      .from("pizzeria_beverages")
      .select("id, name, price, is_active")
      .eq("pizzeria_id", restaurantId)
      .eq("is_active", true),
  ]);
  if (rest.error || !rest.data || cats.error || itens.error || tamanhos.error) return null;

  const categorias = (cats.data ?? []) as any[];
  // Vínculos SÓ das categorias desta loja. A tabela não tem a loja, e lida
  // inteira traria o caderno de todas as lojas — que o banco corta em mil
  // linhas, perdendo vínculos desta e recusando pedidos certos.
  const idsDasCategorias = categorias.map((c) => c.id).filter(Boolean);
  const vinculos = idsDasCategorias.length
    ? await db
        .from("menu_addon_categories")
        .select("addon_item_id, category_id")
        .in("category_id", idsDasCategorias)
    : { data: [], error: null };
  const bordas = new Set(categorias.filter(isBordasCategory).map((c) => c.id));
  const adicionais = new Set(categorias.filter(isAdicionaisCategory).map((c) => c.id));
  const comuns = categorias.filter((c) => !bordas.has(c.id) && !adicionais.has(c.id));
  const todos = (itens.data ?? []) as any[];

  return {
    forma: lerFormaDePedido(rest.data.site_settings),
    fuso: fusoDaLoja(rest.data.site_settings),
    categorias: comuns.map((c) => ({ id: c.id, is_pizza: c.is_pizza })),
    catalogo: catalogoDoSite({
      categorias: comuns,
      itens: todos.filter((i) => !bordas.has(i.category_id) && !adicionais.has(i.category_id)),
      tamanhos: tamanhos.data ?? [],
      bordas: todos.filter((i) => bordas.has(i.category_id)),
      adicionais: todos.filter((i) => adicionais.has(i.category_id)),
      // Bebida que falhou ao ler só some da etapa "bebida" — não derruba o pedido.
      bebidas: bebidas.error ? [] : (bebidas.data ?? []),
    }),
    // Falha ao ler os vínculos: todo adicional vale em todo produto, igual ao cardápio.
    vinculos: vinculos.error ? undefined : montarVinculos(vinculos.data ?? []),
  };
}
