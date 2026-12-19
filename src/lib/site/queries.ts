import { supabase } from "@/integrations/supabase/client";
import { safeInvoke } from "./api-utils";
import { montarVinculos } from "./adicionaisDaCategoria";
import { looksLikeStoreAddress } from "./storeAddress";
import { lerLayoutDoCard } from "./layoutDoCard";
import type {
  ComboGroupRow,
  ComboRow,
  DeliveryZoneRow,
  MenuCategoryRow,
  MenuItemRow,
  RestaurantRow,
  SiteData,
  BeverageRow,
  BeverageCatalogRow,
  PizzaSize,

} from "./types";

// Função para gerar logs apenas em desenvolvimento
const debugLog = (...args: any[]) => {
  if (import.meta.env.DEV) {
    console.log("[DEBUG]", ...args);
  }
};

 export async function fetchSiteBySlug(identifier: string): Promise<SiteData | null> {
    // Normalização extra do slug antes da query
    const normalizedIdentifier = identifier.toLowerCase().trim().replace(/^\/+|\/+$/g, '');
    
    console.log("--- PUBLIC PAGE ACCESS ---");
    console.log("SLUG RECEIVED:", identifier);
    console.log("NORMALIZED SLUG:", normalizedIdentifier);

    // Só letras, números e traço chegam ao banco: o filtro abaixo é montado
    // com esse texto, e uma vírgula ou parêntese mudaria o sentido dele.
    if (!looksLikeStoreAddress(normalizedIdentifier)) {
      console.warn(`[fetchSiteBySlug] Identificador com caracteres inválidos: "${normalizedIdentifier}"`);
      return null;
    }

    // Buscamos apenas os dados públicos da view segura.
    // Priorizamos custom_subdomain, depois slug.
    console.log(`[fetchSiteBySlug] Querying pizzerias_public where slug or custom_subdomain = "${normalizedIdentifier}"`);
    
    const { data, error } = await supabase
      .from("pizzerias_public")
      .select("*")
      .or(`custom_subdomain.eq.${normalizedIdentifier},slug.eq.${normalizedIdentifier}`)
      .maybeSingle();
    
    console.log("[fetchSiteBySlug] QUERY RESULT:", data ? "Found" : "Not Found");
    if (data) {
      console.log(`[fetchSiteBySlug] Pizzeria: ${data.name} | ID: ${data.id} | Published: ${data.published} | Slug: ${data.slug}`);
    }

    if (error) {
      console.error(`[fetchSiteBySlug] Erro ao buscar restaurante:`, error);
      throw error;
    }

    if (!data) {
      // Pode ser um endereço que a loja usava antes de trocar de nome. Ele
      // continua dela (caderno store_addresses) e leva ao endereço atual.
      const atual = await resolvePreviousStoreAddress(normalizedIdentifier);
      if (atual && atual !== normalizedIdentifier) {
        const { data: loja, error: erroLoja } = await supabase
          .from("pizzerias_public")
          .select("*")
          .or(`custom_subdomain.eq.${atual},slug.eq.${atual}`)
          .maybeSingle();
        if (erroLoja) throw erroLoja;
        if (loja) return fetchSiteByRestaurant(loja as unknown as RestaurantRow);
      }
      console.warn(`[fetchSiteBySlug] Restaurante não encontrado para o identificador: "${normalizedIdentifier}"`);
      return null;
    }
 
    debugLog(`[fetchSiteBySlug] Sucesso: Restaurante "${data.name}" encontrado.`);
    return fetchSiteByRestaurant(data as unknown as RestaurantRow);
 }

/**
 * Endereço ATUAL da loja que usava `address` antes. Nulo quando ninguém usou,
 * a loja não está publicada, ou o banco ainda não tem o caderno de endereços
 * (aí o site se comporta exatamente como antes).
 */
