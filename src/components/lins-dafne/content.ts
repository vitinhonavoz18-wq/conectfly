/**
 * TEXTOS E DADOS DA ÓTICA — Lins & Dáfne Óptica
 *
 * Tudo o que o cliente lê no site mora aqui. Para trocar um texto, um telefone
 * ou o endereço, é só mexer neste arquivo: o restante do site se ajusta.
 *
 * Regra da casa: nada inventado. Horário de funcionamento, formas de
 * pagamento, garantias e certificações NÃO aparecem porque não foram
 * informados. Quando forem, entram aqui.
 */

export const marca = {
  nome: "Lins & Dáfne Óptica",
  nomeCurto: "Lins & Dáfne",
  slogan: "Especialista em Lentes Finas",
  cidade: "Salvador",
  estado: "BA",
};

/** Número comercial no formato internacional, só dígitos (55 + DDD + número). */
export const WHATSAPP_NUMERO = "5571992759055";
export const WHATSAPP_EXIBICAO = "(71) 99275-9055";
export const TELEFONE_INTERNACIONAL = "+55 71 99275-9055";

export const instagram = {
  usuario: "@opticalinsdafne",
  url: "https://www.instagram.com/opticalinsdafne/",
};

export const endereco = {
  rua: "Rua Simone Barradas, 239A",
  bairro: "Jardim Nova Esperança",
  cidade: "Salvador",
  estado: "BA",
  estadoNome: "Bahia",
  cep: "41370-030",
  pais: "BR",
};

export const enderecoCompleto = `${endereco.rua}, ${endereco.bairro}, ${endereco.cidade} - ${endereco.estado}, ${endereco.cep}`;

const enderecoBusca = encodeURIComponent(
  `${endereco.rua}, ${endereco.bairro}, ${endereco.cidade}, ${endereco.estadoNome}, ${endereco.cep}, Brasil`,
);

export const mapa = {
  /** Mapa incorporado (não precisa de chave de API do Google). */
  embed: `https://www.google.com/maps?q=${enderecoBusca}&output=embed&hl=pt-BR&z=17`,
  /** Abre a rota no app de mapas do celular. */
  comoChegar: `https://www.google.com/maps/dir/?api=1&destination=${enderecoBusca}`,
  /** Abre o endereço no Google Maps. */
  abrir: `https://www.google.com/maps/search/?api=1&query=${enderecoBusca}`,
};

/* --------------------------------------------------------------------------
 * WhatsApp
 *
 * `wa.me` é o endereço oficial do WhatsApp para abrir uma conversa já com a
 * mensagem escrita. A mensagem precisa ser "codificada" (acentos, espaços e
 * o "&" do nome viram códigos) — senão o texto chega cortado no "&" e o
 * cliente manda só "Olá! Acessei o site da Lins ".
 * ------------------------------------------------------------------------ */

export function linkWhatsApp(mensagem: string) {
  return `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`;
}

export const mensagens = {
  geral:
    "Olá! Conheci a Lins & Dáfne Óptica pelo site e gostaria de conhecer os modelos disponíveis.",
  especialista:
    "Olá! Acessei o site da Lins & Dáfne Óptica e gostaria de falar com um especialista para escolher meus óculos.",
  receita:
    "Olá! Acessei o site da Lins & Dáfne Óptica. Tenho uma receita e gostaria de orientação sobre lentes finas.",
  visita:
    "Olá! Vi o endereço da Lins & Dáfne Óptica no site e gostaria de fazer uma visita. Podem me ajudar?",
  produto: (nomeDoModelo: string) =>
    `Olá! Acessei o site da Lins & Dáfne Óptica e gostaria de saber mais sobre este modelo de óculos: ${nomeDoModelo}. Poderia me passar mais informações?`,
};

/* --------------------------------------------------------------------------
 * Textos das seções
 * ------------------------------------------------------------------------ */

export const hero = {
  sobretitulo: "Ótica em Salvador · Especialista em lentes finas",
  titulo: ["Seu estilo merece", "uma nova perspectiva."],
  subtitulo:
    "Encontre armações que combinam elegância, personalidade e conforto. Descubra nossa coleção e encontre o modelo ideal para você.",
  botaoPrincipal: "Explorar coleção",
  botaoSecundario: "Fale com um especialista",
};

export const catalogo = {
  sobretitulo: "A coleção",
  titulo: "Modelos que você encontra na nossa loja",
  texto:
    "Óculos de grau e de sol fotografados na nossa vitrine e reproduzidos em 3D para você ver cada detalhe antes de experimentar.",
  aviso:
    "As imagens em 3D são reconstruções feitas a partir das fotos dos modelos da nossa loja; as cores podem variar um pouco conforme a tela. Toque em “Foto real” para ver a peça como ela foi fotografada. Disponibilidade e valores pelo WhatsApp.",
};

export const diferenciais = {
  sobretitulo: "Por que a Lins & Dáfne",
  titulo: "Mais do que enxergar bem. É sobre se sentir bem.",
  itens: [
    {
      icone: "atendimento",
      titulo: "Atendimento especializado",
      texto:
        "Você é atendido por quem entende de óculos e explica cada opção com clareza, do jeito que você precisa.",
    },
    {
      icone: "variedade",
      titulo: "Variedade de armações",
      texto:
        "De grau e de sol, em metal e em acetato, dos clássicos redondos aos geométricos — para estilos e rostos diferentes.",
    },
    {
      icone: "elegancia",
      titulo: "Elegância e personalidade",
      texto:
        "Modelos escolhidos para valorizar o seu rosto e acompanhar a sua rotina, do trabalho ao fim de semana.",
    },
    {
      icone: "orientacao",
      titulo: "Orientação na escolha",
      texto:
        "Ajudamos você a encontrar o formato e a cor que mais combinam com você — com o óculos no rosto, em frente ao espelho.",
    },
    {
      icone: "lentes",
      titulo: "Especialista em lentes finas",
      texto:
        "Está na nossa assinatura: orientação sobre lentes finas para o seu grau, pensando em conforto e estética.",
    },
  ],
} as const;

export const chamadaReceita = {
  titulo: "Tem uma receita em mãos?",
  texto:
    "Envie uma foto da receita pelo WhatsApp e converse com um especialista sobre as lentes ideais para o seu grau.",
  botao: "Enviar minha receita",
};

export const secaoInstagram = {
  sobretitulo: instagram.usuario,
  titulo: "Estilo que merece ser compartilhado.",
  subtitulo: "Acompanhe nossas novidades, conheça novos modelos e descubra tendências.",
  botao: "Seguir no Instagram",
};

export const localizacao = {
  sobretitulo: "Visite a loja",
  titulo: "Venha conhecer nossa ótica.",
  texto:
    "Estamos no Jardim Nova Esperança, em Salvador. Venha experimentar os modelos pessoalmente e receber orientação para escolher seus óculos de grau ou de sol.",
};

export const navegacao = [
  { ancora: "colecao", rotulo: "Coleção" },
  { ancora: "diferenciais", rotulo: "Diferenciais" },
  { ancora: "instagram", rotulo: "Instagram" },
  { ancora: "visite", rotulo: "Visite-nos" },
];

export const seo = {
  titulo: "Lins & Dáfne Óptica | Ótica em Salvador — Óculos de grau, de sol e lentes finas",
  descricao:
    "Ótica em Salvador especialista em lentes finas. Óculos de grau e óculos de sol, armações femininas em metal, acetato e tartaruga. Atendimento especializado no Jardim Nova Esperança. Fale pelo WhatsApp.",
};
