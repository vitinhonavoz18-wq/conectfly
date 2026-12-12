import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import type { GlassesSpec, LensShape } from "../products";

/**
 * FÁBRICA DE ÓCULOS 3D
 *
 * Em vez de baixar arquivos 3D pesados (cada um com vários megabytes), cada
 * óculos é "desenhado" na hora a partir da ficha técnica em `products.ts`:
 * formato da lente, cor, tipo de aro, rebites, enfeites. É como ter a receita
 * do bolo em vez de transportar o bolo pronto — a receita cabe num papelzinho.
 *
 * Resultado: os nove modelos da vitrine pesam alguns kilobytes de texto, e o
 * óculos que gira na primeira tela é construído com as mesmas medidas que
 * geraram a foto do catálogo.
 *
 * Unidades: 1 unidade ≈ 10 cm. Uma lente de 0,52 ≈ 52 mm — a mesma medida
 * que vem gravada na haste dos óculos reais (ex.: 55□18-139).
 */

export type Qualidade = "alta" | "leve";

type Kit = {
  geometrias: THREE.BufferGeometry[];
  materiais: THREE.Material[];
  texturas: THREE.Texture[];
};

/* ==========================================================================
 * 1. Contorno da lente
 * ======================================================================== */

/**
 * Pontos do contorno da lente direita (x positivo = lado da orelha), em volta
 * do centro da lente, no sentido anti-horário.
 */
export function contornoLente(s: LensShape, pontos: number): THREE.Vector2[] {
  const a = s.w / 2;
  const b = s.h / 2;
  const nBase = s.superN ?? 2;
  const brutos: THREE.Vector2[] = [];

  for (let i = 0; i < pontos; i++) {
    const t = (i / pontos) * Math.PI * 2;
    const c = Math.cos(t);
    const sn = Math.sin(t);

    // Topo mais reto quando o formato pede (panto, retangular).
    const n = sn > 0 && s.topFlat ? nBase * (1 + s.topFlat * 1.6) : nBase;
    let x = a * Math.sign(c) * Math.pow(Math.abs(c), 2 / n);
    let y = b * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n);

    // Mistura com um polígono (hexágono, octógono) para os formatos geométricos.
    if (s.poly && s.polyMix) {
      const lado = (Math.PI * 2) / s.poly;
      const fase = s.poly === 8 ? lado / 2 : 0;
      const ang = (((t - fase) % lado) + lado) % lado;
      const r = Math.cos(Math.PI / s.poly) / Math.cos(ang - lado / 2);
      const px = a * c * r;
      const py = b * sn * r;
      x = x + (px - x) * s.polyMix;
      y = y + (py - y) * s.polyMix;
    }

    if (s.bottomTaper && y < 0) x *= 1 - s.bottomTaper * (-y / b);
    if (s.outerLift && x > 0) y += s.outerLift * (x / a) * (y > 0 ? 1 : 0.45);

    brutos.push(new THREE.Vector2(x, y));
  }

  // Normaliza para a largura e altura exatas pedidas.
  const caixa = new THREE.Box2().setFromPoints(brutos);
  const centro = caixa.getCenter(new THREE.Vector2());
  const tam = caixa.getSize(new THREE.Vector2());
  return brutos.map(
    (p) => new THREE.Vector2(((p.x - centro.x) / tam.x) * s.w, ((p.y - centro.y) / tam.y) * s.h),
  );
}

/** Desloca um contorno fechado para fora (valor positivo) ou para dentro. */
function deslocar(pts: THREE.Vector2[], dist: (normal: THREE.Vector2) => number) {
  const n = pts.length;
  return pts.map((p, i) => {
    const ant = pts[(i - 1 + n) % n];
    const prox = pts[(i + 1) % n];
    const tangente = new THREE.Vector2().subVectors(prox, ant).normalize();
    // Sentido anti-horário: a normal para fora fica à direita da tangente.
    const normal = new THREE.Vector2(tangente.y, -tangente.x);
    return p.clone().addScaledVector(normal, dist(normal));
  });
}

/* ==========================================================================
 * 2. Peças
 * ======================================================================== */