async function resolvePreviousStoreAddress(address: string): Promise<string | null> {
  try {
    const { data, error } = await (supabase as any).rpc("resolve_store_address", {
      p_address: address,
    });
    if (error) return null;
    const linha = Array.isArray(data) ? data[0] : data;
    const atual = typeof linha === "string" ? linha : linha?.current_address;
    return typeof atual === "string" && atual.trim() ? atual.trim().toLowerCase() : null;
  } catch {
    return null;
  }
}

 export async function fetchSiteByRestaurant(
   restaurant: RestaurantRow,
 ): Promise<SiteData> {
  debugLog(`[fetchSiteByRestaurant] Carregando cardápio para restaurante ID: ${restaurant.id}`);
   
   const [
     catsRes,
     itemsRes,
     groupsRes,
     combosRes,
     zonesRes,
     beveragesRes,
     catalogsRes,
     sizesRes,
     vinculosRes,
   ] = await Promise.all([
     supabase
       .from("menu_categories")
       .select("*")
       .eq("restaurant_id", restaurant.id)
       .eq("is_active", true)
       .order("sort_order"),
     supabase
       .from("menu_items")
       .select("*")
       .eq("restaurant_id", restaurant.id)
       .eq("is_active", true)
       .order("sort_order"),
    supabase
      .from("combo_groups")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("sort_order"),
     supabase
       .from("combos")
       .select("*")
       .eq("restaurant_id", restaurant.id)
       .eq("is_active", true)
       .order("is_highlighted", { ascending: false })
       .order("sort_order"),
    supabase
      .from("delivery_zones")
      .select("*")
      .eq("restaurant_id", restaurant.id)
      .order("sort_order"),
    supabase
      .from("pizzeria_beverages")
      .select("*")
      .eq("pizzeria_id", restaurant.id)
      .eq("is_active", true)
       .order("sort_order"),
     supabase
       .from("beverage_catalogs")
       .select("*")
       .eq("restaurant_id", restaurant.id)
       .eq("active", true)
       .order("sort_order"),
     supabase

       .from("pizzeria_pizza_sizes")
       .select("*")
       .eq("pizzeria_id", restaurant.id)
       .eq("is_active", true)
       .order("sort_order"),
     // Em quais categorias cada adicional aparece. Vem junto das outras
     // buscas, não depois: uma consulta a mais no mesmo lote não atrasa nada,
     // enquanto uma consulta em sequência atrasaria o cardápio inteiro.
     //
     // Adicional que não aparece aqui é adicional SEM vínculo, e continua
     // valendo no cardápio todo (ver `adicionaisDaCategoria`).
     (supabase as any)
       .from("menu_addon_categories")
       .select("addon_item_id, category_id"),
   ]);

   // Produtos pausados (chave desligada no painel). Só são buscados quando o
   // lojista ligou "mostrar selo de indisponível" no editor de layout — senão
   // o cardápio não paga duas consultas a mais por nada. Falha aqui não
   // derruba nada: o cardápio só deixa de mostrar o selo.
   const querPausados = lerLayoutDoCard(restaurant.site_settings?.card_layout)?.mostrar_indisponivel === true;
   const [itensPausadosRes, bebidasPausadasRes] = querPausados
     ? await Promise.all([
         supabase
           .from("menu_items")
           .select("*")
           .eq("restaurant_id", restaurant.id)
           .eq("is_active", false)
           .order("sort_order"),
         supabase
           .from("pizzeria_beverages")
           .select("*")
           .eq("pizzeria_id", restaurant.id)
           .eq("is_active", false)
           .order("sort_order"),
       ])
     : [null, null];
   const itensPausados = (itensPausadosRes?.error ? [] : (itensPausadosRes?.data ?? [])) as unknown as MenuItemRow[];
   const bebidasPausadas = (bebidasPausadasRes?.error ? [] : (bebidasPausadasRes?.data ?? [])) as unknown as BeverageRow[];
   if (catsRes.error) {
     console.error("[fetchSiteByRestaurant] Erro ao carregar categorias:", catsRes.error);
     throw catsRes.error;
   }
   if (itemsRes.error) {
     console.error("[fetchSiteByRestaurant] Erro ao carregar itens:", itemsRes.error);
     throw itemsRes.error;
   }
   if (groupsRes.error) {
     console.error("[fetchSiteByRestaurant] Erro ao carregar grupos de combo:", groupsRes.error);
     throw groupsRes.error;
   }
   if (combosRes.error) {
     console.error("[fetchSiteByRestaurant] Erro ao carregar combos:", combosRes.error);
     throw combosRes.error;
   }
 
  const catsData = catsRes.data ?? [];
  const itemsData = itemsRes.data ?? [];
  const beveragesData = beveragesRes.data ?? [];
  const catalogsData = catalogsRes.data ?? [];

  debugLog(`[fetchSiteByRestaurant] 📊 RESUMO PARA "${restaurant.slug}":`, {
    restaurant_id: restaurant.id,
    categorias: (catsRes.data ?? []).length,
    itens_sabores: (itemsRes.data ?? []).length,
    bebidas: (beveragesRes.data ?? []).length,
    catalogos_bebidas: catalogsData.length,
    tamanhos_pizza: sizesRes.data?.length || 0,
  });


  const cats = catsData as unknown as MenuCategoryRow[];
  const items = itemsData as unknown as MenuItemRow[];
  const groups = (groupsRes.data ?? []) as unknown as ComboGroupRow[];
  const combos = (combosRes.data ?? []) as unknown as ComboRow[];
  const zones = (zonesRes.data ?? []) as unknown as DeliveryZoneRow[];
  const beverages = beveragesData as unknown as BeverageRow[];
  const beverageCatalogs = catalogsData as unknown as BeverageCatalogRow[];

  
  const pizzaSizesFromTable = (sizesRes?.data ?? []).map(s => ({
    id: s.id,
    label: s.name,
    price: Number(s.price),
    max_flavors: s.max_flavors,
    slices: s.slices,
    active: s.is_active,
    sort_order: s.sort_order
  })) as PizzaSize[];

  return {
    restaurant,
    categories: cats.map((c) => {
      // Use os tamanhos da tabela se existirem, senão use o JSONB da categoria (fallback para dados legados)
      const sizes = (c.is_pizza && pizzaSizesFromTable.length > 0) 
        ? pizzaSizesFromTable.filter(s => s.active !== false) 
        : (c.pizza_sizes || []);
      
      return {
        ...c,
        items: items.filter((i) => i.category_id === c.id),
        // Pizza fica de fora: sabor pausado não entra no montador de pizza.
        pausados: c.is_pizza ? [] : itensPausados.filter((i) => i.category_id === c.id),
        pizza_sizes: c.is_pizza ? sizes : null
      };
    }),
    comboGroups: groups.map((g) => ({
      ...g,
      combos: combos.filter((cb) => cb.group_id === g.id),
    })),
    deliveryZones: zones,
    beverages,
    beveragesPausadas: bebidasPausadas,
    beverageCatalogs,
    pizzaSizes: pizzaSizesFromTable,
    // Falha ao ler os vínculos não pode derrubar o cardápio. Sem eles, todo
    // adicional volta a aparecer em todo produto — que é o comportamento
    // antigo, chato mas inofensivo. Cardápio fora do ar é que não pode.
    vinculosDeAdicional: montarVinculos(
      (vinculosRes as any)?.error ? [] : ((vinculosRes as any)?.data ?? []),
    ),
  };

}

