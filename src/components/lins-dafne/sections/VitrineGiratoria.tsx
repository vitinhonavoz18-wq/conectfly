import { useCallback, useEffect, useRef, useState } from "react";
import { imagemProduto } from "../assets";
import { linkWhatsApp, mensagens } from "../content";
import { IconeChevron, IconeGiro, IconeWhatsApp } from "../Icones";
import { nomeCompleto, vitrine3D } from "../products";
import type { ControleVitrine } from "../three/vitrine3D";

/**
 * A vitrine giratória da primeira tela.
 *
 * COMO ELA DECIDE O QUE MOSTRAR
 * 1. A página abre na hora com a FOTO do primeiro óculos (a mesma foto do
 *    catálogo). Ninguém espera o 3D para ver produto.
 * 2. Com a página já carregada, o 3D é baixado em segundo plano e, quando fica
 *    pronto, a foto se dissolve e o óculos começa a girar no mesmo lugar.
 * 3. Aparelhos que não aguentam 3D (sem placa de vídeo, modo de economia de
 *    dados, memória baixa) ou pessoas que pediram para reduzir animações
 *    ficam com a versão em fotos — mesma vitrine, mais leve.
 *
 * É como o garçom trazer o couvert enquanto o prato principal termina de
 * sair da cozinha: a mesa nunca fica vazia.
 */

type Modo = "fotos" | "carregando" | "3d";

function podeUsar3D() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory < 2) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

const quandoOcioso = (fn: () => void) => {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
  };
  const iniciar = () =>
    w.requestIdleCallback ? w.requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 400);
  if (document.readyState === "complete") iniciar();
  else window.addEventListener("load", iniciar, { once: true });
};

