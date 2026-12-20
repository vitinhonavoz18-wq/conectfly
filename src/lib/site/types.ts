import type { VinculosDeAdicional } from "./adicionaisDaCategoria";
import type { MontagemDePizza } from "./pizza/motorDePreco";
import type { ItemDoNicho } from "./nicho/pedidoPorNicho";

export type Size = { label: string; price: number };

 export type PizzaSize = { 
   id?: string;
   label: string; 
   price: number; 
   max_flavors: number;
   slices?: number;
   active?: boolean;
    sort_order?: number;
  };

export interface BeverageCatalogRow {
  id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  active: boolean;
  sort_order: number;
}


export interface MenuItemRow {
  id: string;
  category_id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
   price: number;
   sizes: Size[] | null;
   sort_order: number;
   is_special: boolean;
   special_extra: number;
   image_url?: string | null;
   is_active?: boolean;
   /** Máximo de adicionais que o cliente pode escolher neste item. Vazio/nulo = sem limite. */
   max_extras?: number | null;
   /** Preço do sabor (ou da borda/adicional) por tamanho, em centavos: `{ "grande": 5900 }`. */
   pizza_size_prices_cents?: Record<string, number> | null;
   /** Ingredientes do sabor que o cliente pode pedir para tirar. */
   ingredients?: string[] | null;
   /** Quantas vezes o adicional pode ir na mesma pizza (padrão 1). */
   max_quantity?: number | null;
}

export interface MenuCategoryRow {
  id: string;
  restaurant_id: string;
  name: string;
  description: string | null;
  icon: string | null;
  image_url: string | null;
  sort_order: number;
  is_pizza: boolean;
  type: string;
  pizza_sizes: PizzaSize[] | null;
  is_active: boolean;
  show_on_public_site: boolean;
  show_directly_in_menu: boolean;
  show_as_clickable_category: boolean;
  allow_cart_addition: boolean;
}

export interface ComboRow {
  id: string;
  group_id: string;
  restaurant_id: string;
  name: string;
  items: string[];
   price: number;
   badge: string | null;
   sort_order: number;
   is_active?: boolean;
   is_highlighted?: boolean;
}

export interface ComboGroupRow {
  id: string;
  restaurant_id: string;
  title: string;
  sort_order: number;
}

export type SiteTemplate = "black" | "white" | "pizza_hut_style" | "burger_style" | "bar_prime";

export type BusinessType = 
  | "Pizzaria"
  | "Pastelaria"
  | "Hamburgueria"
  | "Restaurante"
  | "Lanchonete"
  | "Açaíteria"
  | "Farmácia"
  | "Mercado"
  | "Outro";

export interface RestaurantRow {
  id: string;
  slug: string;
  custom_subdomain: string | null;
  name: string;
  tagline: string | null;
  description: string | null;
  whatsapp_number: string;
  whatsapp_display: string | null;
  address: string | null;
  hours: string | null;
  city: string | null;
  logo_url: string | null;
  hero_image_url: string | null;
  hero_media_type: string;
  hero_video_url: string | null;
  primary_color: string;
  secondary_color: string;
  published: boolean;
  /**
   * A loja está aceitando pedidos AGORA (botão "Fechar Loja Agora" do
   * FlyControl).
   *
   * Diferente de `published`: com `published = false` o site inteiro some do
   * ar; com `is_open = false` o cliente continua vendo o cardápio, as fotos e
   * os preços — só não consegue fechar o pedido. É a loja de portas fechadas
   * com o cardápio na vitrine.
   *
   * Loja antiga, ou resposta que veio sem este campo, conta como ABERTA: uma
   * falha de leitura não pode fechar a loja de quem está vendendo.
   */
  is_open?: boolean | null;
  created_at: string;
  updated_at: string;
  flycontrol_enabled?: boolean;
  flycontrol_api_url?: string | null;
  flycontrol_api_key?: string | null;
  flycontrol_base_url?: string | null;
  flycontrol_register_url?: string | null;
  flycontrol_tenant_id?: string | null;
  delivery_enabled?: boolean;
  pickup_enabled?: boolean;
  table_enabled?: boolean;
  whatsapp_enabled?: boolean;
  show_item_images?: boolean;
  selected_template?: SiteTemplate;
  business_type?: BusinessType;
  theme_settings?: any;
  site_settings?: {
    /**
     * A cor de fundo do cardápio, escolhida no FlyControl. Fica aqui, e não
     * numa coluna própria, porque `site_settings` já viaja na sincronização
     * e já é mesclado — assim a cor nova não apaga as outras configurações e
     * não exigiu mexer no banco dos dois sistemas.
     */
    background_color?: string;
    /**
     * Como o cardápio se ORGANIZA — a ordem dos blocos, o tamanho dos cards,
     * se a busca fica em destaque. Vem do FlyControl.
     *
     * É separado de `business_type` de propósito: o tipo diz o que a loja É,
     * este campo diz como ela se MOSTRA. Assim uma pizzaria pode experimentar
     * outro layout sem deixar de ser pizzaria — e um dia poderemos ter
     * "pizza_classic" e "pizza_modern" sem mexer no tipo da empresa.
     *
     * Ausente ou desconhecido: cai no layout recomendado pelo segmento e, na
     * falta dele, no padrão — que é exatamente o cardápio de antes.
     */
    menu_layout?: string;
    /**
     * Layout dos cards de produto (colunas, tamanho, foto, nome...). Ver
     * `lib/site/layoutDoCard.ts`. Ausente = o cardápio de sempre.
     */
    card_layout?: unknown;
    hero_button_text?: string;
    show_hero_button?: boolean;
    entry_mode?: "navigation" | "direct" | "cards";
    combos_visibility?: "auto" | "always" | "hide";
    show_categories_section?: boolean;
    beverages_visibility?: boolean;
    beverages_position?: "after_products" | "after_combos" | "end";
    primaryButtonText?: string;
    show_cart_button?: boolean;
    // Legado - movido para o topo
    external_webhook_url?: string;
    order_flow_mode?: "fiqon" | "direct" | "whatsapp";
    allow_double_send?: boolean;
  };
  // Novos campos para fluxo de pedidos
  order_flow_mode?: "fiqon" | "direct" | "whatsapp";
  fiqon_webhook_url?: string | null;
  continue_opening_whatsapp?: boolean;
  allow_dual_send?: boolean;
  flycontrol_direct_url?: string | null;
  menu_sync_endpoint?: string | null;
  menu_sync_token?: string | null;

