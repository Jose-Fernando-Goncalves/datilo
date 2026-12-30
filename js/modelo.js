// Dátilo: geometria e materiais do teclado. 1 unidade = 1 tecla (19,05 mm). x direita, y cima, z na direção de quem digita.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const { PI, cos, sin, min, max, abs, tan } = Math;
export const INCL = 6 * PI / 180;
const suave = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

/** contorno arredondado de polígono de cantos retos (sentido anti-horário visto de cima, em x,-z) */
export function contorno(v, ix, iz, r, seg = 5, sub = 6) {
  const n = v.length, out = [], cs = [];
  for (let i = 0; i < n; i++) {
    const a = v[(i + n - 1) % n], b = v[i], c = v[(i + 1) % n];
    const nor = (p, q) => { const dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz); return [-dz / l, dx / l]; };
    const n0 = nor(a, b), n1 = nor(b, c), convexo = n0[0] * n1[1] - n0[1] * n1[0] < 0;
    const p = [b[0] - ix * (n0[0] + n1[0]), b[1] - iz * (n0[1] + n1[1])], k = convexo ? -1 : 1;
    const ce = [p[0] + k * r * (n0[0] + n1[0]), p[1] + k * r * (n0[1] + n1[1])], arc = [];
    for (let j = 0; j <= seg; j++) { const t = j / seg * PI / 2, e = [n0[0] * cos(t) + n1[0] * sin(t), n0[1] * cos(t) + n1[1] * sin(t)]; arc.push([ce[0] - k * r * e[0], ce[1] - k * r * e[1]]); }
    cs.push(arc);
  }
  for (let i = 0; i < n; i++) { const a = cs[i], b = cs[(i + 1) % n][0], e = a[seg]; out.push(...a); for (let j = 1; j < sub; j++) out.push([e[0] + (b[0] - e[0]) * j / sub, e[1] + (b[1] - e[1]) * j / sub]); }
  return out;
}
export const ret = (w, h, cx = 0, cz = 0) => [[cx - w / 2, cz - h / 2], [cx + w / 2, cz - h / 2], [cx + w / 2, cz + h / 2], [cx - w / 2, cz + h / 2]].reverse();