export function VitrineGiratoria() {
  const total = vitrine3D.length;
  const [indice, setIndice] = useState(0);
  const [modo, setModo] = useState<Modo>("fotos");
  const [pronto3D, setPronto3D] = useState(false);
  const [menosMovimento, setMenosMovimento] = useState(false);
  const palco = useRef<HTMLDivElement>(null);
  const tela = useRef<HTMLCanvasElement>(null);
  const controle = useRef<ControleVitrine | null>(null);

  /* ---------- Liga o 3D, se o aparelho aguentar ---------- */
  useEffect(() => {
    setMenosMovimento(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (!podeUsar3D()) return;
    let cancelado = false;
    setModo("carregando");
    quandoOcioso(async () => {
      try {
        const { montarVitrine } = await import("../three/vitrine3D");
        if (cancelado || !palco.current || !tela.current) return;
        const celular = window.matchMedia("(max-width: 760px)").matches;
        controle.current = montarVitrine(palco.current, tela.current, {
          itens: vitrine3D.map((item) => item.variante.spec),
          qualidade: celular ? "leve" : "alta",
          pixelRatio: Math.min(window.devicePixelRatio || 1, celular ? 1.6 : 2),
          inicial: 0,
          aoMudar: (i) => setIndice(i),
          aoPronto: () => {
            setModo("3d");
            // Um respiro antes de dissolver a foto, para o primeiro quadro
            // já estar na tela quando ela sumir.
            requestAnimationFrame(() => setPronto3D(true));
          },
        });
      } catch {
        if (!cancelado) setModo("fotos");
      }
    });
    return () => {
      cancelado = true;
      controle.current?.descartar();
      controle.current = null;
    };
  }, []);

  /* ---------- Versão em fotos: avança sozinha ---------- */
  useEffect(() => {
    if (modo === "3d" || menosMovimento) return;
    const t = setInterval(() => setIndice((i) => (i + 1) % total), 5200);
    return () => clearInterval(t);
  }, [modo, menosMovimento, total, indice]);

  // Deixa a próxima foto já baixada, para a troca ser instantânea.
  useEffect(() => {
    if (modo === "3d") return;
    const prox = vitrine3D[(indice + 1) % total];
    const img = new Image();
    img.src = imagemProduto(prox.produto.id, prox.variante.id);
  }, [indice, modo, total]);

  const ir = useCallback(
    (destino: number) => {
      const i = ((destino % total) + total) % total;
      if (controle.current) controle.current.irPara(i);
      else setIndice(i);
    },
    [total],
  );
  const proximo = () => (controle.current ? controle.current.proximo() : ir(indice + 1));
  const anterior = () => (controle.current ? controle.current.anterior() : ir(indice - 1));

  /* ---------- Deslizar o dedo na versão em fotos ---------- */
  const toque = useRef<number | null>(null);
  const aoTocar = (e: React.PointerEvent) => {
    if (modo === "3d") return;
    toque.current = e.clientX;
  };
  const aoSoltar = (e: React.PointerEvent) => {
    if (modo === "3d" || toque.current === null) return;
    const dx = e.clientX - toque.current;
    toque.current = null;
    if (Math.abs(dx) > 40) (dx < 0 ? proximo : anterior)();
  };

  const atual = vitrine3D[indice];
  const nome = nomeCompleto(atual.produto, atual.variante);
  const foto = imagemProduto(atual.produto.id, atual.variante.id);

  return (
    <div
      className="ld-vitrine"
      role="region"
      aria-roledescription="carrossel"
      aria-label="Vitrine de óculos em 3D"
    >
      <div
        ref={palco}
        className="ld-vitrine__palco"
        data-modo={modo}
        data-pronto={pronto3D ? "true" : "false"}
        onPointerDown={aoTocar}
        onPointerUp={aoSoltar}
      >
        <span className="ld-vitrine__spot" aria-hidden="true" />
        <span className="ld-vitrine__pedestal" aria-hidden="true" />
        <img
          key={foto}
          className="ld-vitrine__foto"
          src={foto}
          alt={`${nome} — reprodução em 3D`}
          width={900}
          height={600}
          fetchPriority={indice === 0 ? "high" : "auto"}
          decoding="async"
          draggable={false}
        />
        <canvas ref={tela} className="ld-vitrine__canvas" aria-hidden="true" />
        {modo === "3d" && (
          <p className="ld-vitrine__dica" aria-hidden="true">
            <IconeGiro className="ld-icon" />
            Arraste para girar
          </p>
        )}
      </div>

      <div className="ld-vitrine__painel">
        <button
          type="button"
          className="ld-round-btn"
          onClick={anterior}
          aria-label="Modelo anterior"
        >
          <IconeChevron className="ld-icon" direcao="esquerda" />
        </button>

        <div className="ld-vitrine__info" aria-live="polite" aria-atomic="true">
          <span className="ld-vitrine__linha">
            {atual.produto.linha === "sol" ? "Óculos de sol" : "Óculos de grau"}
            <span aria-hidden="true"> · </span>
            {String(indice + 1).padStart(2, "0")}/{String(total).padStart(2, "0")}
          </span>
          <strong className="ld-vitrine__nome">{atual.produto.nome}</strong>
          <span className="ld-vitrine__cor">{atual.variante.cor}</span>
        </div>

        <button
          type="button"
          className="ld-round-btn"
          onClick={proximo}
          aria-label="Próximo modelo"
        >
          <IconeChevron className="ld-icon" />
        </button>
      </div>

      <div className="ld-vitrine__rodape">
        <div className="ld-dots" role="group" aria-label="Escolher modelo">
          {vitrine3D.map((item, i) => (
            <button
              key={`${item.produto.id}-${item.variante.id}`}
              type="button"
              className="ld-dot"
              aria-label={`Ver ${nomeCompleto(item.produto, item.variante)}`}
              aria-current={i === indice ? "true" : undefined}
              onClick={() => ir(i)}
            />
          ))}
        </div>
        <a
          className="ld-link-cta ld-link-cta--wa"
          href={linkWhatsApp(mensagens.produto(nome))}
          target="_blank"
          rel="noopener noreferrer"
        >
          <IconeWhatsApp className="ld-icon" />
          Quero experimentar
        </a>
      </div>
    </div>
  );
}
