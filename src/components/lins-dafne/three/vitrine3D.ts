import * as THREE from "three";
import type { GlassesSpec } from "../products";
import { criarOculos, type ModeloOculos, type Qualidade } from "./glassesModel";
import { criarEstudio, criarRenderizador, criarSombra, criarSombraReal } from "./studio";

/**
 * VITRINE GIRATÓRIA 3D (primeira tela)
 *
 * Imagine uma vitrine redonda de joalheria, girando devagar: os óculos ficam
 * em círculo, o da frente aparece grande e iluminado, e os vizinhos espiam
 * pelas laterais. Cada óculos também gira sobre si mesmo, mostrando a frente,
 * a lateral e as hastes — como o vendedor girando a peça na mão.
 *
 * O cliente pode arrastar (mouse ou dedo) para girar a vitrine. Ao soltar, ela
 * "encaixa" no modelo mais próximo.
 *
 * ECONOMIA DE BATERIA
 *  - Só desenha quando a vitrine está visível na tela e a aba está aberta.
 *  - Só o primeiro óculos é montado antes da primeira imagem; os outros são
 *    montados um por quadro, sem travar a página.
 *  - No celular, a resolução e o número de detalhes são reduzidos.
 */

export type OpcoesVitrine = {
  itens: GlassesSpec[];
  qualidade: Qualidade;
  pixelRatio: number;
  inicial: number;
  aoMudar: (indice: number) => void;
  aoPronto: () => void;
};

export type ControleVitrine = {
  irPara: (indice: number) => void;
  proximo: () => void;
  anterior: () => void;
  descartar: () => void;
};

const RAIO = 3.2;
const INTERVALO_AUTO = 5200;
const PAUSA_APOS_TOQUE = 9000;

