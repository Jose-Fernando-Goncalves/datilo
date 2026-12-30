// Dátilo: estúdio (luz, câmera, sombra) e montagem viva do teclado.
import * as T from 'three';
import * as M from './modelo.js';
import { layout } from './dados.js';
const { PI, sin, cos, min, max, abs, exp } = Math;
const mola = (o, alvo, dt, k = 190, c = 20) => { o.v += ((alvo - o.p) * k - o.v * c) * dt; o.p += o.v * dt; if (abs(alvo - o.p) < 4e-4 && abs(o.v) < 4e-3) { o.p = alvo; o.v = 0; return false; } return true; };
const EXPL = { teclas: 4.6, topo: 3.1, botao: 5.4, switches: 1.75, placa: .55, espuma: -.25, borr: .1, pci: -1.15, fundo: -2.2, filete: -1.9, pes: -2.2, peso: -2.2, cabo: -2.2 };
export const METAIS = { latao: ['#efc267', .2], prata: ['#d9dce0', .28], preto: ['#22242a', .38], cobre: ['#cf7a52', .26], titanio: ['#7d86a8', .3] };

export class Estudio {
  constructor(cv, { fonte = 'sans-serif', nome = 'dátilo', calmo = false, sombra = .5, dpr = 2, guardar = false } = {}) {
    Object.assign(this, { cv, fonte, nome, calmo });
    const r = this.r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: guardar, powerPreference: 'high-performance' });
    r.setPixelRatio(min(devicePixelRatio, dpr)); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; r.setClearColor(0, 0);
    this.cena = new T.Scene(); this.cam = new T.PerspectiveCamera(24, 1, .5, 200);
    this._luzes(sombra);
    this.raiz = new T.Group(); this.raiz.rotation.x = M.INCL; this.cena.add(this.raiz);
    this.partes = {}; this.chaves = {}; this.expl = { p: 0, v: 0 }; this.explAlvo = 0; this.erg = {}; this.giro = { p: 0, v: 0 }; this.giroAlvo = 0;
    this.pose = { az: -20, el: 38, dist: 1, x: 0, y: 0, z: 0, sx: 0, sy: 0 }; this.entra = {}; this.sai = []; this.noite = { p: 0, v: 0 }; this.noiteAlvo = 0; this.zoom = 1; this.atual = { ...this.pose }; this.sujo = true; this.t = 0;
    this.corLuz = new T.Color('#fff'); this.uni = { uAtlas: { value: null }, uCel: { value: new T.Vector2() }, uLuz: { value: new T.Color(0) }, uGrao: { value: .07 } };
    this.tx = { jato: M.texJato(), trama: M.texTrama() }; this.geoSw = M.geoSwitch();
    new ResizeObserver(() => this.medir()).observe(cv); this.medir();
    let ant = performance.now(); const quadro = t => { const dt = min(.033, (t - ant) / 1000); ant = t; if (!this.pausado) this.passo(dt); requestAnimationFrame(quadro); }; requestAnimationFrame(quadro);
  }
  _luzes(sombra) {
    const s = new T.Scene(), caixa = (w, h, p, cor, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(k), side: T.DoubleSide })); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new T.Mesh(new T.SphereGeometry(30, 24, 16), new T.MeshBasicMaterial({ color: '#a9abb0', side: T.BackSide })));
    const chao = new T.Mesh(new T.CircleGeometry(28, 32), new T.MeshBasicMaterial({ color: '#a39e97' })); chao.rotation.x = -PI / 2; chao.position.y = -6; s.add(chao);
    caixa(16, 7, [0, 14, -7], '#ffffff', 5.2); caixa(5, 12, [-16, 7, 3], '#fff4e6', 4.2); caixa(4, 12, [16, 6, 1], '#e8f1ff', 3.2); caixa(22, 5, [-3, 4.5, 17], '#ffffff', 2.6); caixa(10, 3, [4, 5, -18], '#ffffff', 3);
    for (const [x, z] of [[-7, 11], [8, 12]]) caixa(3, 3, [x, 11, z], '#000000', 1);
    const p = new T.PMREMGenerator(this.r); this.cena.environment = p.fromScene(s, .025).texture; this.cena.environmentIntensity = .7; p.dispose();
    const l = this.sol = new T.DirectionalLight('#fff6ea', 2.3); l.position.set(-9, 17, -5); l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 5; l.shadow.bias = -.0004; l.shadow.normalBias = .03;
    Object.assign(l.shadow.camera, { left: -14, right: 14, top: 11, bottom: -11, near: 1, far: 50 }); this.cena.add(l, l.target);
    const l2 = this.l2 = new T.DirectionalLight('#dfe9ff', .55); l2.position.set(12, 9, 9); this.cena.add(l2);
    this.chao = new T.Mesh(new T.PlaneGeometry(80, 80), new T.ShadowMaterial({ opacity: sombra * .62, color: '#0b0a12' })); this.chao.rotation.x = -PI / 2; this.chao.receiveShadow = true; this.cena.add(this.chao);
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'); x.filter = 'blur(20px)'; x.fillStyle = '#000'; x.fillRect(66, 60, 380, 136); x.fillRect(80, 72, 352, 112);
    this.contato = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, opacity: sombra, depthWrite: false, color: '#0b0a12' })); this.contato.rotation.x = -PI / 2; this.contato.renderOrder = -1; this.cena.add(this.contato);
    const c2 = document.createElement('canvas'); c2.width = 256; c2.height = 128; const x2 = c2.getContext('2d'); x2.filter = 'blur(17px)'; x2.fillStyle = '#fff'; x2.fillRect(58, 36, 140, 56);
    this.aura = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c2), transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false })); this.aura.rotation.x = -PI / 2; this.aura.renderOrder = -1; this.cena.add(this.aura);
  }
  /** prepara os materiais sem travar a página; depois, com calma, os das peças que ainda não apareceram */
  async aquecer() {
    this.pausado = true; try { await this.r.compileAsync(this.cena, this.cam); } catch { /* compila no primeiro quadro */ } this.pausado = false; this.sujo = true;
    const depois = async () => { const g = new T.Group(), c = this.cfg, geo = this.geoSw.haste, mats = [this._matGab({ ...c, material: 'policarbonato' }), this._matGab({ material: 'madeira', cor: 'nogueira' }), this._matGab({ ...c, material: 'aluminio' }), this._anodizado(), new T.MeshPhysicalMaterial({ color: '#dfe8ee', transparent: true, opacity: .55 })]; for (const m of mats) { const o = new T.Mesh(geo, m); o.receiveShadow = true; g.add(o); } try { await this.r.compileAsync(g, this.cam, this.cena); } catch { /* segue sem */ } this.reserva = g; };
    (window.requestIdleCallback || (f => setTimeout(f, 600)))(depois, { timeout: 2500 });
  }
  medir() { const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.asp = w / h; this.sujo = true; }

  // ---- montagem: só refaz a parte que mudou ----
  montar(c) {
    this.cfg = c; const L = this.L = layout(c.tam, c.padrao, !!c.botao), k = JSON.stringify, lk = [c.tam, c.padrao, !!c.botao].join();
    const novo = !this.partes.topo, mudouTam = !novo && this.lk !== lk; this.lk = lk; const anima = !novo && !this.calmo;
    const DIR = { teclas: [0, 11, 0], switches: [0, 9, 0], placa: [24, 0, 0], botao: [0, 6, 0], cabo: [0, 0, -15], peso: [0, 0, -9], topo: [26, 0, 0], fundo: [26, 0, 0], filete: [0, 0, 0], pes: [26, 0, 0] };
    const faz = (nome, chave, fn) => {
      if (this.chaves[nome] === chave) return; this.chaves[nome] = chave; const v = this.partes[nome], d = DIR[nome];
      if (v) { if (anima && d && !mudouTam && nome !== 'filete') this.sai.push({ g: v, d: d.map(q => nome === 'topo' || nome === 'fundo' || nome === 'pes' ? -q : q), t: 0 }); else this._solta(v); }
      const g = fn(); this.partes[nome] = g; if (!g) return; g.name = nome; g.traverse(o => { o.userData.parte = nome; if (o.isMesh && !o.userData.semSombra) o.castShadow = o.receiveShadow = true; }); this.raiz.add(g);
      if (anima && d && nome !== 'teclas' && !mudouTam) this.entra[nome] = { p: 1, v: 0, d, esp: v ? .16 : 0 };
    };
    const gm = lk + c.linha; if (this.gk !== gm) { this.gk = gm; this.gg = M.geoGabinete(L, c.linha); this.gi = M.geoInternos(L); }
    const G = this.gg, I = this.gi, mesh = (g, m) => new T.Mesh(g, m), grp = (...o) => { const g = new T.Group(); g.add(...o.filter(Boolean)); return g; };
    const mk = gm + c.material + (c.material === 'madeira' ? c.cor : ''), mg = () => this.mG; if (this.mGk !== mk) { this.mGk = mk; this.mG = this._matGab(c); this.corG = null; } this._corGab(c);
    faz('topo', mk, () => mesh(G.topo, mg())); faz('fundo', mk, () => mesh(G.fundo, mg()));
    faz('filete', gm + c.filete, () => mesh(G.filete, this._metal(c.filete, .3)));
    faz('pes', gm, () => mesh(G.pes, new T.MeshStandardMaterial({ color: '#17171a', roughness: .85 })));
    faz('peso', gm + c.peso, () => { if (!c.peso) return null; const p = M.geoPeso(G.M), m = mesh(p.g, c.peso === 'titanio' ? this._anodizado() : this._metal(c.peso)); const n = mesh(new T.PlaneGeometry(min(p.w * .8, p.h * 6.2), min(p.w * .1, p.h * .78)), new T.MeshStandardMaterial({ color: '#241a10', alphaMap: M.texNome(this.nome, this.fonte), transparent: true, roughness: .7, metalness: .3 })); n.position.set(0, p.y, p.z - .004); n.rotation.y = PI; n.userData.semSombra = true; return grp(m, n); });
    faz('placa', lk + c.placa, () => mesh(I.placa, { aluminio: () => this._metal('#c9ccd1', .36), latao: () => this._metal('latao'), poli: () => new T.MeshPhysicalMaterial({ color: '#dfe8ee', roughness: .35, transparent: true, opacity: .55 }), fibra: () => new T.MeshStandardMaterial({ color: '#2f6b53', roughness: .6 }) }[c.placa]()));
    faz('espuma', lk, () => mesh(I.espuma, new T.MeshStandardMaterial({ color: '#2b2b31', roughness: 1 })));
    faz('borr', lk, () => mesh(I.borr, new T.MeshStandardMaterial({ color: '#3f7fd0', roughness: .8 })));
    faz('pci', lk, () => { const t = M.texPci(L, '#1d1b3a'); const m = mesh(I.pci, new T.MeshStandardMaterial({ color: '#1d1b3a', roughness: .5 })); const p = mesh(new T.PlaneGeometry(G.M.pw + .18, G.M.ph + .18), new T.MeshPhysicalMaterial({ map: t, roughness: .42, clearcoat: .5 })); p.rotation.x = -PI / 2; p.position.y = M.Y.placa - .248; return grp(m, p); });
    faz('switches', lk + k(c.sw), () => this._switches(L, c.sw));
    { const ck = this.chaves.teclas; faz('teclas', lk + c.perfil, () => this._teclas(L, c)); const troca = ck !== this.chaves.teclas; if (troca && anima) this.est.forEach(e => { e.y0 = 13; e.vy = 0; e.esp = .12 + (e.x + L.w / 2) * .022 + Math.random() * .05; e.mexe = true; }); this._pintar(c, anima && !troca); }
    faz('botao', lk + k(c.botao), () => { if (!L.giro) return null; const b = M.geoBotao(c.botao.estilo), g = grp(mesh(b.corpo, this._metal(c.botao.metal)), mesh(b.marca, new T.MeshStandardMaterial({ color: '#111', roughness: .5 })), mesh(b.eixo, this._metal('prata'))); g.userData.pos = [L.giro.x - L.w / 2, .08, L.giro.z - L.h / 2]; return g; });
    faz('cabo', gm + k(c.cabo), () => c.cabo ? this._cabo(c.cabo, G.M) : null);
    faz('brilho', lk + k(c.luz), () => { if (!c.luz) return null; this.corLuz.set(c.luz); const m = mesh(new T.PlaneGeometry(G.M.pw, G.M.ph), new T.MeshBasicMaterial({ color: new T.Color(c.luz).multiplyScalar(1.5) })); m.rotation.x = -PI / 2; m.position.y = M.Y.placa + .012; m.userData.semSombra = true; return grp(m); });
    this.temLuz = !!c.luz; this.noiteAlvo = c.luz ? 1 : 0; if (novo || this.calmo) this.noite.p = this.noiteAlvo;
    this.contato.scale.set(G.M.w * 1.34, G.M.h * 1.85, 1); this.base = -G.M.yb(0) * cos(M.INCL) + .07; this.sujo = true;
  }
  _matGab(c) {
    if (c.material === 'aluminio') { const l = new T.Color(c.cor).getHSL({}).l; return new T.MeshPhysicalMaterial({ metalness: .62, roughness: .42, bumpMap: this.tx.jato, bumpScale: .35, clearcoat: .12, clearcoatRoughness: .5, envMapIntensity: l < .15 ? 1.6 : 1.25 }); }
    if (c.material === 'policarbonato') { const m = new T.MeshPhysicalMaterial({ roughness: .34, transparent: true, opacity: .7, clearcoat: .35, clearcoatRoughness: .3, bumpMap: this.tx.jato, bumpScale: .2, side: T.FrontSide, envMapIntensity: 1.25 }); return m; }
    const t = this.tx['m' + c.cor] ||= M.texMadeira(...({ nogueira: ['#7a4a2a', '#2c1409'], freijo: ['#c0905a', '#6d431f'], imbuia: ['#46291a', '#150a05'] }[c.cor])); return new T.MeshPhysicalMaterial({ map: t, roughness: .5, bumpMap: t, bumpScale: .5, clearcoat: .22, clearcoatRoughness: .42 });
  }
  _corGab(c) { if (c.material === 'madeira') return; const n = new T.Color(c.cor); if (!this.corG || this.calmo) { this.mG.color.copy(n); this.corG = n; } else if (!this.corG.equals(n)) { this.corG = n; this.mG.envMapIntensity = 1.25; this.tinta = { de: this.mG.color.clone(), t: 0 }; } }
  _solta(g) { this.raiz.remove(g); g.traverse(o => { if (o.isInstancedMesh) { o.dispose(); if (o.geometry.attributes.aLet) o.geometry.dispose(); } if (o.material?.map && g.name === 'pci') o.material.map.dispose(); }); }
  _metal(n, r) { const [c, q] = METAIS[n] || [n, r ?? .3]; return new T.MeshPhysicalMaterial({ color: c, metalness: 1, roughness: r ?? q, envMapIntensity: 1.5, bumpMap: this.tx.jato, bumpScale: .12 }); }
  _anodizado() { const m = this._metal('#b4bbe2', .24); m.iridescence = 1; m.iridescenceIOR = 2.1; m.iridescenceThicknessRange = [260, 420]; return m; }
  _switches(L, s) {
    const n = L.teclas.length, g = new T.Group(), P = (geo, m) => { const i = new T.InstancedMesh(geo, m, n); g.add(i); return i; };
    P(this.geoSw.base, new T.MeshStandardMaterial({ color: s.base, roughness: .45 })); P(this.geoSw.tampa, new T.MeshPhysicalMaterial({ color: s.tampa, roughness: .28, clearcoat: .5 })); this.hastes = P(this.geoSw.haste, new T.MeshStandardMaterial({ color: s.haste, roughness: .38 }));
    const m = new T.Matrix4(); L.teclas.forEach((k, i) => { m.makeTranslation(k.x - L.w / 2, M.Y.placa, k.z - L.h / 2); g.children.forEach(c => c.setMatrixAt(i, m)); }); g.children.forEach(c => c.frustumCulled = false); return g;
  }
  _teclas(L, c) {
    if (this.atlasK !== c.tam + c.padrao + !!c.botao) { this.atlasK = c.tam + c.padrao + !!c.botao; this.atlas?.t.dispose(); this.atlas = M.atlasLetras(L.teclas, this.fonte); this.uni.uAtlas.value = this.atlas.t; this.uni.uCel.value.set(...this.atlas.cel); }
    const grupos = new Map(), g = new T.Group(); this.mTec ||= M.matTecla(this.uni);
    this.est = L.teclas.map((k, i) => { const q = [M.PERFIS[c.perfil].inc[0] ? k.r : 0, k.w, k.iso].join(); (grupos.get(q) || grupos.set(q, []).get(q)).push(i); return { k, p: 0, v: 0, alvo: 0, vy: 0, esp: 0, ya: 0, x: k.x - L.w / 2, z: k.z - L.h / 2, y0: 0 }; });
    for (const ids of grupos.values()) {
      const k = L.teclas[ids[0]], geo = M.geoTecla(c.perfil, k.r, k.w, k.iso, k.c === 'Space').clone(), im = new T.InstancedMesh(geo, this.mTec, ids.length);
      const al = new Float32Array(ids.length * 3); ids.forEach((id, j) => { const t = L.teclas[id], [u, v] = this.atlas.pos(t); al.set([u, v, t.w > 1.2 && t.l.length > 1 && !t.iso ? -(t.w - 1) / 2 * .8 : 0], j * 3); this.est[id].im = im; this.est[id].j = j; });
      geo.setAttribute('aLet', new T.InstancedBufferAttribute(al, 3)); geo.setAttribute('aCorL', new T.InstancedBufferAttribute(new Float32Array(ids.length * 3), 3));
      im.instanceColor = new T.InstancedBufferAttribute(new Float32Array(ids.length * 3).fill(1), 3); im.userData.ids = ids; im.frustumCulled = false; g.add(im);
    }
    this.corK = null; this._matrizes(true); return g;
  }
  _pintar(c, onda) {
    const k = JSON.stringify([c.cores, c.pintadas]); if (k === this.corK) return; this.corK = k;
    this.est.forEach(e => { const g = e.k.g, cor = c.pintadas?.[e.k.c] || c.cores[g], q = cor + c.cores['l' + g]; if (e.q === q && onda) return; e.q = q; e.nova = [cor, c.pintadas?.[e.k.c] ? (new T.Color(cor).getHSL({}).l > .5 ? '#1d1a24' : '#fbf7ee') : c.cores['l' + g]]; if (onda) { e.tc = .02 + (e.x + 9) * .028 + (e.z + 3) * .012; this.onda = true; } else this._cor(e); }); this.sujo = true;
  }
  _cor(e) { const a = new T.Color(e.nova[0]), b = new T.Color(e.nova[1]); a.toArray(e.im.instanceColor.array, e.j * 3); b.toArray(e.im.geometry.attributes.aCorL.array, e.j * 3); e.im.instanceColor.needsUpdate = e.im.geometry.attributes.aCorL.needsUpdate = true; e.nova = null; }
  _matrizes(tudo) { const m = new T.Matrix4(); this.est.forEach((e, i) => { if (!tudo && !e.mexe) return; m.makeTranslation(e.x, e.p + e.y0, e.z); if (e.y0 > 12) m.scale(new T.Vector3(1e-4, 1e-4, 1e-4)); e.im.setMatrixAt(e.j, m); e.im.instanceMatrix.needsUpdate = true; e.im.boundingSphere = null; if (this.hastes) { m.makeTranslation(e.x, M.Y.placa + min(0, e.p), e.z); this.hastes.setMatrixAt(i, m); this.hastes.instanceMatrix.needsUpdate = true; } }); }
  _cabo(c, m) {
    const g = new T.Group(), esp = c.tipo === 'espiral', cur = M.curvaCabo(m, esp), tr = this.tx.trama.clone(); tr.repeat.set(esp ? 260 : 60, 3); tr.needsUpdate = true;
    const mt = new T.MeshPhysicalMaterial({ color: c.cor, roughness: .62, bumpMap: tr, bumpScale: 1.6, sheen: .4 }); const met = this._metal(c.metal || 'prata');
    const r = esp ? .1 : .115; g.add(new T.Mesh(new T.TubeGeometry(cur, esp ? 1500 : 220, r, 12), mt));
    const plug = (p, d, l, rr) => { const o = new T.Mesh(new T.CapsuleGeometry(rr, l, 6, 24), met); o.position.copy(p); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d); g.add(o); return o; };
    const p0 = cur.getPoint(0); plug(p0.clone().add(new T.Vector3(0, 0, .02)), new T.Vector3(0, 0, 1), .34, .17);
    if (esp) { const pf = cur.getPoint(1), d = new T.Vector3(1, 0, 0), an = (x, r, h) => { const o = new T.Mesh(new T.CylinderGeometry(r, r, h, 40), met); o.position.copy(pf).add(new T.Vector3(x, 0, 0)); o.rotation.z = PI / 2; g.add(o); }; an(.1, .17, .5); an(.5, .24, .34); an(.72, .21, .12); an(.98, .24, .4); an(1.32, .17, .34);
      const z = pf.z, y = pf.y, c2 = new T.CatmullRomCurve3([[1.45, 0], [2.1, -.12], [2.9, .3], [3.3, 1.1]].map(([x, q]) => new T.Vector3(pf.x + x, y - .06, z - q))); g.add(new T.Mesh(new T.TubeGeometry(c2, 60, .1, 12), mt)); plug(c2.getPoint(1), c2.getTangent(1), .4, .16); }
    else plug(cur.getPoint(1), cur.getTangent(1), .4, .17);
    return g;
  }
  // ---- gestos ----
  explodir(v, ja) { this.explAlvo = v; if (ja || this.calmo) this.expl.p = v, this.expl.v = 0; this.sujo = true; }
  apertar(code, on) { const e = this.est?.find(e => e.k.c === code); if (!e) return null; e.alvo = on ? -.17 : 0; e.mexe = true; this.sujo = true; return e.k; }
  /** levanta e esconde as teclas que passarem no teste, para mostrar os switches */
  descobrir(fn) { this.est?.forEach(e => { const a = fn && fn(e) ? 13 : 0; if (e.ya === a) return; e.ya = a; e.esp = this.calmo ? 0 : (a ? 0 : .05) + abs(e.x + 4) * .02; e.mexe = true; if (this.calmo) e.y0 = a; }); this.sujo = true; }
  girar(v) { this.giroAlvo += v; if (this.calmo) this.giro.p = this.giroAlvo; this.sujo = true; }
  camera(p, ja) { if (p.az !== undefined) p = { ...p, az: p.az + 360 * Math.round((this.atual.az - p.az) / 360) }; Object.assign(this.pose, p); if (ja || this.calmo) Object.assign(this.atual, this.pose); this.sujo = true; }
  orbitar(dx, dy) { this.pose.az += dx; this.pose.el = min(88, max(6, this.pose.el + dy)); this.atual.az += dx * .6; this.atual.el = min(88, max(6, this.atual.el + dy * .6)); this.sujo = true; }
  aproximar(f) { this.pose.dist = min(1.35, max(.24, this.pose.dist * f)); this.sujo = true; }
  /** peça (e tecla) sob um ponto da tela, em pixels do canvas */
  apontar(x, y) {
    const w = this.cv.clientWidth, h = this.cv.clientHeight, rc = this.rc ||= new T.Raycaster(); rc.setFromCamera(new T.Vector2(x / w * 2 - 1, 1 - y / h * 2), this.cam); this.raiz.updateMatrixWorld();
    const i = rc.intersectObjects(Object.values(this.partes).filter(g => g && g.visible && g.name !== 'brilho'), true)[0]; if (!i) return null; const parte = i.object.userData.parte, ids = i.object.userData.ids; return { parte, tecla: ids ? this.L.teclas[ids[i.instanceId]] : null };
  }
  /** imagem em tamanho fixo, com fundo transparente */
  retrato(w, h, pose) {
    const g = { a: { ...this.atual }, asp: this.asp, e: { ...this.expl }, d: this.r.getPixelRatio(), cw: this.cv.width, ch: this.cv.height }; Object.assign(this.atual, { sx: 0, sy: 0, x: 0, y: 0, z: 0 }, pose); this.expl.p = pose?.e ?? this.expl.p; this.asp = w / h; this.r.setPixelRatio(1); this.r.setSize(w, h, false); const ao = this.aoDesenhar; this.aoDesenhar = null; this.desenhar();
    const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(this.cv, 0, 0); this.atual = g.a; this.expl = g.e; this.asp = g.asp; this.aoDesenhar = ao; this.r.setPixelRatio(g.d); this.medir(); this.desenhar(); return c;
  }
  passo(dt) {
    if (!this.L) return; let v = false; const n = 3; for (let i = 0; i < n; i++) { v = mola(this.expl, this.explAlvo, dt / n, 60, 14) || v; v = mola(this.giro, this.giroAlvo, dt / n, 220, 18) || v; v = mola(this.noite, this.noiteAlvo, dt / n, 40, 13) || v; }
    if (this.onda) { let fim = true; for (const e of this.est) { if (!e.nova) continue; e.tc -= dt; if (e.tc <= 0) { this._cor(e); e.v = -2.6; e.mexe = true; } else fim = false; } if (fim) this.onda = false; v = true; }
    let km = false; for (const e of this.est) { if (!e.mexe) continue; km = true; if (e.esp > 0) { e.esp -= dt; continue; } let a = false; const o = { p: e.y0, v: e.vy }; for (let i = 0; i < n; i++) { a = mola(e, e.alvo, dt / n, 1400, 52) || a; a = mola(o, e.ya, dt / n, e.ya ? 50 : 150, e.ya ? 12 : 21) || a; } e.y0 = max(o.p, -.06); e.vy = o.v; if (!a) e.ult = true; }
    if (km) { this._matrizes(); for (const e of this.est) if (e.ult) e.mexe = e.ult = false; v = true; }
    for (const q in this.entra) { const o = this.entra[q]; v = true; if (o.esp > 0) { o.esp -= dt; continue; } let a = false; for (let i = 0; i < n; i++) a = mola(o, 0, dt / n, 95, 16) || a; if (!a) delete this.entra[q]; }
    if (this.sai.length) { v = true; this.sai = this.sai.filter(o => { o.t += dt / .3; if (o.t >= 1) { this._solta(o.g); return false; } const k = o.t * o.t; if (!o.b) o.b = o.g.position.clone(); o.g.position.set(o.b.x + o.d[0] * k, o.b.y + o.d[1] * k, o.b.z + o.d[2] * k); return true; }); }
    if (this.tinta) { const q = this.tinta; q.t = min(1, q.t + dt / .45); this.mG.color.copy(q.de).lerp(this.corG, q.t * q.t * (3 - 2 * q.t)); if (q.t === 1) this.tinta = null; v = true; }
    const k = 1 - exp(-dt * 6); for (const q in this.pose) { const d = this.pose[q] - this.atual[q]; if (abs(d) > 1e-3) { this.atual[q] += d * k; v = true; } else this.atual[q] = this.pose[q]; }
    if (v || this.sujo) { this.sujo = false; this.desenhar(); }
  }
  /** ponto do teclado (coordenadas da peça) em pixels da tela */
  projetar(parte, x, y, z) { const v = new T.Vector3(x, y, z); (this.partes[parte] || this.raiz).localToWorld(v); v.project(this.cam); return [(v.x + 1) / 2 * this.cv.clientWidth, (1 - v.y) / 2 * this.cv.clientHeight]; }
  desenhar() {
    if (!this.L) return; const e = this.expl.p, a = this.atual, G = this.gg.M;
    for (const n in this.partes) { const g = this.partes[n]; if (!g) continue; const b = g.userData.pos || [0, 0, 0]; const d = n === 'brilho' ? EXPL.placa : EXPL[n], t = this.entra[n], q = t ? t.p : 0, td = t ? t.d : [0, 0, 0]; g.position.set(b[0] + td[0] * q, b[1] + d * e + td[1] * q, b[2] - (n === 'peso' ? e * 1.2 : 0) + td[2] * q); if (n === 'botao') g.rotation.y = -this.giro.p; if (n === 'cabo') g.visible = e < .5 && this.esconde !== 'cabo'; }
    this.raiz.position.y = this.base + 2.4 * e; { const p = this.partes.placa.material, k = min(1, e * 2); p.envMapIntensity = .12 + 1.2 * k; p.color.copy(p.userData.c ||= p.color.clone()).multiplyScalar(.3 + .7 * k); } this.contato.material.opacity = .5 * (1 - .45 * e); this.contato.position.set(0, .012, G.cz + .25);
    { const q = this.noite.p, poli = this.cfg.material === 'policarbonato'; this.cena.environmentIntensity = .7 - .36 * q; this.sol.intensity = 2.3 - 1.45 * q; this.l2.intensity = .55 - .35 * q; this.uni.uLuz.value.copy(this.corLuz).multiplyScalar(1.5 * q); if (this.partes.brilho) this.partes.brilho.children[0].material.color.copy(this.corLuz).multiplyScalar(.2 + 1.5 * q);
      this.mG.emissive.copy(this.corLuz); this.mG.emissiveIntensity = poli ? .55 * q : 0; this.aura.visible = q > .01; this.aura.material.color.copy(this.corLuz); this.aura.material.opacity = q * (poli ? .75 : .22); this.aura.scale.set(G.w * 1.75, G.h * 2.6, 1); this.aura.position.set(0, .02, G.cz + .1); }
    // enquadra o conjunto pela largura ou pela altura, o que apertar antes
    const vf = this.cam.fov * PI / 360, larg = G.w + 1.4, alt = G.h * .62 + 2 + e * 7.6, D = max(larg / 2 / Math.tan(vf) / this.asp, alt / 2 / Math.tan(vf)) * 1.12 * a.dist + 4;
    const az = a.az * PI / 180, el = a.el * PI / 180, al = new T.Vector3(a.x, a.y + .6 + e * 2.6, a.z); this.cam.position.set(al.x + sin(az) * cos(el) * D, al.y + sin(el) * D, al.z + cos(az) * cos(el) * D); this.cam.lookAt(al);
    if (abs(a.sx) + abs(a.sy) > 1e-4) this.cam.setViewOffset(1000 * this.asp, 1000, -a.sx * 1000 * this.asp, -a.sy * 1000, 1000 * this.asp, 1000); else this.cam.clearViewOffset(); this.cam.aspect = this.asp; this.cam.far = D + 60; this.cam.near = max(.3, D - 30); this.cam.updateProjectionMatrix(); this.r.render(this.cena, this.cam); this.aoDesenhar?.();
  }
}