/** liga anéis [[x,y,z]...] com o mesmo número de pontos; os anéis andam de baixo para fora e para cima */
export function casca(aneis, { ao, centro0, centro1 } = {}) {
  const n = aneis[0].length, p = [], idx = [], A = [];
  aneis.forEach((r, i) => r.forEach(q => { p.push(...q); A.push(ao ? ao(q, i) : 1); }));
  for (let i = 0; i < aneis.length - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, b, b + n, a, b + n, a + n); }
  const tampa = (c, base, inv) => { const k = p.length / 3; p.push(...c); A.push(ao ? ao(c, base ? aneis.length : -1) : 1); for (let j = 0; j < n; j++) { const a = base * n + j, b = base * n + (j + 1) % n; inv ? idx.push(b, a, k) : idx.push(a, b, k); } };
  if (centro0) tampa(centro0, 0, true); if (centro1) tampa(centro1, aneis.length - 1, false);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('ao', new T.Float32BufferAttribute(A, 1)); g.setIndex(idx); g.computeVertexNormals(); return uvPlano(g);
}
function uvPlano(g, e = .125) { const p = g.attributes.position, u = []; for (let i = 0; i < p.count; i++) u.push((p.getX(i) + p.getY(i) * .3) * e, (p.getZ(i) + p.getY(i)) * e); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); return g; }
const junta = gs => { const m = mergeGeometries(gs.map(g => { const q = g.index ? g.toNonIndexed() : g; if (!q.attributes.ao) q.setAttribute('ao', new T.Float32BufferAttribute(new Float32Array(q.attributes.position.count).fill(1), 1)); if (!q.attributes.uv) uvPlano(q); for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv', 'ao'].includes(k)) q.deleteAttribute(k); return q; })); return m; };
export function chapa(ext, furos, y0, y1, ch = .02) {
  const s = new T.Shape(ext.map(([x, z]) => new T.Vector2(x, -z))); s.holes = furos.map(h => new T.Path(h.map(([x, z]) => new T.Vector2(x, -z))));
  const g = new T.ExtrudeGeometry(s, { depth: y1 - y0 - 2 * ch, bevelEnabled: ch > 0, bevelThickness: ch, bevelSize: ch, bevelOffset: -ch, bevelSegments: 1, curveSegments: 1 });
  g.rotateX(-PI / 2); g.translate(0, y0 + ch, 0); return uvPlano(g);
}
const bloco = (w, h, d, x, y, z, r = .03) => { const c = (i, yy) => contorno(ret(w, d, x, z), i, i, max(r - i, .004), 3, 1).map(([a, b]) => [a, yy, b]); const f = min(r, h * .3); return casca([c(0, y), c(0, y + h - f), c(f * .3, y + h - f * .3), c(f, y + h)], { centro0: [x, y, z], centro1: [x, y + h, z] }); };

// ---------- teclas ----------
export const PERFIS = {
  cereja: { alt: [.52, .52, .45, .42, .43, .44], inc: [8, 7, 3, -2, -7, -8], ix: .165, iz: .115, des: -.035, f: .045, raio: .085, conc: 'cil', d: .05, bojo: .012 },
  torre: { alt: [.80, .80, .70, .64, .66, .67], inc: [13, 11, 5, 0, -7, -8], ix: .17, iz: .155, des: -.02, f: .06, raio: .11, conc: 'esf', d: .075, bojo: .03 },
  seixo: { alt: [.43, .43, .43, .43, .43, .43], inc: [0, 0, 0, 0, 0, 0], ix: .115, iz: .115, des: 0, f: .075, raio: .17, conc: 'esf', d: .045, bojo: .02 },
};
const cacheT = new Map();
export function geoTecla(perfil, r, w, iso, espaco) {
  const ch = [perfil, PERFIS[perfil].inc[0] ? r : 0, w, iso, espaco].join(); if (cacheT.has(ch)) return cacheT.get(ch);
  const P = PERFIS[perfil], H = P.alt[r], a = tan(P.inc[r] * PI / 180), folga = .026;
  const base = iso ? [[-.625, -1.5], [-.625 - .25, -1.5], [-.625 - .25, -.5], [-.625, -.5], [-.625, .5], [.625, .5], [.625, -1.5]].slice(1) : ret(w, 1);
  const larg = iso ? 1.25 : w, hx = larg / 2 - P.ix, hz = (iso ? 1 : .5) - P.iz, cz = iso ? -.5 : 0;
  const topo = (x, z) => { let y = H - a * (z - P.des) ; const u = x / hx, v = (z - cz) / hz;
    if (espaco) return y + .035 * (1 - v * v); if (P.conc === 'cil') return y - P.d * (1 - min(1, u * u) ** 1) + P.d * .5; const m = min(.5, hx), q = (max(0, abs(x) - (hx - m)) / m) ** 2 + (iso ? min(1, v * v) : v * v); return y - P.d * (1 - min(1, q * .62)) + P.d * .45; };
  const anel = (t, extra, fy) => contorno(base, folga + P.ix * t - P.bojo * sin(PI * t) + extra, folga + P.iz * t - P.bojo * sin(PI * t) + extra, max(.012, .05 + (P.raio - .05) * t), 5, w > 2 ? 14 : 6).map(([x, z]) => { z += P.des * t; return [x, fy(x, z), z]; });
  const an = [anel(0, .05, () => 0), anel(0, .006, () => 0), anel(0, 0, () => .012)];
  for (const t of [.2, .42, .64, .84, .96]) an.push(anel(t, 0, (x, z) => (topo(x, z) - P.f) * t));
  for (let k = 0; k <= 5; k++) { const g = k / 5 * PI / 2; an.push(anel(1, P.f * (1 - cos(g)), (x, z) => topo(x, z) - P.f * (1 - sin(g)))); }
  const ult = an.at(-1), cx = 0, c0 = iso ? -.6 : P.des;
  for (const s of [.93, .8, .62, .42, .2]) an.push(ult.map(([x, , z]) => { x = cx + (x - cx) * s; z = c0 + (z - c0) * s; return [x, topo(x, z), z]; }));
  const g = casca(an, { centro0: [0, .02, c0], centro1: [cx, topo(cx, c0), c0], ao: ([, y], i) => i <= 0 ? .1 : .22 + .78 * suave(-.05, H * .85, y) });
  g.computeBoundingSphere(); cacheT.set(ch, g); return g;
}

// ---------- letras gravadas (um atlas só, em branco) ----------
const CEL = 160, COL = 12;
export function atlasLetras(teclas, fonte) {
  const m = new Map(); teclas.forEach(k => { const c = (k.s || '') + '|' + k.l; if (!m.has(c)) m.set(c, m.size); });
  const lin = 9, cv = document.createElement('canvas'); cv.width = CEL * COL; cv.height = CEL * lin; const c = cv.getContext('2d');
  c.fillStyle = '#000'; c.fillRect(0, 0, cv.width, cv.height); c.fillStyle = c.strokeStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineCap = c.lineJoin = 'round';
  const seta = (x, y, a) => { c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(0, -20); c.lineTo(20, 14); c.lineTo(-20, 14); c.closePath(); c.lineWidth = 8; c.stroke(); c.fill(); c.restore(); };
  const tr = (...p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.lineWidth = 10; c.stroke(); };
  for (const [ch, i] of m) {
    const x = (i % COL + .5) * CEL, y = (Math.floor(i / COL) + .5) * CEL, [s, l] = [ch.slice(0, ch.indexOf('|')), ch.slice(ch.indexOf('|') + 1)];
    if (s) { c.font = `600 62px ${fonte}`; c.fillText(l, x, y + 36); c.fillText(s, x, y - 34); }
    else if ('▲▼◀▶'.includes(l) && l) seta(x, y, { '▲': 0, '▼': PI, '◀': -PI / 2, '▶': PI / 2 }[l]);
    else if (l === '←') { tr([x - 48, y], [x + 48, y]); tr([x - 22, y - 26], [x - 48, y], [x - 22, y + 26]); }
    else if (l === '↵') { tr([x + 42, y - 34], [x + 42, y + 14], [x - 42, y + 14]); tr([x - 18, y - 10], [x - 42, y + 14], [x - 18, y + 38]); }
    else if (l === '⇧') { c.lineWidth = 9; c.beginPath(); c.moveTo(x, y - 42); c.lineTo(x + 44, y + 4); c.lineTo(x + 19, y + 4); c.lineTo(x + 19, y + 38); c.lineTo(x - 19, y + 38); c.lineTo(x - 19, y + 4); c.lineTo(x - 44, y + 4); c.closePath(); c.stroke(); }
    else if (l === '◆') { for (const [a, b] of [[0, -26], [26, 0], [0, 26], [-26, 0]]) { c.beginPath(); c.arc(x + a, y + b, 11, 0, 7); c.fill(); } }
    else { c.font = `600 ${l.length > 1 ? (l.length > 3 ? 42 : 50) : 96}px ${fonte}`; c.fillText(l, x, y + 4); }
  }
  const t = new T.CanvasTexture(cv); t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter;
  return { t, pos: k => { const i = m.get((k.s || '') + '|' + k.l); return [(i % COL) / COL, 1 - (Math.floor(i / COL) + 1) / lin]; }, cel: [1 / COL, 1 / lin] };
}

/** soma ao material: sombra entre as teclas, letra gravada e luz que sobe da placa */
export function matTecla(u) {
  const m = new T.MeshPhysicalMaterial({ roughness: .6, clearcoat: 0, envMapIntensity: 1 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao;attribute vec3 aLet;attribute vec3 aCorL;varying float vAo;varying vec3 vP;varying vec3 vLet;varying vec3 vCorL;varying float vNy;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo=ao;vP=position;vLet=aLet;vCorL=aCorL;vNy=normal.y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAo;varying vec3 vP;varying vec3 vLet;varying vec3 vCorL;varying float vNy;uniform sampler2D uAtlas;uniform vec2 uCel;uniform vec3 uLuz;uniform float uGrao;\nfloat hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}')
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 q=vec2((vP.x-vLet.z)/.66+.5,.5-(vP.z+.03)/.66); float dentro=step(0.,q.x)*step(q.x,1.)*step(0.,q.y)*step(q.y,1.)*smoothstep(.6,.8,vNy);
        float letra=texture2D(uAtlas,vLet.xy+clamp(q,.01,.99)*uCel).r*dentro;
        diffuseColor.rgb*=1.+(hh(floor(vP.xz*110.)+floor(vP.y*110.))-.5)*uGrao; diffuseColor.rgb=mix(diffuseColor.rgb,vCorL,letra); diffuseColor.rgb*=vAo;`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=uLuz*(pow(1.-min(1.,vAo),2.2)*.9+letra*.0);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectSpecular*=vAo*vAo;reflectedLight.directSpecular*=vAo;');
  }; return m;
}

// ---------- switch ----------
export function geoSwitch() {
  const an = (w, d, y, r = .05) => contorno(ret(w, d), 0, 0, r, 2, 1).map(([x, z]) => [x, y, z]);
  const base = junta([casca([an(.66, .66, -.27), an(.72, .72, -.2), an(.72, .72, 0)], { centro0: [0, -.27, 0] }), casca([an(.82, .82, 0, .03), an(.82, .82, .035, .03), an(.8, .8, .045, .03)], { centro0: [0, 0, 0], centro1: [0, .045, 0] }),
    bloco(.035, .16, .05, -.13, -.42, -.2, .008), bloco(.035, .16, .05, .2, -.42, -.12, .008)]);
  const tampa = junta([casca([an(.77, .77, .045), an(.76, .74, .1), an(.62, .56, .26, .06), an(.6, .54, .275, .06), an(.42, .34, .275, .03), an(.4, .32, .2, .03)], { centro1: [0, .2, 0] }), bloco(.3, .03, .1, 0, .15, .29, .02), bloco(.05, .1, .08, -.33, .1, 0, .01), bloco(.05, .1, .08, .33, .1, 0, .01)]);
  const haste = junta([bloco(.37, .16, .29, 0, .19, 0, .03), bloco(.215, .17, .062, 0, .34, 0, .012), bloco(.062, .17, .215, 0, .34, 0, .012)]);
  return { base, tampa, haste };
}

// ---------- gabinete ----------
export const LINHAS = { quina: { r: .32, f: .13, seg: 1, lado: .02 }, seixo: { r: .8, f: .3, seg: 7, lado: 0 } };
export const BORDA = { x: .36, f: .36, t: .42 }, POCO = .07, Y = { topo: .13, junta: -.52, placa: -.32, frente: -1.02 };
export function medidas(L) { const pw = L.w + 2 * POCO, ph = L.h + 2 * POCO; return { pw, ph, w: pw + 2 * BORDA.x, h: ph + BORDA.f + BORDA.t, cz: (BORDA.f - BORDA.t) / 2, yb: z => Y.frente - (L.h / 2 + BORDA.f - z) * tan(INCL) }; }
export function geoGabinete(L, linha) {
  const M = medidas(L), S = LINHAS[linha], ext = ret(M.w, M.h, 0, M.cz), C = (i, y, r = S.r) => contorno(ext, i, i, max(r - i, .03), 8, 10).map(([x, z]) => [x, typeof y === 'function' ? y(x, z) : y, z]);
  // furo do topo, com degrau para o botão giratório
  const x1 = M.pw / 2, z1 = M.ph / 2, poco = L.giro ? [[-x1, -z1], [x1 - 1.09, -z1], [x1 - 1.09, -z1 + 1.12], [x1, -z1 + 1.12], [x1, z1], [-x1, z1]].reverse() : ret(M.pw, M.ph);
  const I = (i, y) => contorno(poco, i, i, .09 + max(0, -i) * .5, 5, 4).map(([x, z]) => [x, y, z]);
  const f = S.f, lado = [C(S.lado, Y.junta + .02), C(0, Y.junta + .08)];
  let quina = null;
  if (S.seg === 1) { const b = .018; lado.push(C(0, Y.topo - f - b), C(b * .3, Y.topo - f)); quina = casca([C(b * .3, Y.topo - f), C(b * .3 + .004, Y.topo - f + .004), C(f - .004, Y.topo - .004 - b * .3), C(f, Y.topo - b * .3), C(f + .012, Y.topo)]); }
  else { for (let k = 0; k <= S.seg; k++) { const a = k / S.seg * PI / 2; lado.push(C(f * (1 - cos(a)), Y.topo - f * (1 - sin(a)))); } lado.push(C(f + .012, Y.topo)); }
  const ch = .035, topoG = chapaFina(C(f + .012, Y.topo), I(-ch - .01, Y.topo), Y.topo);
  const dentro = casca([I(-ch - .01, Y.topo), I(-ch, Y.topo), I(-ch * .3, Y.topo - ch * .3), I(0, Y.topo - ch), I(0, Y.placa - .02), I(0, Y.junta + .02)], { ao: ([, y]) => .18 + .82 * suave(-.45, .1, y) });
  const aba = chapaFina(C(S.lado, Y.junta + .02), I(0, Y.junta + .02), Y.junta + .02, true);
  const topo = junta([casca(lado), dentro, topoG, aba, ...(quina ? [quina] : [])]);
  const yb = (x, z) => M.yb(z), g = .1, rim = Y.junta - .03;
  const fundoC = [0, M.yb(M.cz), M.cz];
  const fundo = casca([C(1.2, yb), C(g + .3, yb), C(g + .02, yb), ...[.75, .5, .25, 0].map(k => { const a = k * PI / 2; return C(g * (1 - cos(a)), (x, z) => M.yb(z) + g * (1 - sin(a))); }), C(0, rim - .05), C(.03, rim - .008), C(.05, rim), C(.2, rim), C(.22, rim - .02), C(.22, (x, z) => max(M.yb(z) + .14, -.92)), C(.5, (x, z) => max(M.yb(z) + .14, -.92))], { centro0: fundoC, centro1: [0, -.92, M.cz] });
  const filete = casca([C(.09, Y.junta - .05), C(.05, Y.junta - .035), C(.045, Y.junta - .005), C(.05, Y.junta + .025), C(.09, Y.junta + .04)]);
  const pes = junta([-1, 1].flatMap(s => [-1, 1].map(t => { const x = s * (M.w / 2 - 1.1), z = M.cz + t * (M.h / 2 - .5), q = bloco(1.3, .07, .34, 0, 0, 0, .06); q.rotateX(-INCL); q.translate(x, M.yb(z) - .05, z); return q; })));
  return { topo, fundo, filete, pes, M };
}
function chapaFina(fora, dentro, y, baixo) {
  const s = new T.Shape(fora.map(p => new T.Vector2(p[0], -p[2]))); s.holes = [new T.Path(dentro.map(p => new T.Vector2(p[0], -p[2])))];
  const g = new T.ShapeGeometry(s); g.rotateX(-PI / 2); g.translate(0, y, 0); if (baixo) { const i = g.index.array; for (let k = 0; k < i.length; k += 3) [i[k], i[k + 1]] = [i[k + 1], i[k]]; g.computeVertexNormals(); } return uvPlano(g);
}
export function geoPeso(M) { // chapa atrás, com o nome gravado
  const zt = M.cz - M.h / 2, w = min(8, M.w * .48), y0 = M.yb(zt) + .2, y1 = Y.junta - .17, h = y1 - y0;
  const s = contorno(ret(w, h), 0, 0, .12, 6, 1).map(([x, z]) => new T.Vector2(x, z)), g = new T.ExtrudeGeometry(new T.Shape(s), { depth: .03, bevelThickness: .02, bevelSize: .02, bevelOffset: -.02, bevelSegments: 2, curveSegments: 1 });
  g.rotateY(PI); g.translate(0, (y0 + y1) / 2, zt); return { g, w, h, y: (y0 + y1) / 2, z: zt - .0525 };
}
export function geoInternos(L) {
  const M = medidas(L), furo = (k, s) => contorno(ret(s, s, k.x, k.z), 0, 0, .02, 1, 1), E = i => contorno(ret(M.pw + .3, M.ph + .3), i, i, .16, 4, 1), giro = L.giro ? [contorno(ret(.5, .5, L.giro.x - L.w / 2, L.giro.z - L.h / 2), 0, 0, .24, 5, 1)] : [];
  const ks = L.teclas.map(k => ({ x: k.x - L.w / 2, z: k.z - L.h / 2 }));
  const placa = chapa(E(0), [...ks.map(k => furo(k, .73)), ...giro], Y.placa - .075, Y.placa, .012);
  const espuma = chapa(E(.05), [...ks.map(k => furo(k, .75)), ...giro], Y.placa - .21, Y.placa - .085, 0);
  const pci = chapa(E(.05), [], Y.placa - .33, Y.placa - .25, 0);
  const borr = junta([-1, 1].flatMap(s => [-.36, -.12, .12, .36].map(t => bloco(1.5, .12, .15, t * M.pw, Y.placa - .1, s * (M.ph / 2 + .14), .05))));
  return { placa, espuma, pci, borr };
}

// ---------- botão giratório ----------
export function geoBotao(estilo) {
  const N = 480, h = .5, R = .43, an = (r, y, rip = 0) => Array.from({ length: N }, (_, i) => { const a = -i / N * PI * 2; const q = r * (1 - rip * (estilo === 'canelado' ? .11 * (.5 + .5 * cos(a * 20)) ** 1.6 : estilo === 'recartilhado' ? .06 * abs(((i / N * 60) % 1) * 2 - 1) : 0)); return [cos(a) * q, y, -sin(a) * q * -1]; });
  const f = estilo === 'liso' ? .09 : .035, c = [an(R * .86, 0), an(R * .92, .0), an(R * .92, .05), an(R, .07), an(R, .1, 1), an(R, h - f - .02, 1), an(R, h - f)];
  for (let k = 1; k <= 5; k++) { const t = k / 5 * PI / 2; c.push(an(R - f * (1 - cos(t)), h - f * (1 - sin(t)))); }
  c.push(an(R - f - .04, h), an(R - f - .06, h - .018), an(.1, h - .026));
  const corpo = casca(c, { centro0: [0, 0, 0], centro1: [0, h - .026, 0] });
  return { corpo, marca: bloco(.035, .012, .17, 0, h - .024, -.22, .012), eixo: new T.CylinderGeometry(.14, .14, .5, 32).translate(0, -.22, 0) };
}

// ---------- cabo ----------
export function curvaCabo(M, espiral) {
  const z0 = M.cz - M.h / 2, p = [], x0 = -M.w * .32, chao = M.yb(z0) ; const V = (x, y, z) => new T.Vector3(x, y, z);
  if (!espiral) return new T.CatmullRomCurve3([V(x0, -.95, z0 - .35), V(x0, -1.05, z0 - 1.1), V(x0 + .9, -1.45, z0 - 2.1), V(x0 + 3.5, -1.55, z0 - 1.7), V(x0 + 6.5, -1.55, z0 - 2.5), V(x0 + 9.5, -1.55, z0 - 2.0)], false, 'centripetal');
  p.push(V(x0, -.95, z0 - .35), V(x0 + .02, -1.0, z0 - .8), V(x0 + .5, -1.2, z0 - 1.5));
  const n = 24, xa = x0 + 1.4, cp = M.w * .36, r = .3, zc = z0 - 1.75;
  for (let i = 0; i <= n * 12; i++) { const a = i / 12 * PI * 2; p.push(V(xa + cp * i / (n * 12), -1.27 + sin(a - PI / 2) * r, zc + cos(a - PI / 2) * r)); }
  const xb = xa + cp; p.push(V(xb + .5, -1.4, zc - .05), V(xb + .9, -1.4, zc)); return new T.CatmullRomCurve3(p, false, 'centripetal');
}
export { junta, bloco, uvPlano };

// ---------- texturas ----------
const tela = (w, h, d) => { const c = document.createElement('canvas'); c.width = w; c.height = h; d(c.getContext('2d'), w, h); return c; };
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
export const texJato = () => { const t = new T.CanvasTexture(tela(256, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let i = 0; i < d.data.length; i += 4) { const v = 118 + rnd() * 34; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); })); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(9, 9); return t; };
export const texMadeira = (claro, escuro) => { const t = new T.CanvasTexture(tela(2048, 1024, (c, w, h) => {
  c.fillStyle = claro; c.fillRect(0, 0, w, h);
  const no = (x, y) => Math.sin(x * .0021 + y * .011) * 16 + Math.sin(x * .0052 + y * .004 + 2) * 9 + Math.sin(x * .0009 + 5) * 26;
  for (let k = 0; k < 330; k++) { const y0 = rnd() * h * 1.1 - 40, a = .04 + rnd() ** 3 * .4; c.strokeStyle = escuro; c.globalAlpha = a; c.lineWidth = .8 + rnd() ** 2 * 9; c.beginPath(); for (let x = 0; x <= w; x += 32) c.lineTo(x, y0 + no(x, y0)); c.stroke(); }
  c.strokeStyle = '#1a0d06'; for (let k = 0; k < 2600; k++) { const x = rnd() * w, y = rnd() * h; c.globalAlpha = .1 + rnd() * .25; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + no(x, y) * .1); c.lineTo(x + 14 + rnd() * 40, y + rnd() * 2); c.stroke(); } })); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.MirroredRepeatWrapping; t.repeat.set(.45, .8); t.anisotropy = 8; return t; };
export const texPci = (L, cor) => { const M = medidas(L), e = 110, t = new T.CanvasTexture(tela(2048, Math.round(2048 * M.ph / M.pw), (c, w, h) => {
  const s = w / M.pw; c.fillStyle = cor; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.14)'; c.lineWidth = 2.5;
  L.teclas.forEach((k, i) => { const x = (k.x + POCO) * s, y = (k.z + POCO) * s; c.beginPath(); c.moveTo(x - 40, y - 26); c.lineTo(x - 70, y - 56); c.lineTo(x - 70 + 90 * ((i % 3) + 1), y - 56 ); c.stroke(); c.beginPath(); c.moveTo(x + 26, y + 40); c.lineTo(x + 26, y + 90); c.stroke();
    for (const [a, b, r] of [[0, 0, 17], [-32, 0, 9], [32, 0, 9], [-24, -30, 11], [22, -40, 11]]) { c.fillStyle = '#d9a948'; c.beginPath(); c.arc(x + a, y + b, r, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(x + a, y + b, r * .55, 0, 7); c.fill(); }
    c.fillStyle = '#e9e6da'; c.fillRect(x - 15, y + 38, 30, 16); c.fillStyle = 'rgba(255,255,255,.7)'; c.font = '600 15px monospace'; c.fillText('S' + (i + 1), x + 24, y + 34); }); })); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
export const texTrama = () => { const t = new T.CanvasTexture(tela(64, 64, (c) => { c.fillStyle = '#777'; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const g = c.createLinearGradient(i * 16, 0, i * 16 + 16, 0); g.addColorStop(0, '#333'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#333'); c.fillStyle = g; c.save(); c.translate(i * 16 + 8, j * 16 + 8); c.rotate((i + j) % 2 ? .7 : -.7); c.fillRect(-8, -5, 16, 10); c.restore(); } })); t.wrapS = t.wrapT = T.RepeatWrapping; return t; };
export const texNome = (nome, fonte) => { const t = new T.CanvasTexture(tela(1024, 128, (c, w, h) => { c.fillStyle = '#fff'; c.font = `700 92px ${fonte}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nome, w / 2, h / 2 + 4); })); t.anisotropy = 8; return t; };