  customization?: {
    primaryButtonText?: string;
  };
  hero_settings?: {
    primaryButtonText?: string;
  };
  checkout_settings?: any;
  delivery_settings?: any;
  seo_settings?: any;
}

export interface BeverageRow {
  id: string;
  pizzeria_id: string;
  name: string;
  brand: string | null;
  size: string | null;
  price: number;
  is_active: boolean;
  sort_order: number;
  description: string | null;
  image_url: string | null;
  category: string | null;
  catalog_id?: string | null;
  created_at?: string;

  updated_at?: string;
}

export interface SiteData {
  restaurant: RestaurantRow;
  /** `pausados`: produtos com a chave desligada, só para o selo "Indisponível". Nunca vão ao carrinho. */
  categories: (MenuCategoryRow & { items: MenuItemRow[]; pausados?: MenuItemRow[] })[];
  comboGroups: (ComboGroupRow & { combos: ComboRow[] })[];
  deliveryZones?: DeliveryZoneRow[];
   beverages?: BeverageRow[];
   /** Bebidas pausadas, só para o selo "Indisponível" (ver `pausados`). */
   beveragesPausadas?: BeverageRow[];
   beverageCatalogs?: BeverageCatalogRow[];
   /**
    * Foto do card único "Bebidas" — a da categoria de bebidas do cardápio,
    * que sai da lista quando as bebidas são reunidas (ver publicBeverageMenu).
    * `null`/ausente: o card mostra o 🍺.
    */
   imagemDasBebidas?: string | null;
   pizzaSizes?: PizzaSize[];
   /**
    * Em quais categorias cada adicional aparece: `{ idDoAdicional: [idsDeCategoria] }`.
    * Adicional ausente daqui (ou com lista vazia) vale no cardápio inteiro.
    */
   vinculosDeAdicional?: VinculosDeAdicional;
}


export interface CartLine {
  itemId: string;
  name: string;
  description: string;
  unitPrice: number;
  quantity: number;
  sizeLabel?: string;
  flavors?: string[];
  specialFlavors?: string[];
  extras?: number;
  /**
   * Pizza montada no configurador: a receita (tamanho, sabores, borda…).
   * É com ela que o servidor confere o preço e que o cliente edita a pizza
   * depois de colocada no carrinho.
   */
  montagem?: MontagemDePizza;
  /** Categoria de pizza (o cardápio) de onde a montagem saiu. */
  pizzaCategoryId?: string;
  /**
   * Item montado no passo a passo do nicho (açaí, hambúrguer, marmita...):
   * a receita, para o servidor refazer a conta. Ver `lib/site/nicho/`.
   */
  nicho?: ItemDoNicho;
}

export interface DeliveryZoneRow {
  id: string;
  restaurant_id: string;
  neighborhood: string;
  fee: number;
  sort_order: number;
}

export interface RestaurantTableRow {
  id: string;
  restaurant_id: string;
  table_number: string;
  table_name: string | null;
  public_token: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface TableSessionRow {
  id: string;
  restaurant_id: string;
  table_id: string;
  table_number: string;
  status: 'open' | 'closed';
  total_amount: number;
  opened_at: string;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
  orders?: any[]; // For summary
}