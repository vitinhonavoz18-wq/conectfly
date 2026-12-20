import { createFileRoute } from "@tanstack/react-router";

const ALLOWED_ORIGINS = [
  "https://conectfly.com.br",
  "https://www.conectfly.com.br",
  "https://cardapio.flydelivery.app",
  "https://conectfly.lovable.app",
];

function getCorsHeaders(origin: string | null) {
  let allowOrigin = ALLOWED_ORIGINS[0];
  
  // Permite origens oficiais ou qualquer preview do Lovable para facilitar desenvolvimento
  const isLovablePreview = origin && (
    origin.endsWith(".lovable.app") || 
    origin.includes("lovable.dev") ||
    ALLOWED_ORIGINS.includes(origin)
  );

  if (origin && isLovablePreview) {
    allowOrigin = origin;
  }

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "content-type, x-idempotency-key, authorization, x-api-key",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
  };
}

function joinUrl(base: string, path: string) {
  return base.replace(/\/+$/, "") + "/" + path.replace(/^\/+/, "");
}

function isInvalidUrl(url: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return true;
  }
  // Only HTTPS to public hosts is allowed.
  if (parsed.protocol !== "https:") return true;
  const host = parsed.hostname.toLowerCase();
  if (!host) return true;

  // Block localhost / loopback / internal hostnames
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host === "metadata.google.internal"
  ) return true;

  // Block raw IPv6 literals (covers ::1 and ULA fc00::/7, link-local fe80::/10)
  if (host.startsWith("[")) return true;

  // If hostname is an IPv4 literal, block private / loopback / link-local ranges
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (ipv4) {
    const [a, b] = [parseInt(ipv4[1], 10), parseInt(ipv4[2], 10)];
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      a >= 224 // multicast / reserved
    ) return true;
  }

  return false;
}

function resolveOrdersUrl(restaurant: {
  flycontrol_api_url: string | null;
  flycontrol_base_url: string | null;
}): string {
  let specific = (restaurant.flycontrol_api_url ?? "").trim();
  let base = (restaurant.flycontrol_base_url ?? "").trim();

  // Preferência por domínio direto para evitar problemas de redirecionamento 302
  const normalizeUrl = (url: string) => {
    if (!url) return "";
    let u = url.trim();
    if (!u.startsWith("http")) u = "https://" + u;
    
    // Se for o domínio do lovable, redireciona para o domínio customizado direto
    // Isso evita perda de headers em redirecionamentos 302 do Cloudflare
    if (u.includes("flycontrol-dash.lovable.app")) {
      u = u.replace("flycontrol-dash.lovable.app", "flycontrol.conectfly.com.br");
    }
    
    if (isInvalidUrl(u)) return "";
    return u;
  };

  if (specific) {
    return normalizeUrl(specific);
  }
  
  if (!base) return "";
  let normalizedBase = normalizeUrl(base).replace(/\/+$/, "");
  
  if (normalizedBase.includes(".supabase.co")) {
    return joinUrl(normalizedBase, "functions/v1/create-order");
  }
  
  return joinUrl(normalizedBase, "api/orders");
}

