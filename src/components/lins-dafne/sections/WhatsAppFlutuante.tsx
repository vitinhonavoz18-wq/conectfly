import { linkWhatsApp, mensagens } from "../content";
import { IconeWhatsApp } from "../Icones";

/**
 * Botão verde fixo no canto da tela, presente o tempo todo. A onda em volta
 * pulsa de vez em quando — chama atenção sem incomodar (e não pulsa para quem
 * pediu ao celular para reduzir animações).
 */
export function WhatsAppFlutuante() {
  return (
    <a
      className="ld-wa-float"
      href={linkWhatsApp(mensagens.geral)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar com a Lins & Dáfne Óptica no WhatsApp"
    >
      <span className="ld-wa-float__pulse" aria-hidden="true" />
      <IconeWhatsApp className="ld-wa-float__icon" />
      <span className="ld-wa-float__label" aria-hidden="true">
        Fale conosco
      </span>
    </a>
  );
}