export async function listRestaurants(): Promise<RestaurantRow[]> {
  console.log("[listRestaurants] Iniciando carregamento de pizzarias...");
  
  // Usamos getUser() para garantir que a sessão é válida antes de tentar chamar o backend
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    console.warn("[listRestaurants] Usuário ausente ou sessão expirada");
    return [];
  }
  
  console.log("[listRestaurants] Chamando backend seguro (admin-list-restaurants)...");
  
  try {
    const { data, error } = await safeInvoke("admin-list-restaurants");
    
    if (error) {
      console.error("[listRestaurants] Erro na chamada da Edge Function:", error);
      throw error;
    }
    
    if (!data?.success) {
      console.error("[listRestaurants] Backend retornou erro:", data?.error);
      throw new Error(data?.error || "Falha ao carregar pizzarias");
    }
    
    console.log(`[listRestaurants] Sucesso: ${data.data?.length || 0} pizzarias retornadas`);
    return (data.data ?? []) as RestaurantRow[];
  } catch (err: any) {
    console.error("[listRestaurants] Erro completo:", err);
    throw err;
  }
}

export async function getRestaurantById(id: string): Promise<RestaurantRow> {
  console.log(`[getRestaurantById] Buscando restaurante: ${id}`);
  
  // Detecta tipo (UUID ou slug) para logs
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  console.log(`[getRestaurantById] Tipo detectado: ${isUuid ? "UUID" : "Slug"}`);

  try {
    const { data, error } = await safeInvoke("admin-get-restaurant", {
      body: { id }
    });
    
    if (error) {
      console.error("[getRestaurantById] Erro na chamada da Edge Function:", error);
      throw error;
    }
    
    if (!data?.success) {
      console.error("[getRestaurantById] Backend retornou erro:", data?.error);
      throw new Error(data?.error || "Restaurante não encontrado");
    }
    
    console.log(`[getRestaurantById] Sucesso: Restaurante "${data.data.name}" encontrado`);
    return data.data as RestaurantRow;
  } catch (err: any) {
    console.error("[getRestaurantById] Erro completo:", err);
    throw err;
  }
}

