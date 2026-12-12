/**
 * Rolagem suave até uma seção, só dentro deste site (o painel do
 * SiteCreatorFly, que divide o mesmo sistema, não é afetado). Quem pediu ao
 * celular para reduzir animações recebe o salto direto.
 */
export function rolarPara(ancora: string) {
  if (typeof document === "undefined") return;
  const alvo = document.getElementById(ancora);
  if (!alvo) return;
  const menosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  alvo.scrollIntoView({ behavior: menosMovimento ? "auto" : "smooth", block: "start" });
  // Leva o foco junto, para quem navega pelo teclado continuar dali.
  alvo.setAttribute("tabindex", "-1");
  alvo.focus({ preventScroll: true });
  history.replaceState(null, "", `#${ancora}`);
}
