import * as THREE from "three";
import { HorizontalBlurShader } from "three/examples/jsm/shaders/HorizontalBlurShader.js";
import { VerticalBlurShader } from "three/examples/jsm/shaders/VerticalBlurShader.js";

/**
 * ESTÚDIO FOTOGRÁFICO VIRTUAL
 *
 * A mesma luz é usada na vitrine giratória da primeira tela e nas fotos do
 * catálogo. É como fotografar todos os produtos no mesmo estúdio, com o mesmo
 * rebatedor: o dourado de um card nunca fica "mais amarelo" que o do outro.
 *
 * O segredo de foto de produto é o REFLEXO, não a luz em si. Metal polido e
 * acetato envernizado só parecem reais quando refletem faixas de luz bem
 * definidas (os "softboxes" do fotógrafo) contra um fundo escuro. Uma sala
 * toda clara deixa tudo com cara de plástico de brinquedo. Por isso o
 * ambiente abaixo é uma sala cinza-escura com quatro painéis de luz:
 *  - um grande no teto (a luz principal, levemente quente — tom champanhe);
 *  - duas faixas verticais nas laterais (desenham o contorno do aro e o
 *    "risco" de brilho nas hastes);
 *  - um rebatedor baixo na frente (ilumina o lado de baixo da armação).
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
  // "Neutral" preserva as cores reais (o dourado não puxa para o laranja).
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.12;
  return renderer;
}

/** A sala de fotografia que se reflete nos óculos. */
function salaDeEstudio() {
  const sala = new THREE.Scene();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const paredes = new THREE.BoxGeometry(14, 9, 14);
  const matParede = new THREE.MeshBasicMaterial({ color: "#434345", side: THREE.BackSide });
  geos.push(paredes);
  mats.push(matParede);
  sala.add(new THREE.Mesh(paredes, matParede));

  // Chão um pouco mais claro: o reflexo de baixo nas lentes fica cinza, como
  // óculos fotografados em cima de uma bancada.
  const chao = new THREE.PlaneGeometry(14, 14);
  const matChao = new THREE.MeshBasicMaterial({ color: "#5a5a5c" });
  geos.push(chao);
  mats.push(matChao);
  const piso = new THREE.Mesh(chao, matChao);
  piso.rotation.x = -Math.PI / 2;
  piso.position.y = -4.4;
  sala.add(piso);

  // Bordas suaves nos painéis: reflexo de softbox de verdade, sem "quadrado
  // recortado" nas lentes.
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d")!;
  const gx = ctx.createLinearGradient(0, 0, 64, 0);
  gx.addColorStop(0, "rgba(255,255,255,0)");
  gx.addColorStop(0.3, "rgba(255,255,255,1)");
  gx.addColorStop(0.7, "rgba(255,255,255,1)");
  gx.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gx;
  ctx.fillRect(0, 0, 64, 64);
  ctx.globalCompositeOperation = "destination-in";
  const gy = ctx.createLinearGradient(0, 0, 0, 64);
  gy.addColorStop(0, "rgba(255,255,255,0)");
  gy.addColorStop(0.3, "rgba(255,255,255,1)");
  gy.addColorStop(0.7, "rgba(255,255,255,1)");
  gy.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gy;
  ctx.fillRect(0, 0, 64, 64);
  const suave = new THREE.CanvasTexture(c);

  const painel = (
    w: number,
    h: number,
    cor: string,
    forca: number,
    pos: [number, number, number],
    olhar: [number, number, number] = [0, 0, 0],
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(cor).multiplyScalar(forca),
      map: suave,
      transparent: true,
      side: THREE.DoubleSide,
    });
    geos.push(geo);
    mats.push(mat);
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.lookAt(...olhar);
    sala.add(m);
  };

  painel(7, 4, "#fff4e4", 7, [0.6, 4.3, 1.2]); // teto, principal
  painel(1.8, 7, "#ffffff", 7, [-6.6, 0.6, 1.5]); // faixa esquerda
  painel(1.4, 7, "#f3f6ff", 5.5, [6.6, 0.8, -0.8]); // faixa direita, mais fria
  painel(6, 1.8, "#ffffff", 2.4, [0, -1.6, 6.6]); // rebatedor baixo, frente
  painel(4, 4, "#ffffff", 1.8, [0, 1.5, -6.8]); // fundo, separa o contorno

  return {
    sala,
    descartar: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      suave.dispose();
    },
  };
}

export function criarEstudio(renderer: THREE.WebGLRenderer) {
  const cena = new THREE.Scene();

  const pmrem = new THREE.PMREMGenerator(renderer);
  const { sala, descartar: descartarSala } = salaDeEstudio();
  const ambiente = pmrem.fromScene(sala, 0.02).texture;
  cena.environment = ambiente;
  descartarSala();
  pmrem.dispose();

  // Luz direta só para dar um pouco de volume às peças foscas; o grosso da
  // "foto" vem dos reflexos do ambiente acima.
  const principal = new THREE.DirectionalLight("#fff0dc", 1.1);
  principal.position.set(2, 4, 3);
  cena.add(principal);

  const contorno = new THREE.DirectionalLight("#e6ecff", 0.9);
  contorno.position.set(-3, 1.5, -3.5);
  cena.add(contorno);

  const descartar = () => {
    ambiente.dispose();
  };

  return { cena, descartar };
}