/** Lente levemente abaulada, como uma lente de verdade (reflexo corre pela curva). */
function geometriaLente(contorno: THREE.Vector2[], s: LensShape, aneis: number, curva: number) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const n = contorno.length;

  pos.push(0, 0, curva);
  uv.push(0.5, 0.5);
  for (let r = 1; r <= aneis; r++) {
    const k = r / aneis;
    for (const p of contorno) {
      pos.push(p.x * k, p.y * k, curva * (1 - k * k));
      uv.push((p.x * k) / s.w + 0.5, (p.y * k) / s.h + 0.5);
    }
  }
  for (let i = 0; i < n; i++) idx.push(0, 1 + i, 1 + ((i + 1) % n));
  for (let r = 1; r < aneis; r++) {
    const a0 = 1 + (r - 1) * n;
    const a1 = 1 + r * n;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      idx.push(a0 + i, a1 + i, a1 + j, a0 + i, a1 + j, a0 + j);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * "Varre" uma seção oval ao longo de um caminho — é assim que nascem as
 * hastes, as ponteiras e os fios de metal. Raios podem variar ao longo do
 * comprimento (a haste afina perto da orelha).
 */
function varrer(
  curva: THREE.Curve<THREE.Vector3>,
  passos: number,
  lados: number,
  raioX: (t: number) => number,
  raioY: (t: number) => number,
  t0 = 0,
  t1 = 1,
) {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const cima = new THREE.Vector3(0, 1, 0);
  const tan = new THREE.Vector3();
  const lado = new THREE.Vector3();
  const vert = new THREE.Vector3();
  const p = new THREE.Vector3();

  for (let i = 0; i <= passos; i++) {
    const t = t0 + (t1 - t0) * (i / passos);
    curva.getPoint(t, p);
    curva.getTangent(t, tan);
    lado.crossVectors(tan, cima);
    if (lado.lengthSq() < 1e-6) lado.set(1, 0, 0);
    lado.normalize();
    vert.crossVectors(lado, tan).normalize();
    const rx = raioX(t);
    const ry = raioY(t);
    for (let j = 0; j <= lados; j++) {
      const a = (j / lados) * Math.PI * 2;
      pos.push(
        p.x + lado.x * Math.cos(a) * rx + vert.x * Math.sin(a) * ry,
        p.y + lado.y * Math.cos(a) * rx + vert.y * Math.sin(a) * ry,
        p.z + lado.z * Math.cos(a) * rx + vert.z * Math.sin(a) * ry,
      );
      uv.push(t * 3, j / lados);
    }
  }
  const linha = lados + 1;
  for (let i = 0; i < passos; i++) {
    for (let j = 0; j < lados; j++) {
      const a = i * linha + j;
      const b = (i + 1) * linha + j;
      idx.push(a, b, b + 1, a, b + 1, a + 1);
    }
  }
  // Tampas nas pontas, para o tubo não parecer oco quando o óculos gira.
  const tampa = (anel: number, inverter: boolean) => {
    const base = pos.length / 3;
    const c = new THREE.Vector3();
    for (let j = 0; j < lados; j++) {
      c.x += pos[(anel * linha + j) * 3];
      c.y += pos[(anel * linha + j) * 3 + 1];
      c.z += pos[(anel * linha + j) * 3 + 2];
    }
    c.divideScalar(lados);
    pos.push(c.x, c.y, c.z);
    uv.push(0, 0);
    for (let j = 0; j < lados; j++) {
      const a = anel * linha + j;
      const b = anel * linha + j + 1;
      if (inverter) idx.push(base, b, a);
      else idx.push(base, a, b);
    }
  };
  tampa(0, true);
  tampa(passos, false);

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ==========================================================================
 * 3. Materiais
 * ======================================================================== */

/** Textura tartaruga gerada por código: manchas escuras sobre âmbar. */
function texturaTartaruga() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const ctx = c.getContext("2d")!;
  // Fundo âmbar translúcido com "nuvens" escuras alongadas no sentido do
  // corte da placa de acetato — é assim que o tartaruga real se forma.
  ctx.fillStyle = "#5a2c0e";
  ctx.fillRect(0, 0, 512, 512);
  // Semente fixa: a estampa é sempre a mesma, no carrossel e no catálogo.
  let semente = 7;
  const aleatorio = () => {
    semente = (semente * 16807) % 2147483647;
    return semente / 2147483647;
  };
  // Três camadas, da maior e mais borrada para a menor e mais nítida — é o
  // que dá a profundidade do acetato tartaruga de verdade.
  const camadas: [number, number, number, number, string[]][] = [
    [18, 70, 40, 80, ["rgba(170,96,34,0.5)", "rgba(22,8,2,0.62)"]],
    [9, 180, 12, 40, ["rgba(196,120,48,0.45)", "rgba(18,6,1,0.7)", "rgba(96,44,14,0.55)"]],
    [4, 320, 3, 12, ["rgba(222,156,74,0.4)", "rgba(14,4,1,0.6)"]],
    [1.5, 260, 1, 4, ["rgba(240,180,100,0.35)", "rgba(10,3,0,0.5)"]],
  ];
  for (const [borrao, qtd, rMin, rVar, cores] of camadas) {
    ctx.filter = `blur(${borrao}px)`;
    for (let i = 0; i < qtd; i++) {
      const x = aleatorio() * 512;
      const y = aleatorio() * 512;
      const r = rMin + aleatorio() * rVar;
      ctx.fillStyle = cores[Math.floor(aleatorio() * cores.length)];
      ctx.beginPath();
      // Manchas esticadas na horizontal, com pouca variação de ângulo.
      ctx.ellipse(
        x,
        y,
        r * 1.6,
        r * (0.3 + aleatorio() * 0.4),
        (aleatorio() - 0.5) * 0.7,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1.6, 1.6);
  return t;
}

/** Degradê da lente: escura no alto, mais clara embaixo. */
function texturaDegrade() {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.5, "#dadada");
  g.addColorStop(1, "#7a7a7a");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 128);
  return new THREE.CanvasTexture(c);
}

function materiais(spec: GlassesSpec, kit: Kit, alta: boolean) {
  const guardar = <T extends THREE.Material>(m: T) => {
    kit.materiais.push(m);
    return m;
  };

  let armacao: THREE.Material;
  let brilhoCristal: THREE.Material | null = null;
  if (spec.finish === "metal") {
    armacao = guardar(metal(spec.frame));
  } else if (spec.finish === "tortoise") {
    const tex = texturaTartaruga();
    kit.texturas.push(tex);
    armacao = guardar(
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        map: tex,
        roughness: 0.18,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        specularIntensity: 0.9,
      }),
    );
  } else if (spec.finish === "crystal") {
    // Acetato cristal (transparente) ou translúcido (mel): a luz atravessa
    // a peça e ganha cor pelo caminho, como num copo de vidro colorido.
    const claro = new THREE.Color(spec.frame).getHSL({ h: 0, s: 0, l: 0 }).l > 0.6;
    // Duas camadas: o "corpo" colorido, quase transparente, e por cima uma
    // película que só carrega os reflexos do estúdio (somados à luz, nunca
    // escurecendo). É isso que faz o acetato cristal parecer vidro — dá para
    // ver o fundo através dele, mas as quinas brilham.
    armacao = guardar(
      new THREE.MeshPhysicalMaterial({
        color: spec.frame,
        roughness: 0.1,
        transparent: true,
        opacity: claro ? 0.2 : 0.8,
        depthWrite: false,
        envMapIntensity: 0.6,
      }),
    );
    brilhoCristal = guardar(
      new THREE.MeshPhysicalMaterial({
        color: claro
          ? "#ffffff"
          : new THREE.Color(spec.frame).lerp(new THREE.Color("#ffffff"), 0.6),
        metalness: 1,
        roughness: 0.06,
        transparent: true,
        opacity: claro ? 0.55 : 0.4,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        envMapIntensity: 1.4,
      }),
    );
  } else {
    armacao = guardar(
      new THREE.MeshPhysicalMaterial({
        color: spec.frame,
        roughness: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0.02,
        specularIntensity: 1,
      }),
    );
  }

  const metalico = guardar(metal(spec.metal ?? spec.frame));
  const haste = spec.temple
    ? guardar(metal(spec.temple))
    : spec.kind === "acetate"
      ? armacao
      : metalico;

  const ponteira = guardar(
    new THREE.MeshPhysicalMaterial({
      color: spec.tip ?? spec.frame,
      roughness: 0.25,
      clearcoat: 0.8,
      transparent: !!spec.tipTranslucent,
      opacity: spec.tipTranslucent ? 0.78 : 1,
    }),
  );

  // Lente incolor (grau) quase some; lente escura (sol) é película colorida.
  const incolor = spec.lensOpacity < 0.3;
  const lente = guardar(
    new THREE.MeshPhysicalMaterial({
      color: spec.lensTint,
      roughness: 0.02,
      metalness: 0,
      clearcoat: incolor ? 1 : 0.5,
      clearcoatRoughness: incolor ? 0.02 : 0.08,
      transparent: true,
      opacity: incolor ? spec.lensOpacity * 0.8 : spec.lensOpacity,
      side: THREE.DoubleSide,
      depthWrite: false,
      envMapIntensity: incolor ? 1.8 : 1.1,
      specularIntensity: 1,
    }),
  ) as THREE.MeshPhysicalMaterial;
  if (spec.lensGradient) {
    const g = texturaDegrade();
    kit.texturas.push(g);
    lente.alphaMap = g;
  }

  // Película de reflexo: a lente transparente quase some quando está clara,
  // então um segundo "vidro" quase invisível, só com brilho, devolve o
  // reflexo de estúdio que uma lente real tem.
  const reflexo = guardar(
    new THREE.MeshPhysicalMaterial({
      color: "#ffffff",
      roughness: 0.12,
      metalness: 1,
      transparent: true,
      opacity: incolor ? 0.14 : 0.08,
      side: THREE.FrontSide,
      depthWrite: false,
      envMapIntensity: 2.2,
      blending: THREE.AdditiveBlending,
    }),
  );

  const borda = guardar(
    new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(spec.lensTint).lerp(new THREE.Color("#ffffff"), 0.35),
      roughness: 0.05,
      transparent: true,
      opacity: 0.5,
      clearcoat: 1,
    }),
  );

  const silicone = guardar(
    new THREE.MeshPhysicalMaterial({
      color: "#f2f2ee",
      roughness: 0.3,
      transparent: true,
      opacity: 0.55,
      clearcoat: 1,
    }),
  );

  return { armacao, brilhoCristal, metalico, haste, ponteira, lente, reflexo, borda, silicone };
}

