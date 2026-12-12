import { chamadaReceita, diferenciais, linkWhatsApp, mensagens } from "../content";
import { IconeDiferencial, IconeWhatsApp } from "../Icones";

export function Diferenciais() {
  return (
    <section
      id="diferenciais"
      className="ld-section ld-surface-cinza ld-diferenciais"
      aria-labelledby="ld-dif-titulo"
    >
      <div className="ld-container">
        <header className="ld-section-head ld-section-head--center" data-ld-reveal>
          <p className="ld-eyebrow">{diferenciais.sobretitulo}</p>
          <h2 id="ld-dif-titulo" className="ld-h2">
            Mais do que enxergar bem. <em className="ld-gold-text">É sobre se sentir bem.</em>
          </h2>
        </header>

        <ul className="ld-dif-grid">
          {diferenciais.itens.map((item, i) => (
            <li
              key={item.titulo}
              className="ld-dif"
              data-ld-reveal
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="ld-dif__icon">
                <IconeDiferencial nome={item.icone} className="ld-dif__svg" />
              </span>
              <h3 className="ld-dif__title">{item.titulo}</h3>
              <p className="ld-dif__text">{item.texto}</p>
            </li>
          ))}
        </ul>

        <div className="ld-receita" data-ld-reveal>
          <div>
            <h3 className="ld-receita__title">{chamadaReceita.titulo}</h3>
            <p className="ld-receita__text">{chamadaReceita.texto}</p>
          </div>
          <a
            className="ld-btn ld-btn--gold"
            href={linkWhatsApp(mensagens.receita)}
            target="_blank"
            rel="noopener noreferrer"
          >
            <IconeWhatsApp className="ld-icon" />
            {chamadaReceita.botao}
          </a>
        </div>
      </div>
    </section>
  );
}