export const Route = createFileRoute("/api/public/submit-order")({
  server: {
    handlers: {
      OPTIONS: async ({ request }) => new Response(null, { headers: getCorsHeaders(request.headers.get("origin")) }),
      POST: async ({ request }) => {
        const origin = request.headers.get("origin");
        const headers = { ...getCorsHeaders(origin), "Content-Type": "application/json" };
        
        try {
          const ip = request.headers.get("x-forwarded-for") || "unknown";
          const body = (await request.json()) as {
            restaurant_id?: string;
            payload?: any;
            test?: boolean;
          };
          
          console.log(`[SUBMIT-ORDER] 🚀 Request Iniciado - IP: ${ip}`, { 
            restaurant_id: body.restaurant_id, 
            is_test: !!body.test 
          });
          
          if (!body?.restaurant_id || (!body?.payload && !body?.test)) {
            return new Response(
              JSON.stringify({ success: false, error: "Dados incompletos" }),
              { status: 400, headers },
            );
          }

          const uuidRe = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (!uuidRe.test(body.restaurant_id)) {
            return new Response(
              JSON.stringify({ success: false, error: "ID de restaurante inválido" }),
              { status: 400, headers },
            );
          }

          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

          const { data: allowed, error: limitErr } = await supabaseAdmin.rpc("check_order_rate_limit", {
            p_restaurant_id: body.restaurant_id,
            p_ip: ip
          });

          if (limitErr || allowed === false) {
            return new Response(
              JSON.stringify({ 
                success: false, 
                error: "Muitas tentativas. Aguarde um pouco." 
              }),
              { status: 429, headers },
            );
          }

          const { data: r, error } = await supabaseAdmin
            .from("restaurants")
            .select("id, name, slug, is_open, flycontrol_enabled, flycontrol_api_url, flycontrol_api_key, flycontrol_base_url")
            .eq("id", body.restaurant_id)
            .maybeSingle();

          if (error || !r) {
            console.error(`[SUBMIT-ORDER] ❌ Restaurante não encontrado: ${body.restaurant_id}`);
            return new Response(
              JSON.stringify({ success: false, error: "Pizzaria não encontrada" }),
              { status: 404, headers },
            );
          }

          // LOJA FECHADA NÃO RECEBE PEDIDO — E QUEM DECIDE ISSO É AQUI.
          //
          // A tela já esconde o botão de finalizar quando a loja está
          // fechada, mas esconder o botão não tranca a porta: basta a página
          // ter ficado aberta desde antes de fechar, ou alguém chamar este
          // endereço direto, para o pedido entrar assim mesmo.
          //
          // É a diferença entre apagar a luz da fachada e trancar a porta. O
          // pedido que passa depois de fechado vira comida que ninguém está
          // na cozinha para fazer, e cliente esperando entrega que não sai.
          //
          // `is_open` só bloqueia quando é explicitamente `false`. Loja antiga
          // (ou leitura que veio sem o campo) conta como aberta: uma falha de
          // leitura nunca pode fechar a loja de quem está vendendo.
          if (r.is_open === false) {
            console.log(`[SUBMIT-ORDER] 🚪 Pedido recusado: ${r.name} está fechada agora.`);
            return new Response(
              JSON.stringify({
                success: false,
                store_closed: true,
                error: "A loja está fechada no momento e não está aceitando pedidos.",
              }),
              { status: 409, headers },
            );
          }

          console.log(`[SUBMIT-ORDER] 🏠 Restaurante encontrado: ${r.name} (${r.slug})`);
          console.log(`[SUBMIT-ORDER] ⚙️ Integração ativa: ${r.flycontrol_enabled}`);

          if (!r.flycontrol_enabled) {
            return new Response(
              JSON.stringify({ 
                success: false, 
                skipped: true, 
                message: "Integração FlyControl desativada para esta pizzaria" 
              }),
              { status: 200, headers },
            );
          }

          const url = resolveOrdersUrl(r);
          const key = (r.flycontrol_api_key ?? "").trim();
          
          console.log(`[SUBMIT-ORDER] 🔗 Endpoint FlyControl: ${url}`);
          console.log(`[SUBMIT-ORDER] 🔑 API Key configurada: ${key ? "Sim (presente)" : "Não (ausente)"}`);

          if (!url || !key) {
            console.error(`[SUBMIT-ORDER] ❌ Configuração incompleta: url=${!!url}, key=${!!key}`);
            return new Response(
              JSON.stringify({ 
                success: false, 
                error: "Configuração incompleta no painel (URL ou API Key ausente)",
                details: { url_configured: !!url, api_key_configured: !!key }
              }),
              { status: 400, headers },
            );
          }

          const isTest = body.test === true;
          
          if (isTest) {
            console.log("[SUBMIT-ORDER] 🧪 Validando autenticação para teste...");
            // Se for teste, exige autenticação de admin para evitar abuso
            const authHeader = request.headers.get("Authorization");
            if (!authHeader) {
              return new Response(JSON.stringify({ success: false, error: "Autenticação necessária para testes" }), { status: 401, headers });
            }
            const token = authHeader.replace("Bearer ", "");
            const { data: { user }, error: authErr } = await supabaseAdmin.auth.getUser(token);
            if (authErr || !user || user.email !== 'vitinhonavoz18@gmail.com') {
              console.error("[SUBMIT-ORDER] ❌ Acesso negado para teste:", authErr?.message || "Usuário não autorizado");
              return new Response(JSON.stringify({ success: false, error: "Acesso negado" }), { status: 403, headers });
            }
            console.log("[SUBMIT-ORDER] ✅ Autenticação validada");
          }

          // Payload de teste específico conforme solicitado pelo usuário
          const payload = body.payload || (isTest ? {
            test: true,
            source: "sitecreatorfly",
            restaurant_slug: r.slug,
            api_key: key,
            customer_name: "TESTE CONNECTFLY",
            items: [
              {
                name: "Pedido Teste"
              }
            ],
            // Compatibilidade com o parser atual do FlyControl
            event: "order.created",
            pizzeria: {
              slug: r.slug,
              name: r.name + " (TESTE)"
            },
            customer: {
              name: "TESTE CONNECTFLY",
              phone: "71999999999",
              address: "Endereço de Teste",
              neighborhood: "Teste",
              reference: "Proxy Fix"
            },
            order: {
              id: "test-" + Date.now(),
              created_at: new Date().toISOString(),
              items: [{ name: "Pedido Teste", quantity: 1, unit_price: 1, total_price: 1 }],
              total: 1,
              subtotal: 1,
              delivery_fee: 0,
              payment_method: "TESTE",
              delivery_type: "retirada",
              notes: "Teste de conexão real."
            }
          } : null);

          if (!payload) {
            return new Response(
              JSON.stringify({ success: false, error: "Payload ausente" }),
              { status: 400, headers },
            );
          }

          const isTableOrder =
            payload.order?.order_type === "table" ||
            payload.order?.service_mode === "mesa" ||
            payload.order?.delivery_type === "mesa";
          if (isTableOrder) {
            // AUTHORITATIVE: dining_session_id + customer_token. Reject any
            // table order that does not present an active dining session.
            const diningId = String(payload.order?.dining_session_id ?? "").trim();
            const custToken = String(payload.order?.customer_token ?? "").trim();
            if (!diningId) {
              return new Response(
                JSON.stringify({ success: false, closed: true, error: "Sessão da mesa não está ativa. Escaneie o QR Code novamente." }),
                { status: 409, headers },
              );
            }
            const dq = supabaseAdmin
              .from("dining_sessions")
              .select("id, status, closed_at, customer_token")
              .eq("id", diningId)
              .eq("restaurant_id", body.restaurant_id);
            const { data: ds, error: dsErr } = await dq.maybeSingle();
            const dsStatus = (ds?.status ?? "").toString();
            const activeDs = ds && !ds.closed_at && dsStatus === "active";
            const tokenOk = !ds?.customer_token || !custToken || ds.customer_token === custToken;
            if (dsErr || !activeDs || !tokenOk) {
              return new Response(
                JSON.stringify({ success: false, closed: true, status: dsStatus || null, error: "Esta mesa foi encerrada. Escaneie novamente o QR Code da mesa." }),
                { status: 409, headers },
              );
            }

            const tableSessionId = String(payload.order?.table_session_id ?? "").trim();
            // Legacy table_sessions check kept as a soft guard when supplied;
            // dining_sessions is authoritative above.
            if (tableSessionId) {
              const { data: session } = await supabaseAdmin
                .from("table_sessions")
                .select("id, status, closed_at")
                .eq("id", tableSessionId)
                .eq("restaurant_id", body.restaurant_id)
                .maybeSingle();
              const status = (session?.status ?? "").toString().toLowerCase();
              if (session && (session.closed_at || (status && status !== "open" && status !== "solicitando fechamento"))) {
                return new Response(
                  JSON.stringify({ success: false, closed: true, status: status || null, error: "Esta mesa foi encerrada. Escaneie novamente o QR Code da mesa." }),
                  { status: 409, headers },
                );
              }
            }
          }

          // PIZZARIA PREMIUM — O PREÇO DA PIZZA É CONFERIDO AQUI, NO SERVIDOR.
          //
          // O navegador calcula o preço para mostrar ao cliente, mas quem
          // decide o que vale é o cardápio do banco. Pizza montada no
          // configurador (item com `montagem`) é refeita do zero; se o preço
          // mudou no meio do caminho, o pedido volta para o cliente confirmar
          // o valor novo em vez de seguir com o valor errado.
          if (!isTest && Array.isArray(payload.order?.items)) {
            const { conferirItensDePizza } = await import("@/lib/site/pizza/conferirPedido");
            const { carregarCatalogoDaCategoria } = await import(
              "@/lib/site/pizza/carregarCatalogo.server"
            );
            const conferencia = await conferirItensDePizza({
              itens: payload.order.items,
              subtotalEnviado: Number(payload.order.subtotal) || 0,
              carregarCatalogo: (categoriaId) => carregarCatalogoDaCategoria(r.id, categoriaId),
            });
            if (!conferencia.ok) {
              console.warn(`[SUBMIT-ORDER] 🍕 Pizza recusada na conferência: ${conferencia.motivo}`);
              const mensagens: Record<string, string> = {
                preco_mudou:
                  "O preço de uma ou mais pizzas mudou enquanto você montava. Confira o valor atualizado no carrinho e envie de novo.",
                montagem_invalida:
                  "Uma das pizzas tem uma escolha que não está mais disponível. Monte de novo, por favor.",
                subtotal_inconsistente: "O valor do pedido não confere com os itens. Atualize a página e tente de novo.",
                cardapio_indisponivel: "Não foi possível conferir o cardápio agora. Tente de novo em instantes.",
              };
              return new Response(
                JSON.stringify({
                  success: false,
                  error: mensagens[conferencia.motivo],
                  pizza_conferencia: conferencia,
                }),
                // 422, e não 409: o checkout lê 409 como "mesa encerrada" e
                // derrubaria a sessão da mesa por causa de um preço.
                { status: conferencia.motivo === "cardapio_indisponivel" ? 503 : 422, headers },
              );
            }
            payload.order.items = conferencia.itens;

            // FORMA DE PEDIDO POR NICHO — mesma regra para o açaí, o
            // hambúrguer, a marmita...: o item montado no passo a passo é
            // refeito com o cardápio oficial antes de seguir para o painel.
            const { conferirItensDoNicho } = await import("@/lib/site/nicho/pedidoPorNicho");
            const { carregarDadosDaLoja } = await import(
              "@/lib/site/nicho/carregarDadosDaLoja.server"
            );
            const doNicho = await conferirItensDoNicho({
              itens: payload.order.items,
              subtotalEnviado: Number(payload.order.subtotal) || 0,
              carregar: () => carregarDadosDaLoja(r.id),
            });
            if (!doNicho.ok) {
              console.warn(`[SUBMIT-ORDER] Item montado recusado na conferência: ${doNicho.motivo}`);
              const mensagens: Record<string, string> = {
                preco_mudou:
                  "O preço de um ou mais itens mudou enquanto você montava. Confira o valor atualizado no carrinho e envie de novo.",
                montagem_invalida:
                  doNicho.motivo === "montagem_invalida" && doNicho.erros[0]
                    ? `Um dos itens precisa de ajuste: ${doNicho.erros[0].mensagem}`
                    : "Um dos itens tem uma escolha que não está mais disponível. Monte de novo, por favor.",
                subtotal_inconsistente: "O valor do pedido não confere com os itens. Atualize a página e tente de novo.",
                cardapio_indisponivel: "Não foi possível conferir o cardápio agora. Tente de novo em instantes.",
              };
              return new Response(
                JSON.stringify({
                  success: false,
                  error: mensagens[doNicho.motivo],
                  // Mesmo campo da pizza: o carrinho já sabe ler os preços novos dele.
                  pizza_conferencia: doNicho,
                }),
                { status: doNicho.motivo === "cardapio_indisponivel" ? 503 : 422, headers },
              );
            }
            payload.order.items = doNicho.itens;
          }

          payload.api_key = key;

          const idempotencyKey = request.headers.get("x-idempotency-key") || payload.order?.id || "";
          const maxRetries = isTest ? 0 : 3;
          let lastErr = "";
          let lastStatus = 0;
          let finalData: any = null;
          let isSuccess = false;

          for (let attempt = 0; attempt <= maxRetries; attempt++) {
            try {
              console.log(`[SUBMIT-ORDER] 📡 Tentativa ${attempt + 1} para: ${url}`);
              console.log(`[SUBMIT-ORDER] 📦 Payload:`, JSON.stringify({ ...payload, api_key: "***" }));
              
              const res = await fetch(url, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  "x-api-key": key,
                  "Authorization": `Bearer ${key}`,
                  "x-idempotency-key": idempotencyKey,
                  "User-Agent": "SiteCreatorFly-Proxy/1.0",
                },
                body: JSON.stringify(payload),
              });
              
              const txt = await res.text().catch(() => "");
              lastStatus = res.status;
              
              console.log(`[SUBMIT-ORDER] 📥 Resposta (${lastStatus}) - Body: ${txt.slice(0, 500)}`);

              try { 
                finalData = JSON.parse(txt); 
              } catch { 
                finalData = { text: txt }; 
              }

              const isJson = res.headers.get("content-type")?.includes("application/json");

              if (res.ok && isJson && finalData?.success === true) {
                isSuccess = true;
                break;
              }
              
              if (!isJson && txt.includes("<!DOCTYPE html>")) {
                lastErr = "Erro de Configuração: O endpoint retornou HTML em vez de JSON. Verifique a URL do FlyControl.";
              } else {
                lastErr = !res.ok ? `HTTP ${res.status}: ${txt.slice(0, 100)}` : (finalData?.message || finalData?.error || "Pedido rejeitado");
              }
              console.warn(`[SUBMIT-ORDER] Tentativa ${attempt + 1} falhou: ${lastErr}`);
              
              if (res.status >= 400 && res.status < 500) break;
            } catch (e: any) {
              lastErr = `Erro de conexão: ${e.message}`;
              console.error(`[SUBMIT-ORDER] Erro na tentativa ${attempt + 1}:`, e);
            }
            if (attempt < maxRetries) await new Promise((res_wait) => setTimeout(res_wait, 1000 * Math.pow(2, attempt)));
          }

          await supabaseAdmin.from("flycontrol_order_logs").insert({
            restaurant_id: body.restaurant_id,
            idempotency_key: idempotencyKey,
            payload: payload,
            status_code: lastStatus,
            success: isSuccess,
            error_message: isSuccess ? null : lastErr,
            response_body: finalData ? JSON.stringify(finalData) : null,
          });

          const responseBody = { 
            success: isSuccess, 
            error: isSuccess ? null : `Falha ao conectar com o FlyControl (${lastStatus}). Motivo: ${lastErr || 'Erro desconhecido'}. Tente novamente ou use o WhatsApp.`,
            status: lastStatus,
            response: finalData,
            details: {
              restaurant_id: body.restaurant_id,
              slug: r.slug,
              endpoint_called: url,
              is_test: isTest,
              remote_status: lastStatus,
              remote_error: lastErr
            }
          };

          console.log(`[SUBMIT-ORDER] 🏁 Finalizando Request - Sucesso: ${isSuccess}`, responseBody);

          return new Response(
            JSON.stringify(responseBody), 
            {
              status: isSuccess ? 200 : (lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502),
              headers,
            }
          );
        } catch (e: any) {
          return new Response(
            JSON.stringify({ success: false, error: "Erro interno" }),
            { status: 500, headers },
          );
        }
      },
    },
  },
});