export async function updateRestaurant(id: string, updates: Partial<RestaurantRow>): Promise<RestaurantRow> {
  console.log(`[updateRestaurant] Atualizando restaurante: ${id}`);
  
  try {
    const { data, error } = await safeInvoke("admin-get-restaurant", {
      body: { id, action: "update", updates }
    });
    
    if (error) {
      console.error("[updateRestaurant] Erro na chamada da Edge Function:", error);
      throw error;
    }
    
    if (!data?.success) {
      console.error("[updateRestaurant] Backend retornou erro:", data?.error);
      throw new Error(data?.error || "Falha ao atualizar restaurante");
    }
    
    console.log(`[updateRestaurant] Sucesso: Restaurante "${data.data.name}" atualizado`);
    return data.data as RestaurantRow;
  } catch (err: any) {
    console.error("[updateRestaurant] Erro completo:", err);
    throw err;
  }
}

export async function adminFetchSiteData(id: string): Promise<SiteData> {
  console.log(`[adminFetchSiteData] Carregando dados completos via backend seguro: ${id}`);
  
  try {
    const { data, error } = await safeInvoke("admin-get-restaurant", {
      body: { id, action: "get", full: true }
    });
    
    if (error) {
      console.error("[adminFetchSiteData] Erro na chamada:", error);
      throw error;
    }
    
    if (!data?.success) {
      console.error("[adminFetchSiteData] Backend retornou erro:", data?.error);
      throw new Error(data?.error || "Falha ao carregar dados do restaurante");
    }

    const { restaurant, categories, items, comboGroups, combos, deliveryZones, beverages, pizzaSizes } = data.data;

    // Normalização local similar ao fetchSiteByRestaurant
    const pizzaSizesFromTable = (pizzaSizes || []).map((s: any) => ({
      id: s.id,
      label: s.name,
      price: Number(s.price),
      max_flavors: s.max_flavors,
      slices: s.slices,
      active: s.is_active,
      sort_order: s.sort_order
    })) as PizzaSize[];

    return {
      restaurant: restaurant as RestaurantRow,
      categories: categories.map((c: any) => {
        const sizes = (c.is_pizza && pizzaSizesFromTable.length > 0) 
          ? pizzaSizesFromTable.filter(s => s.active !== false) 
          : (c.pizza_sizes || []);
        
        return {
          ...c,
          items: items.filter((i: any) => i.category_id === c.id),
          pizza_sizes: c.is_pizza ? sizes : null
        };
      }),
      comboGroups: comboGroups.map((g: any) => ({
        ...g,
        combos: combos.filter((cb: any) => cb.group_id === g.id),
      })),
      deliveryZones: deliveryZones as DeliveryZoneRow[],
      beverages: beverages as BeverageRow[],
      pizzaSizes: pizzaSizesFromTable,
    };
  } catch (err: any) {
    console.error("[adminFetchSiteData] Erro completo:", err);
    throw err;
  }
}