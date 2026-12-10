import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * ESTÚDIO FOTOGRÁFICO VIRTUAL
 *
 * A mesma luz é usada na vitrine giratória da primeira tela e nas fotos do
 * catálogo. É como fotografar todos os produtos no mesmo estúdio, com o mesmo
 * rebatedor: o dourado de um card nunca fica "mais amarelo" que o do outro.
 *
 * - Ambiente: uma sala branca virtual que se reflete nas lentes e no metal
 *   (os reflexos que dão cara de foto de publicidade).
 * - Luz principal quente, de cima e à direita — tom champanhe da marca.
 * - Luz de contorno fria, por trás — separa a armação do fundo escuro.
 */
export function criarRenderizador(canvas: HTMLCanvasElement, pixelRatio: number) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: false,
  });
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  return renderer;
}

export function criarEstudio(renderer: THREE.WebGLRenderer) {
  const cena = new THREE.Scene();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const sala = new RoomEnvironment();
  const ambiente = pmrem.fromScene(sala, 0.035).texture;
  cena.environment = ambiente;
  sala.dispose?.();
  pmrem.dispose();

  const principal = new THREE.DirectionalLight("#fff0d8", 2.4);
  principal.position.set(2.5, 3.5, 4);
  cena.add(principal);

  const contorno = new THREE.DirectionalLight("#dfe6ff", 1.6);
  contorno.position.set(-3, 1.5, -3.5);
  cena.add(contorno);

  const preenchimento = new THREE.HemisphereLight("#fff6ea", "#2a2520", 0.55);
  cena.add(preenchimento);

  const descartar = () => {
    ambiente.dispose();
  };

  return { cena, descartar };
}

/** Sombra suave "de mesa" embaixo do óculos flutuando. */
export function criarSombra(largura = 1.9, opacidade = 0.38) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(0,0,0,1)");
  g.addColorStop(0.5, "rgba(0,0,0,0.45)");
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: opacidade,
    depthWrite: false,
  });
  const malha = new THREE.Mesh(new THREE.PlaneGeometry(largura, largura * 0.55), mat);
  malha.rotation.x = -Math.PI / 2;
  malha.userData.descartar = () => {
    tex.dispose();
    mat.dispose();
    malha.geometry.dispose();
  };
  return malha;
}
