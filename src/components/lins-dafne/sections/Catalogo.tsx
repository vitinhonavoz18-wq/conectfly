import { useMemo, useState } from "react";
import { fotoReal, imagemProduto } from "../assets";
import { catalogo, linkWhatsApp, mensagens } from "../content";
import { IconeWhatsApp } from "../Icones";
import {
  categoriasDe,
  categoriasPorLinha,
  nomeCompleto,
  produtos,
  type Linha,
  type Produto,
} from "../products";

/**
 * CATÁLOGO
 *
 * Filtros em dois níveis, como as prateleiras da loja: primeiro "grau" ou
 * "sol", depois o estilo (redondas, douradas, tartaruga...). Quando o filtro
 * é uma cor ("Armações rosé"), o card já abre na cor certa — o cliente não
 * precisa procurar a bolinha.
 *
 * Cada card tem o botão QUERO EXPERIMENTAR, que abre o WhatsApp com o nome do
 * modelo E a cor escolhida já escritos. A ótica recebe a mensagem sabendo
 * exatamente qual peça separar.
 */

const abas: { id: Linha | "todos"; rotulo: string }[] = [
  { id: "todos", rotulo: "Todos" },
  { id: "grau", rotulo: "Óculos de grau" },
  { id: "sol", rotulo: "Óculos de sol" },
];

export function Catalogo() {
  const [linha, setLinha] = useState<Linha | "todos">("todos");
  const [categoria, setCategoria] = useState<string | null>(null);

  const lista = useMemo(
    () =>
      produtos.filter(
        (p) =>
          (linha === "todos" || p.linha === linha) &&
          (!categoria || categoriasDe(p).includes(categoria)),
      ),
    [linha, categoria],
  );

  const trocarLinha = (nova: Linha | "todos") => {
    setLinha(nova);
    setCategoria(null);
  };

  return (
    <section
      id="colecao"
      className="ld-section ld-surface-branco ld-catalogo"
      aria-labelledby="ld-colecao-titulo"
    >
      <div className="ld-container">
        <header className="ld-section-head" data-ld-reveal>
          <p className="ld-eyebrow">{catalogo.sobretitulo}</p>
          <h2 id="ld-colecao-titulo" className="ld-h2">
            {catalogo.titulo}
          </h2>
          <p className="ld-lead">{catalogo.texto}</p>
        </header>

        <div className="ld-filtros" data-ld-reveal>
          <div className="ld-tabs" role="tablist" aria-label="Tipo de óculos">
            {abas.map((aba) => (
              <button
                key={aba.id}
                type="button"
                role="tab"
                aria-selected={linha === aba.id}
                aria-controls="ld-grade-produtos"
                className="ld-tab"
                onClick={() => trocarLinha(aba.id)}
              >
                {aba.rotulo}
              </button>
            ))}
          </div>

          {linha !== "todos" && (
            <div className="ld-chips" role="group" aria-label="Estilos">
              <button
                type="button"
                className="ld-chip"
                aria-pressed={categoria === null}
                onClick={() => setCategoria(null)}
              >
                Todos os estilos
              </button>
              {categoriasPorLinha[linha].map((c) => (
                <button
                  key={c}
                  type="button"
                  className="ld-chip"
                  aria-pressed={categoria === c}
                  onClick={() => setCategoria(categoria === c ? null : c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>

        <p className="ld-sr-only" aria-live="polite">
          {lista.length === 1 ? "1 modelo encontrado" : `${lista.length} modelos encontrados`}
        </p>

        <ul id="ld-grade-produtos" className="ld-grade">
          {lista.map((p, i) => (
            <li
              key={`${p.id}-${categoria ?? "todas"}`}
              data-ld-reveal
              style={{ "--i": i % 3 } as React.CSSProperties}
            >
              <CardProduto produto={p} categoria={categoria} />
            </li>
          ))}
        </ul>

        <p className="ld-catalogo__aviso" data-ld-reveal>
          {catalogo.aviso}
        </p>
      </div>
    </section>
  );
}

function CardProduto({ produto, categoria }: { produto: Produto; categoria: string | null }) {
  // Abre na cor que combina com o filtro escolhido (ex.: "Armações rosé").
  const inicial = Math.max(
    0,
    produto.variantes.findIndex((v) => categoria && v.categorias.includes(categoria)),
  );
  const [ativa, setAtiva] = useState(inicial);
  const [verFoto, setVerFoto] = useState(false);
  const variante = produto.variantes[ativa];
  const nome = nomeCompleto(produto, variante);
  const idNome = `ld-prod-${produto.id}`;

  return (
    <article className="ld-card" aria-labelledby={idNome}>
      <div className="ld-card__media" data-foto={verFoto ? "true" : "false"}>
        <span className="ld-card__badge">
          {produto.linha === "sol" ? "Óculos de sol" : "Óculos de grau"}
        </span>
        <div className="ld-card__toggle" role="group" aria-label="Tipo de imagem">
          <button type="button" aria-pressed={!verFoto} onClick={() => setVerFoto(false)}>
            3D
          </button>
          <button type="button" aria-pressed={verFoto} onClick={() => setVerFoto(true)}>
            Foto real
          </button>
        </div>
        {verFoto ? (
          <img
            className="ld-card__foto-real"
            src={fotoReal(produto.fotoReal)}
            alt={`Foto real de ${produto.nome} publicada no Instagram da ótica`}
            width={520}
            height={650}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <img
            key={variante.id}
            className="ld-card__render"
            src={imagemProduto(produto.id, variante.id)}
            alt={`${nome} — reprodução em 3D`}
            width={900}
            height={600}
            loading="lazy"
            decoding="async"
          />
        )}
      </div>

      <div className="ld-card__body">
        <p className="ld-card__cats">{categoriasDe(produto, variante).slice(0, 2).join(" · ")}</p>
        <h3 id={idNome} className="ld-card__title">
          {produto.nome}
        </h3>
        <p className="ld-card__desc">{produto.descricao}</p>

        <dl className="ld-card__specs">
          <div>
            <dt>Cor</dt>
            <dd>{variante.cor}</dd>
          </div>
          <div>
            <dt>Lente</dt>
            <dd>{variante.lente}</dd>
          </div>
          {produto.gravacao && (
            <div>
              <dt>Gravação</dt>
              <dd>{produto.gravacao}</dd>
            </div>
          )}
        </dl>

        {produto.variantes.length > 1 && (
          <div className="ld-swatches" role="radiogroup" aria-label={`Cores de ${produto.nome}`}>
            {produto.variantes.map((v, i) => (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={i === ativa}
                aria-label={v.cor}
                title={v.cor}
                className="ld-swatch"
                style={
                  {
                    "--c1": v.amostra[0],
                    "--c2": v.amostra[1] ?? v.amostra[0],
                  } as React.CSSProperties
                }
                onClick={() => {
                  setAtiva(i);
                  setVerFoto(false);
                }}
              />
            ))}
          </div>
        )}

        <a
          className="ld-btn ld-btn--dark ld-card__cta"
          href={linkWhatsApp(mensagens.produto(nome))}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Quero experimentar ${nome} — abrir conversa no WhatsApp`}
        >
          <IconeWhatsApp className="ld-icon" />
          Quero experimentar
        </a>
      </div>
    </article>
  );
}