/** Sombra suave "de mesa" embaixo do óculos flutuando (versão leve, celular). */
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

/**
 * SOMBRA DE VERDADE
 *
 * Em vez de uma mancha redonda, uma câmera escondida embaixo da "mesa" olha
 * para cima, enxerga o desenho do óculos (aro, hastes, ponte) e o transforma
 * numa sombra borrada. Quanto mais perto da mesa, mais escura e nítida — como
 * acontece quando se apoia um óculos de verdade na bancada.
 *
 * `atualizar()` refaz a sombra; na vitrine é chamado a cada quadro, porque o
 * óculos gira.
 */
export function criarSombraReal(
  renderer: THREE.WebGLRenderer,
  cena: THREE.Scene,
  largura: number,
  profundidade: number,
  altura: number,
  opcoes: { escuridao?: number; borrao?: number; opacidade?: number; resolucao?: number } = {},
) {
  const escuridao = opcoes.escuridao ?? 1.6;
  const borrao = opcoes.borrao ?? 2.4;
  const res = opcoes.resolucao ?? 256;

  const grupo = new THREE.Group();
  const alvo = new THREE.WebGLRenderTarget(res, res);
  alvo.texture.generateMipmaps = false;
  const alvoBorrao = new THREE.WebGLRenderTarget(res, res);
  alvoBorrao.texture.generateMipmaps = false;

  const geoPlano = new THREE.PlaneGeometry(largura, profundidade).rotateX(Math.PI / 2);
  const matPlano = new THREE.MeshBasicMaterial({
    map: alvo.texture,
    opacity: opcoes.opacidade ?? 0.85,
    transparent: true,
    depthWrite: false,
  });
  const plano = new THREE.Mesh(geoPlano, matPlano);
  plano.renderOrder = 1;
  plano.scale.y = -1; // a câmera olha de baixo; desvira a imagem
  grupo.add(plano);

  const planoBorrao = new THREE.Mesh(geoPlano);
  planoBorrao.visible = false;
  grupo.add(planoBorrao);

  const camera = new THREE.OrthographicCamera(
    -largura / 2,
    largura / 2,
    profundidade / 2,
    -profundidade / 2,
    0,
    altura,
  );
  camera.rotation.x = Math.PI / 2;
  grupo.add(camera);

  const matProfundidade = new THREE.MeshDepthMaterial();
  matProfundidade.onBeforeCompile = (shader) => {
    shader.uniforms.escuridao = { value: escuridao };
    shader.fragmentShader = `uniform float escuridao;\n${shader.fragmentShader.replace(
      "gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );",
      "gl_FragColor = vec4( vec3( 0.0 ), ( 1.0 - fragCoordZ ) * escuridao );",
    )}`;
  };
  matProfundidade.depthTest = false;
  matProfundidade.depthWrite = false;

  const borraoH = new THREE.ShaderMaterial(HorizontalBlurShader);
  borraoH.depthTest = false;
  const borraoV = new THREE.ShaderMaterial(VerticalBlurShader);
  borraoV.depthTest = false;

  const borrar = (quanto: number) => {
    planoBorrao.visible = true;
    planoBorrao.material = borraoH;
    borraoH.uniforms.tDiffuse.value = alvo.texture;
    borraoH.uniforms.h.value = quanto / 256;
    renderer.setRenderTarget(alvoBorrao);
    renderer.render(planoBorrao, camera);
    planoBorrao.material = borraoV;
    borraoV.uniforms.tDiffuse.value = alvoBorrao.texture;
    borraoV.uniforms.v.value = quanto / 256;
    renderer.setRenderTarget(alvo);
    renderer.render(planoBorrao, camera);
    planoBorrao.visible = false;
  };

  const atualizar = () => {
    const fundoAntes = cena.background;
    const ambienteAntes = cena.environment;
    const corAntes = renderer.getClearColor(new THREE.Color());
    const alfaAntes = renderer.getClearAlpha();
    const destinoAntes = renderer.getRenderTarget();
    plano.visible = false;
    cena.background = null;
    cena.environment = null;
    cena.overrideMaterial = matProfundidade;
    renderer.setClearColor(0x000000, 0);
    renderer.setRenderTarget(alvo);
    renderer.clear();
    renderer.render(cena, camera);
    cena.overrideMaterial = null;
    borrar(borrao);
    borrar(borrao * 0.4); // segunda passada suaviza o "degrau"
    renderer.setRenderTarget(destinoAntes);
    renderer.setClearColor(corAntes, alfaAntes);
    cena.background = fundoAntes;
    cena.environment = ambienteAntes;
    plano.visible = true;
  };

  const descartar = () => {
    alvo.dispose();
    alvoBorrao.dispose();
    geoPlano.dispose();
    matPlano.dispose();
    matProfundidade.dispose();
    borraoH.dispose();
    borraoV.dispose();
  };

  return { grupo, atualizar, descartar };
}