export function montarVitrine(
  container: HTMLElement,
  canvas: HTMLCanvasElement,
  op: OpcoesVitrine,
): ControleVitrine {
  const renderer = criarRenderizador(canvas, op.pixelRatio);
  const { cena, descartar: descartarEstudio } = criarEstudio(renderer);
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 40);

  const n = op.itens.length;
  const passo = (Math.PI * 2) / n;
  const anel = new THREE.Group();
  cena.add(anel);

  type Vaga = { pivo: THREE.Group; flutua: THREE.Group; modelo?: ModeloOculos; fase: number };
  const vagas: Vaga[] = op.itens.map((_, i) => {
    const pivo = new THREE.Group();
    const flutua = new THREE.Group();
    pivo.add(flutua);
    anel.add(pivo);
    return { pivo, flutua, fase: i * 1.7 };
  });

  // Sombra-base suave (sempre) + sombra com o desenho do óculos (só no
  // computador: no celular economiza bateria).
  const sombra = criarSombra(2.2, op.qualidade === "alta" ? 0.18 : 0.5);
  sombra.position.set(0, -0.56, RAIO);
  cena.add(sombra);
  const sombraReal =
    op.qualidade === "alta"
      ? criarSombraReal(renderer, cena, 2.6, 2.6, 1.1, {
          escuridao: 2.2,
          borrao: 1.8,
          opacidade: 0.6,
        })
      : null;
  if (sombraReal) {
    sombraReal.grupo.position.set(0, -0.55, RAIO);
    cena.add(sombraReal.grupo);
  }

  const montar = (i: number) => {
    const vaga = vagas[i];
    if (vaga.modelo) return;
    const modelo = criarOculos(op.itens[i], op.qualidade);
    const largura = (modelo.userData.larguraFrente as number) || 1.4;
    modelo.scale.setScalar(1.28 / largura);
    vaga.flutua.add(modelo);
    vaga.modelo = modelo;
  };

  // Ordem de montagem: o da frente primeiro, depois os vizinhos.
  const fila: number[] = [];
  for (let d = 0; d < n; d++) {
    const a = (op.inicial + d) % n;
    const b = (op.inicial - d + n) % n;
    if (!fila.includes(a)) fila.push(a);
    if (!fila.includes(b)) fila.push(b);
  }
  montar(fila.shift()!);

  /* ---------------- Estado ---------------- */
  let angulo = -op.inicial * passo; // giro atual do anel
  let alvo = angulo; // giro para onde ele está indo
  let indiceAtual = op.inicial;
  let arrastando = false;
  let inicioX = 0;
  let anguloInicio = 0;
  let ultimoX = 0;
  let velocidade = 0;
  let ultimoToque = -Infinity;
  let proximoAuto = performance.now() + INTERVALO_AUTO;
  const mouse = new THREE.Vector2();
  const mouseSuave = new THREE.Vector2();
  let visivel = true;
  let abaAberta = !document.hidden;
  let quadro = 0;
  let anterior = performance.now();
  let tempo = 0;
  let prontoAvisado = false;

  const normalizar = (i: number) => ((i % n) + n) % n;

  const irPara = (i: number) => {
    // Vai pelo caminho mais curto (8 → 0 anda uma casa, não oito).
    const atual = Math.round(-alvo / passo);
    let delta = normalizar(i) - normalizar(atual);
    if (delta > n / 2) delta -= n;
    if (delta < -n / 2) delta += n;
    alvo = -(atual + delta) * passo;
    proximoAuto = performance.now() + INTERVALO_AUTO;
  };
  const interagiu = () => {
    ultimoToque = performance.now();
  };

  /* ---------------- Tamanho ---------------- */
  const redimensionar = () => {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Tela estreita (celular em pé): a câmera recua para o óculos caber.
    const recuo =
      camera.aspect < 1 ? 4.7 + (1 - camera.aspect) * 3.5 : camera.aspect < 1.25 ? 4.6 : 4.5;
    camera.position.set(0, 0.42, RAIO + recuo);
    camera.updateProjectionMatrix();
  };
  const observaTamanho = new ResizeObserver(redimensionar);
  observaTamanho.observe(container);
  redimensionar();

  /* ---------------- Arrastar ---------------- */
  const largura = () => container.clientWidth || 1;
  const aoPressionar = (e: PointerEvent) => {
    arrastando = true;
    inicioX = ultimoX = e.clientX;
    anguloInicio = angulo;
    velocidade = 0;
    interagiu();
    canvas.setPointerCapture?.(e.pointerId);
  };
  const aoMover = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    if (!arrastando) return;
    const dx = e.clientX - inicioX;
    velocidade = (e.clientX - ultimoX) / largura();
    ultimoX = e.clientX;
    angulo = anguloInicio + (dx / largura()) * passo * 2.2;
    alvo = angulo;
    interagiu();
  };
  const aoSoltar = (e: PointerEvent) => {
    if (!arrastando) return;
    arrastando = false;
    canvas.releasePointerCapture?.(e.pointerId);
    // Um "peteleco" rápido avança uma casa a mais.
    const impulso = Math.abs(velocidade) > 0.012 ? Math.sign(velocidade) * passo * 0.6 : 0;
    alvo = Math.round((angulo + impulso) / passo) * passo;
    interagiu();
  };
  const aoSair = () => mouse.set(0, 0);
  canvas.addEventListener("pointerdown", aoPressionar);
  window.addEventListener("pointermove", aoMover, { passive: true });
  window.addEventListener("pointerup", aoSoltar);
  window.addEventListener("pointercancel", aoSoltar);
  container.addEventListener("pointerleave", aoSair);

  /* ---------------- Pausa automática ---------------- */
  const observaTela = new IntersectionObserver(
    ([entrada]) => {
      visivel = entrada.isIntersecting;
      if (visivel) agendar();
    },
    { threshold: 0.02 },
  );
  observaTela.observe(container);
  const aoTrocarAba = () => {
    abaAberta = !document.hidden;
    if (abaAberta) agendar();
  };
  document.addEventListener("visibilitychange", aoTrocarAba);

  /* ---------------- Laço de desenho ---------------- */
  const centro = new THREE.Vector3(0, 0.1, RAIO);

  const desenhar = (agora: number) => {
    quadro = 0;
    const dt = Math.min(0.05, (agora - anterior) / 1000);
    anterior = agora;
    tempo += dt;

    // Monta mais um óculos por quadro, até completar a vitrine.
    if (fila.length) montar(fila.shift()!);

    // Avanço automático, parado enquanto a pessoa está mexendo.
    if (!arrastando && agora - ultimoToque > PAUSA_APOS_TOQUE && agora > proximoAuto) {
      alvo -= passo;
      proximoAuto = agora + INTERVALO_AUTO;
    }

    if (!arrastando) angulo += (alvo - angulo) * (1 - Math.exp(-dt * 3.2));

    const indice = normalizar(Math.round(-angulo / passo));
    if (indice !== indiceAtual) {
      indiceAtual = indice;
      op.aoMudar(indice);
    }

    mouseSuave.lerp(mouse, 1 - Math.exp(-dt * 3));
    camera.position.x = mouseSuave.x * 0.28;
    camera.position.y = 0.42 - mouseSuave.y * 0.16;
    camera.lookAt(centro);

    vagas.forEach((vaga, i) => {
      const a = i * passo + angulo;
      vaga.pivo.position.set(Math.sin(a) * RAIO, 0, Math.cos(a) * RAIO);
      const frente = Math.cos(a); // 1 = de frente para a câmera, -1 = atrás
      const escala =
        THREE.MathUtils.smoothstep(frente, -0.2, 1) * 0.5 +
        THREE.MathUtils.smoothstep(frente, 0.86, 1) * 0.5;
      vaga.pivo.scale.setScalar(Math.max(escala, 0.0001));
      vaga.pivo.visible = escala > 0.02;
      vaga.flutua.position.y = Math.sin(tempo * 0.9 + vaga.fase) * 0.04;
      vaga.flutua.rotation.z = Math.sin(tempo * 0.6 + vaga.fase) * 0.025;
      vaga.flutua.rotation.x = 0.1 + Math.sin(tempo * 0.5 + vaga.fase) * 0.03;
      // Giro de 360° contínuo e lento sobre o próprio eixo.
      vaga.flutua.rotation.y = tempo * 0.38 + vaga.fase;
    });
    sombra.scale.setScalar(1 - Math.sin(tempo * 0.9 + vagas[indiceAtual].fase) * 0.06);

    sombraReal?.atualizar();
    renderer.render(cena, camera);

    if (!prontoAvisado) {
      prontoAvisado = true;
      op.aoPronto();
    }
    agendar();
  };

  const agendar = () => {
    if (quadro || !visivel || !abaAberta) return;
    anterior = performance.now();
    quadro = requestAnimationFrame(desenhar);
  };
  agendar();

  return {
    irPara: (i) => {
      interagiu();
      irPara(i);
    },
    proximo: () => {
      interagiu();
      alvo = Math.round(alvo / passo) * passo - passo;
    },
    anterior: () => {
      interagiu();
      alvo = Math.round(alvo / passo) * passo + passo;
    },
    descartar: () => {
      if (quadro) cancelAnimationFrame(quadro);
      quadro = -1;
      visivel = false;
      observaTamanho.disconnect();
      observaTela.disconnect();
      document.removeEventListener("visibilitychange", aoTrocarAba);
      canvas.removeEventListener("pointerdown", aoPressionar);
      window.removeEventListener("pointermove", aoMover);
      window.removeEventListener("pointerup", aoSoltar);
      window.removeEventListener("pointercancel", aoSoltar);
      container.removeEventListener("pointerleave", aoSair);
      vagas.forEach((v) => v.modelo?.userData.descartar());
      (sombra.userData.descartar as () => void)();
      sombraReal?.descartar();
      descartarEstudio();
      renderer.dispose();
    },
  };
}