function metal(cor: string) {
  const c = new THREE.Color(cor);
  const luz = c.getHSL({ h: 0, s: 0, l: 0 }).l;
  // Metal muito escuro (preto, grafite) não pode ser 100% metálico: ficaria
  // um espelho preto sem leitura. Fica com um pouco de "verniz".
  return new THREE.MeshPhysicalMaterial({
    color: c,
    metalness: luz < 0.15 ? 0.5 : 1,
    roughness: luz < 0.15 ? 0.28 : 0.14,
    clearcoat: luz < 0.15 ? 1 : 0.35,
    clearcoatRoughness: 0.04,
    envMapIntensity: luz < 0.15 ? 1.3 : 1.7,
  });
}

/* ==========================================================================
 * 4. Montagem do óculos
 * ======================================================================== */

export type ModeloOculos = THREE.Group & { userData: { descartar: () => void } };

export function criarOculos(spec: GlassesSpec, qualidade: Qualidade = "alta"): ModeloOculos {
  const kit: Kit = { geometrias: [], materiais: [], texturas: [] };
  const g = <T extends THREE.BufferGeometry>(geo: T) => {
    kit.geometrias.push(geo);
    return geo;
  };
  const alta = qualidade === "alta";
  const nPontos = alta ? 128 : 80;
  const mat = materiais(spec, kit, alta);

  const raiz = new THREE.Group() as ModeloOculos;
  const frente = new THREE.Group();
  raiz.add(frente);

  const s = spec.lens;
  const cx = spec.bridge / 2 + s.w / 2;
  const contorno = contornoLente(s, nPontos);
  const acetato = spec.kind === "acetate";
  const semAro = spec.kind === "rimless";
  const rim = spec.rim ?? (acetato ? 0.07 : 0.011);
  const profundidade = acetato ? 0.05 : 0;
  const zLente = acetato ? profundidade * 0.55 : 0;

  // Pontos de referência de cada lado (calculados na lente direita).
  let externo = contorno[0];
  let interno = contorno[0];
  for (const p of contorno) {
    if (p.y > s.h * 0.05 && p.x > externo.x) externo = p;
    if (p.y > s.h * 0.0 && p.y < s.h * 0.3 && p.x < interno.x) interno = p;
  }
  const yDobradica = acetato ? s.h * 0.28 : Math.max(externo.y, s.h * 0.18);
  const xBordaExterna = acetato ? s.w / 2 + rim * 0.85 : externo.x + rim;

  for (const lado of [1, -1] as const) {
    const olho = new THREE.Group();
    olho.position.x = cx * lado;
    // Leve curvatura da frente, como os óculos reais que abraçam o rosto.
    olho.rotation.y = lado * 0.07;
    frente.add(olho);

    const pts = lado === 1 ? contorno : contorno.map((p) => new THREE.Vector2(-p.x, p.y)).reverse();

    // Lente
    const lente = new THREE.Mesh(g(geometriaLente(pts, s, alta ? 6 : 4, 0.025)), mat.lente);
    lente.position.z = zLente;
    lente.renderOrder = 2;
    olho.add(lente);
    const brilho = new THREE.Mesh(lente.geometry, mat.reflexo);
    brilho.position.z = zLente + 0.002;
    brilho.renderOrder = 3;
    olho.add(brilho);

    if (acetato) {
      // Aro de acetato: um anel recortado, mais encorpado no alto.
      const fora = deslocar(pts, (n) => rim * (1 + 0.3 * Math.max(0, n.y)));
      const dentro = deslocar(pts, () => 0.004);
      const forma = new THREE.Shape(fora);
      forma.holes.push(new THREE.Path(dentro));
      const aro = new THREE.Mesh(
        g(
          new THREE.ExtrudeGeometry(forma, {
            depth: profundidade,
            bevelEnabled: true,
            bevelThickness: 0.01,
            bevelSize: 0.0045,
            bevelSegments: alta ? 5 : 2,
            curveSegments: 1,
          }),
        ),
        mat.armacao,
      );
      olho.add(aro);
    } else if (semAro) {
      // Sem aro: só a borda lapidada da lente brilha.
      const bordaCurva = new THREE.CatmullRomCurve3(
        pts.map((p) => new THREE.Vector3(p.x, p.y, zLente)),
        true,
      );
      olho.add(
        new THREE.Mesh(g(new THREE.TubeGeometry(bordaCurva, nPontos, 0.006, 6, true)), mat.borda),
      );
    } else {
      // Aro de metal: um fio fino contornando a lente.
      const fio = deslocar(pts, () => rim * 0.6);
      const curva = new THREE.CatmullRomCurve3(
        fio.map((p) => new THREE.Vector3(p.x, p.y, zLente)),
        true,
      );
      olho.add(
        new THREE.Mesh(
          g(new THREE.TubeGeometry(curva, alta ? 220 : 120, rim, alta ? 10 : 6, true)),
          mat.armacao,
        ),
      );
    }

    // Plaquetas de apoio no nariz.
    if (spec.nosePads) {
      const xi = -lado * (s.w / 2 - 0.04);
      const almofada = new THREE.Mesh(g(new THREE.SphereGeometry(0.03, 12, 10)), mat.silicone);
      almofada.scale.set(0.45, 1, 0.3);
      almofada.position.set(xi * 1 + lado * 0.01, -s.h * 0.12, -0.07);
      almofada.rotation.y = lado * 0.5;
      olho.add(almofada);
      const braco = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-lado * (s.w / 2 + 0.005), s.h * 0.05, zLente - 0.005),
        new THREE.Vector3(-lado * (s.w / 2 - 0.02), -s.h * 0.02, -0.04),
        new THREE.Vector3(almofada.position.x, almofada.position.y + 0.01, -0.065),
      ]);
      olho.add(new THREE.Mesh(g(new THREE.TubeGeometry(braco, 12, 0.004, 5, false)), mat.metalico));
    }

    // Rebites prateados em forma de seta (os do óculos de sol da foto).
    if (spec.rivets) {
      const seta = new THREE.Shape();
      seta.moveTo(-0.032, 0);
      seta.lineTo(0, 0.009);
      seta.lineTo(0.032, 0);
      seta.lineTo(0, -0.009);
      seta.closePath();
      const geo = g(
        new THREE.ExtrudeGeometry(seta, {
          depth: 0.003,
          bevelEnabled: true,
          bevelThickness: 0.002,
          bevelSize: 0.002,
          bevelSegments: 1,
        }),
      );
      const r1 = new THREE.Mesh(geo, mat.metalico);
      // Fica no canto de cima, por dentro da curva do aro (não "flutuando").
      r1.position.set(lado * (s.w / 2 - 0.035), s.h / 2 + rim * 0.45, profundidade + 0.014);
      r1.rotation.z = lado * -0.12;
      olho.add(r1);
    }
  }

  /* ---------------- Ponte ---------------- */
  if (acetato) {
    const xb = spec.bridge / 2 + rim * 0.6;
    const yb = s.h * 0.2;
    const topo: THREE.Vector2[] = [];
    const base: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const x = -xb + (2 * xb * i) / 16;
      const k = 1 - (x / xb) ** 2;
      topo.push(new THREE.Vector2(x, yb + 0.045 + 0.012 * k));
      base.push(new THREE.Vector2(x, yb - 0.04 + 0.055 * k));
    }
    const forma = new THREE.Shape([...topo, ...base.reverse()]);
    const ponte = new THREE.Mesh(
      g(
        new THREE.ExtrudeGeometry(forma, {
          depth: profundidade,
          bevelEnabled: true,
          bevelThickness: 0.012,
          bevelSize: 0.008,
          bevelSegments: alta ? 3 : 2,
        }),
      ),
      mat.armacao,
    );
    frente.add(ponte);
  } else {
    const xi = spec.bridge / 2 + (semAro ? 0.02 : rim * 0.3);
    const yb = semAro ? s.h * 0.22 : interno.y + s.h * 0.04;
    const curva = new THREE.CatmullRomCurve3([
      new THREE.Vector3(xi, yb, zLente),
      new THREE.Vector3(spec.bridge * 0.25, yb + 0.035, zLente + 0.015),
      new THREE.Vector3(-spec.bridge * 0.25, yb + 0.035, zLente + 0.015),
      new THREE.Vector3(-xi, yb, zLente),
    ]);
    frente.add(
      new THREE.Mesh(
        g(
          varrer(
            curva,
            24,
            8,
            () => 0.011,
            () => (semAro ? 0.016 : 0.012),
          ),
        ),
        mat.metalico,
      ),
    );
    if (semAro) {
      // Parafusos de fixação da lente, dos dois lados da ponte.
      for (const lado of [1, -1]) {
        const parafuso = new THREE.Mesh(
          g(new THREE.CylinderGeometry(0.012, 0.012, 0.03, 12)),
          mat.metalico,
        );
        parafuso.rotation.x = Math.PI / 2;
        parafuso.position.set(lado * (xi + 0.025), yb - 0.005, zLente);
        frente.add(parafuso);
      }
    }
  }

  /* ---------------- Dobradiças e hastes ---------------- */
  const comprimento = 1.32;
  for (const lado of [1, -1] as const) {
    const xh = lado * (cx + xBordaExterna) * Math.cos(0.07);
    const zh = acetato ? -0.01 : zLente - 0.01;

    if (acetato) {
      const bloco = new THREE.Mesh(
        g(new RoundedBoxGeometry(0.05, 0.09, 0.11, 2, 0.015)),
        mat.armacao,
      );
      bloco.position.set(xh - lado * 0.012, yDobradica, -0.035);
      frente.add(bloco);
    } else {
      // Ponteira de metal que liga o aro à haste.
      const curva = new THREE.CatmullRomCurve3([
        new THREE.Vector3(lado * (cx + externo.x + rim * 0.5), yDobradica, zLente),
        new THREE.Vector3(xh + lado * 0.02, yDobradica + 0.005, zLente - 0.02),
        new THREE.Vector3(xh + lado * 0.025, yDobradica, zLente - 0.07),
      ]);
      frente.add(
        new THREE.Mesh(
          g(
            varrer(
              curva,
              10,
              8,
              () => 0.012,
              () => 0.016,
            ),
          ),
          mat.metalico,
        ),
      );
      const dobradica = new THREE.Mesh(
        g(new THREE.CylinderGeometry(0.014, 0.014, 0.045, 12)),
        mat.metalico,
      );
      dobradica.position.set(xh + lado * 0.025, yDobradica, zLente - 0.075);
      frente.add(dobradica);
    }

    const x0 = acetato ? xh - lado * 0.012 : xh + lado * 0.025;
    const z0 = acetato ? -0.08 : zh - 0.08;
    const caminho = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x0, yDobradica, z0),
      new THREE.Vector3(x0 + lado * 0.03, yDobradica + 0.004, z0 - comprimento * 0.35),
      new THREE.Vector3(x0 + lado * 0.05, yDobradica - 0.01, z0 - comprimento * 0.72),
      new THREE.Vector3(x0 + lado * 0.05, yDobradica - 0.08, z0 - comprimento * 0.9),
      new THREE.Vector3(x0 + lado * 0.035, yDobradica - 0.19, z0 - comprimento),
    ]);

    if (acetato) {
      raiz.add(
        new THREE.Mesh(
          g(
            varrer(
              caminho,
              alta ? 64 : 36,
              alta ? 12 : 8,
              (t) => 0.017 - 0.006 * t,
              (t) => 0.036 - 0.018 * t,
            ),
          ),
          mat.armacao,
        ),
      );
    } else {
      const corte = 0.62;
      raiz.add(
        new THREE.Mesh(
          g(
            varrer(
              caminho,
              alta ? 48 : 28,
              8,
              // Haste de metal achatada (lâmina), como nas fotos — não um fio.
              () => 0.0055,
              () => (semAro ? 0.016 : 0.015),
              0,
              corte + 0.02,
            ),
          ),
          mat.haste,
        ),
      );
      raiz.add(
        new THREE.Mesh(
          g(
            varrer(
              caminho,
              alta ? 40 : 24,
              alta ? 12 : 8,
              (t) => 0.014 - 0.004 * (t - corte),
              (t) => 0.019 - 0.006 * (t - corte),
              corte,
              1,
            ),
          ),
          mat.ponteira,
        ),
      );
    }

    // Enfeite dourado na lateral (o "C" do modelo geométrico da foto).
    if (spec.ornament) {
      const arco = new THREE.Mesh(
        g(new THREE.TorusGeometry(0.034, 0.008, 8, 28, Math.PI * 1.45)),
        mat.metalico,
      );
      const p = caminho.getPoint(0.1);
      arco.position.set(p.x + lado * 0.006, p.y, p.z);
      arco.rotation.y = Math.PI / 2;
      arco.rotation.x = 0.25 * Math.PI;
      raiz.add(arco);
      const barra = new THREE.Mesh(
        g(new THREE.CylinderGeometry(0.008, 0.008, 0.11, 10)),
        mat.metalico,
      );
      const q = caminho.getPoint(0.05);
      barra.position.set(q.x + lado * 0.012, q.y, q.z);
      barra.rotation.x = Math.PI / 2;
      raiz.add(barra);
    }

    // Rebite também na lateral da haste, como no modelo panto.
    if (spec.rivets) {
      const pino = new THREE.Mesh(
        g(new THREE.CylinderGeometry(0.008, 0.008, 0.01, 10)),
        mat.metalico,
      );
      const p = caminho.getPoint(0.07);
      pino.position.set(p.x + lado * 0.018, p.y, p.z);
      pino.rotation.z = Math.PI / 2;
      raiz.add(pino);
    }
  }

  // Acetato cristal/mel: duplica cada peça de acetato com a película de brilho.
  if (mat.brilhoCristal) {
    const pecas: THREE.Mesh[] = [];
    raiz.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material === mat.armacao) pecas.push(o);
    });
    for (const peca of pecas) {
      const brilho = new THREE.Mesh(peca.geometry, mat.brilhoCristal);
      brilho.renderOrder = 4;
      peca.add(brilho);
    }
  }

  // Centraliza o eixo de giro no meio do óculos (frente + hastes), para o
  // giro de 360° ficar redondo, sem "bambolê".
  const caixa = new THREE.Box3().setFromObject(raiz);
  const centro = caixa.getCenter(new THREE.Vector3());
  for (const filho of raiz.children) filho.position.sub(new THREE.Vector3(0, centro.y, centro.z));
  raiz.userData.larguraFrente = (cx + xBordaExterna) * 2;

  raiz.userData.descartar = () => {
    kit.geometrias.forEach((x) => x.dispose());
    kit.materiais.forEach((x) => x.dispose());
    kit.texturas.forEach((x) => x.dispose());
  };
  return raiz;
}
