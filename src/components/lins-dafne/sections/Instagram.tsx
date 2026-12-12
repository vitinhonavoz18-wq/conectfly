import { fotoReal, logo } from "../assets";
import { instagram, secaoInstagram } from "../content";
import { IconeInstagram } from "../Icones";
import type { FotoReal } from "../products";

/**
 * Galeria com fotos REAIS das publicações da ótica.
 *
 * Não é um "feed ao vivo": a integração oficial do Instagram exige uma conta
 * profissional conectada a um aplicativo da Meta e um token que vence de
 * tempos em tempos. Em vez de simular publicações, o site mostra fotos que já
 * foram publicadas e leva o cliente direto ao perfil verdadeiro.
 */

const posts: { foto: FotoReal; legenda: string; alt: string }[] = [
  {
    foto: "ig-tartaruga",
    legenda: "Elegância que nunca sai de moda.",
    alt: "Cliente sorrindo usando óculos de grau em acetato tartaruga, dentro da loja",
  },
  {
    foto: "ig-oculos-sol-89",
    legenda: "Estilo e aquele toque especial no seu visual.",
    alt: "Três óculos de sol panto — preto, cristal e mel — sobre mármore claro",
  },
  {
    foto: "ig-metal-moderno",
    legenda: "Óculos de metal para quem ama um visual moderno.",
    alt: "Quatro armações ovais de metal nas cores bronze, grafite, rosé e azul petróleo",
  },
  {
    foto: "ig-geometricos",
    legenda: "Esses merecem um close.",
    alt: "Óculos de sol geométricos sem aro, com lentes âmbar e oliva, e armação redonda preta",
  },
  {
    foto: "ig-bs-83114",
    legenda: "Design sofisticado e acabamento impecável.",
    alt: "Quatro armações de metal BS 83114 em preto, dourado, rosé e marrom",
  },
];

export function Instagram() {
  return (
    <section
      id="instagram"
      className="ld-section ld-surface-branco ld-insta"
      aria-labelledby="ld-insta-titulo"
    >
      <div className="ld-container">
        <header className="ld-section-head ld-section-head--split" data-ld-reveal>
          <div>
            <p className="ld-eyebrow">{secaoInstagram.sobretitulo}</p>
            <h2 id="ld-insta-titulo" className="ld-h2">
              {secaoInstagram.titulo}
            </h2>
            <p className="ld-lead">{secaoInstagram.subtitulo}</p>
          </div>
          <a
            className="ld-btn ld-btn--dark"
            href={instagram.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconeInstagram className="ld-icon" />
            {secaoInstagram.botao}
          </a>
        </header>

        <ul className="ld-insta-grid">
          {posts.map((post, i) => (
            <li key={post.foto} data-ld-reveal style={{ "--i": i % 3 } as React.CSSProperties}>
              <a
                className="ld-insta-item"
                href={instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${post.legenda} — ver no Instagram ${instagram.usuario}`}
              >
                <img
                  src={fotoReal(post.foto)}
                  alt={post.alt}
                  width={520}
                  height={650}
                  loading="lazy"
                  decoding="async"
                />
                <span className="ld-insta-item__over" aria-hidden="true">
                  <IconeInstagram className="ld-icon" />
                  <span>{post.legenda}</span>
                </span>
              </a>
            </li>
          ))}
          <li data-ld-reveal style={{ "--i": 2 } as React.CSSProperties}>
            <a
              className="ld-insta-perfil"
              href={instagram.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              <img
                src={logo.pequena}
                alt=""
                width={640}
                height={312}
                loading="lazy"
                decoding="async"
              />
              <strong>{instagram.usuario}</strong>
              <span>Acompanhe as novidades no nosso perfil</span>
              <span className="ld-insta-perfil__cta">
                <IconeInstagram className="ld-icon" /> Seguir
              </span>
            </a>
          </li>
        </ul>
      </div>
    </section>
  );
}
