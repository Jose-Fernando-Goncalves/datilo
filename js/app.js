import * as D from './dados.js';
import { tocar } from './som.js';
const $ = s => document.querySelector(s), el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; };
const rs = v => 'R$\u00a0' + v.toLocaleString('pt-BR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }), rs2 = v => 'R$\u00a0' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mais = v => v ? '+ ' + rs(v) : 'incluído', ic = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const calmo = matchMedia('(prefers-reduced-motion:reduce)'), estreita = matchMedia('(max-width:900px)'), palco = $('#palco'), painel = $('#painel');

// ---------- estado ----------
let est, passado = [], futuro = [], parte = null, conflito = null, pincel = null, corPincel = '#e8503a', aberto = false, digitando = false, digitado = '', concluido = null, estudio = null, trava = false, sem3D = false;
const guarda = { ler: k => { try { return localStorage.getItem(k); } catch { return null; } }, por: (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } } };
const doLink = () => { const m = location.hash.match(/^#m=(.+)$/); return m ? D.decodificar(decodeURIComponent(m[1])) : undefined; };
{ const l = doLink(); est = l || D.decodificar(guarda.ler('datilo') || '') || { ...D.PRONTAS.arara }; if (l === null) setTimeout(() => avisar('Este link não abre uma montagem válida. Começamos por outra.'), 900); }
const igual = (a, b) => D.codificar(a) === D.codificar(b);
function por(novo, { junta } = {}) {
  if (igual(novo, est)) { pintar(); return; }
  if (!junta || por.junta !== junta) { passado.push(est); if (passado.length > 80) passado.shift(); } por.junta = junta; futuro = []; est = novo; concluido = null; pintar();
}
function voltar(de, para) { if (!de.length) return; para.push(est); est = de.pop(); por.junta = null; conflito = null; concluido = null; pintar(); }
function escolher(m, op) { const r = D.mudar(est, m); if (r.conflito) { conflito = r.conflito; desenharPainel(); $('.conf .p')?.focus({ preventScroll: true }); fala(r.conflito.motivo); return; } conflito = null; por(r.novo, op); }
let tAviso; function avisar(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('on'), 3600); }
const fala = t => { $('#fala').textContent = t; };

// ---------- peças ----------
const PARTES = {
  tamanho: { n: 'Tamanho', i: () => 'tam-' + est.tam }, gabinete: { n: 'Gabinete', i: () => 'mat-' + est.material }, teclas: { n: 'Teclas', i: () => 'perfil-' + est.perfil }, switches: { n: 'Switches', i: () => 'switch-' + est.sw },
  botao: { n: 'Botão', t: 'Botão giratório', i: () => est.botao === 'nenhum' ? 'botao-liso-prata' : `botao-${est.botao}-${est.metal}` }, placa: { n: 'Placa', i: () => 'placa-' + est.placa }, chapa: { n: 'Chapa', t: 'Chapa de trás', i: () => 'chapa-' + est.peso }, cabo: { n: 'Cabo', t: 'Cabo ou sem fio', i: () => 'cabo-' + (est.cabo === 'semfio' ? 'reto' : est.cabo) }, luz: { n: 'Luz', i: () => 'luz' },
};
const DE3D = { teclas: 'teclas', topo: 'gabinete', fundo: 'gabinete', filete: 'gabinete', pes: 'gabinete', switches: 'switches', placa: 'placa', espuma: 'placa', borr: 'placa', pci: 'tamanho', botao: 'botao', cabo: 'cabo', peso: 'chapa' };
const op = (m, img, nome, desc, preco, ligado, cls = '') => { const mot = !ligado && D.bloqueia(est, m); return `<button class="op ${mot ? 'bloq' : ''}" data-m='${JSON.stringify(m)}' aria-pressed="${!!ligado}">${img ? `<img src="img/${img}.webp" alt="" class="${cls}" loading="lazy">` : ''}<span><b>${nome}</b>${desc}</span>${mot || preco !== null ? `<em>${mot ? 'pede troca' : mais(preco)}</em>` : ''}</button>`; };
const lista = (obj, campo, img, d2, cls) => `<div class="ops ${d2 ? 'd2' : ''}">${Object.entries(obj).map(([k, o]) => op({ [campo]: k }, img(k), o.n, o.d, o.preco, est[campo] === k, cls)).join('')}</div>`;
const tons = (obj, campo, livre) => `<div class="tons">${Object.entries(obj).map(([c, n]) => `<button class="tom ${c === 'nao' ? 'nao' : ''}" style="--c:${D.MATERIAIS.madeira.amostra[c] || c}" data-m='${JSON.stringify({ [campo]: c })}' aria-label="${n}" title="${n}" aria-pressed="${est[campo] === c}"></button>`).join('')}${livre ? `<label class="tom livre" title="Outra cor" aria-pressed="${!(est[campo] in obj)}"><input type="color" data-campo="${campo}" value="${est[campo]}" aria-label="Escolher outra cor"></label>` : ''}</div>`;
const CONTEUDO = {
  tamanho: () => `<h3>Quantas teclas</h3><div class="ops">${Object.entries(D.TAMANHOS).map(([k, o]) => op({ tam: k }, 'tam-' + k, `${o.n}, ${D.nTeclas({ ...est, tam: k })} teclas`, o.d, o.preco, est.tam === k)).join('')}</div><h3>Padrão das teclas</h3>${lista(D.PADROES, 'padrao', () => '', true)}`,
  gabinete: () => { const M = D.MATERIAIS[est.material]; return `<h3>Material</h3>${lista(D.MATERIAIS, 'material', k => 'mat-' + k, false, 'cheia')}<h3>${est.material === 'madeira' ? 'Madeira' : 'Cor'}: <span class="nomecor">${M.cores[est.cor] || 'sua cor'}</span></h3>${tons(M.cores, 'cor', M.livre)}<h3>Borda</h3>${lista(D.LINHAS, 'linha', k => 'linha-' + k, true, 'cheia')}<h3>Filete entre as partes: <span class="nomecor">${D.FILETES[est.filete]}</span></h3>${tons(D.FILETES, 'filete')}`; },
  teclas: () => { const c = D.coresDe(est), n = Object.keys(est.pint).length; return `<h3>Cores, todas incluídas no preço</h3><div class="ops d2">${Object.entries(D.CORES_TECLAS).map(([k, o]) => op({ conj: k, ca: null, cm: null, cd: null }, 'teclas-' + k, o.n, '', null, est.conj === k && !est.ca && !est.cm && !est.cd, 'cheia')).join('')}</div>
    <h3>Ou misture as suas</h3><div class="grupos">${[['a', 'Letras', 'Ç'], ['m', 'Comandos', 'Tab'], ['d', 'Destaques', '↵']].map(([g, t, l]) => `<label class="grupo"><i style="--c:${c[g]};--l:${c['l' + g]}">${l}</i>${t}<input type="color" data-campo="c${g}" value="${c[g]}" aria-label="Cor: ${t}"></label>`).join('')}</div>
    <div class="pinta"><h3>Pintar tecla por tecla</h3><p class="txt" style="padding:0 0 10px">${pincel ? 'Toque nas teclas do teclado. Toque de novo para tirar a tinta.' : 'Escolha uma cor e toque nas teclas. R$ 6 por tecla.'}</p>${pincel ? `<div class="tons" style="margin-bottom:12px">${['#e8503a', '#f2b632', '#2f7d4f', '#2c3f8f', '#ff9db6', '#c6f05a', '#fbf7f5', '#1c1c20'].map(h => `<button class="tom" style="--c:${h}" data-tinta="${h}" aria-label="Tinta ${h}" aria-pressed="${corPincel === h}"></button>`).join('')}<label class="tom livre" title="Outra cor"><input type="color" data-tinta-livre value="${corPincel}" aria-label="Outra cor de tinta"></label></div>` : ''}<button class="bt p" data-ac="pincel">${pincel ? 'Pronto' : 'Começar a pintar'}</button> ${n ? `<button class="bt" data-ac="limpa">Tirar tinta (${n})</button>` : ''}</div><h3>Formato</h3>${lista(D.PERFIS, 'perfil', k => 'perfil-' + k)}`; },
  switches: () => `<p class="txt">É o que você sente e ouve em cada tecla. São ${D.nTeclas(est)}, um por tecla.</p><div class="ops">${Object.entries(D.SWITCHES).map(([k, s]) => `<div class="sw">${op({ sw: k }, 'switch-' + k, s.n, `${s.tipo}, ${s.forca} g. ${s.d}`, D.nTeclas(est) * s.preco, est.sw === k)}<button class="ouvir" data-som="${k}" aria-label="Ouvir o ${s.n}" title="Ouvir">${ic('som')}</button></div>`).join('')}</div>`,
  botao: () => `<p class="txt">Gira para mudar o volume. Arraste para os lados em cima dele para testar.</p>${lista(D.BOTOES, 'botao', k => k === 'nenhum' ? 'perfil-cereja' : `botao-${k}-${est.metal}`)}${est.botao !== 'nenhum' ? `<h3>Metal: <span class="nomecor">${D.METAIS_BOTAO[est.metal].n}${est.metal === 'latao' ? ', + R$ 30' : ''}</span></h3><div class="tons">${Object.entries(D.METAIS_BOTAO).map(([k, m]) => `<button class="tom" style="--c:linear-gradient(135deg,color-mix(in srgb,${m.c},#fff 45%),${m.c} 55%,color-mix(in srgb,${m.c},#000 35%))" data-m='{"metal":"${k}"}' aria-label="${m.n}" title="${m.n}" aria-pressed="${est.metal === k}"></button>`).join('')}</div>` : ''}`,
  placa: () => `<p class="txt">Os switches se prendem nela. Quanto mais rígida, mais agudo o som.</p><div class="ops">${Object.entries(D.PLACAS).map(([k, s]) => `<div class="sw">${op({ placa: k }, 'placa-' + k, s.n, 'Som ' + s.d, s.preco, est.placa === k)}<button class="ouvir" data-placa="${k}" aria-label="Ouvir a placa de ${s.n}" title="Ouvir">${ic('som')}</button></div>`).join('')}</div>`,
  chapa: () => `<p class="txt">Deixa o teclado firme na mesa e leva o nome gravado.</p>${lista(D.CHAPAS, 'peso', k => 'chapa-' + k, false, 'cheia')}`,
  cabo: () => `${lista(D.CABOS, 'cabo', k => k === 'semfio' ? 'cor-grafite' : 'cabo-' + k)}${est.cabo !== 'semfio' ? `<h3>Cor do cabo</h3>${tons({ '#e8503a': 'Coral', '#f5b81c': 'Amarelo', '#2f7d4f': 'Verde', '#1b7f8c': 'Turquesa', '#2c3f8f': 'Azul', '#bcd8f7': 'Céu', '#c6f05a': 'Lima', '#f1ece0': 'Creme', '#26282d': 'Preto' }, 'ccabo', true)}` : ''}`,
  luz: () => `<p class="txt">Sai de baixo das teclas. O gabinete de policarbonato acende inteiro. Qualquer cor custa ${rs(D.PRECO_LUZ)}.</p><h3>Cor: <span class="nomecor">${D.LUZES[est.luz]}</span></h3>${tons(D.LUZES, 'luz')}${est.luz !== 'nao' && est.material !== 'policarbonato' ? `<button class="bt larga" data-m='{"material":"policarbonato"}'>Ver com policarbonato</button>` : ''}`,
  conta: () => linhas(),
};
const linhas = () => { const p = D.preco(est); return `<ul class="linhas">${p.itens.map(i => `<li><b>${i.nome}</b><em>${i.valor ? rs2(i.valor) : 'incluído'}</em><span>${i.detalhe}</span></li>`).join('')}<li class="tot"><b>Total</b><em>${rs2(p.total)}</em></li></ul>`; };

// ---------- câmera de cada peça ----------
function pose() {
  const m = estreita.matches, sx = m || !parte ? 0 : -.135, z = parte === 'conta' ? null : parte, larg = est.tam === 'tkl' ? 18.25 : 16, r = { az: -20, el: 38, dist: m ? 1.04 : 1.22, x: 0, y: 0, z: 0, sx: m || parte ? sx : .012, sy: m ? (parte ? .02 : .07) : .035 };
  if (aberto && !z) return { ...r, az: -26, el: 20, dist: m ? 1.04 : 1.13, sy: m ? 0 : -.01 };
  const d = (cel, comp) => m ? cel : comp, P = { tamanho: { az: 0, el: 66, dist: d(1, 1.34) }, gabinete: { az: -34, el: 26, dist: d(.88, 1.16) }, teclas: { az: -14, el: 52, dist: pincel ? d(.92, 1.3) : d(.88, 1.16) }, switches: { az: -24, el: 34, dist: d(.46, .5), x: -larg / 2 + 3.6, z: .6 }, botao: { az: -26, el: 34, dist: d(.34, .36), x: larg / 2 - 1.8, z: -2.4 }, placa: { az: -26, el: 26, dist: d(1, 1.34) }, chapa: { az: 158, el: 15, dist: d(.84, 1.02) }, cabo: { az: -14, el: 46, dist: d(1, 1.3), z: -2.4 }, luz: { az: -26, el: 30, dist: d(.9, 1.16) } }[z];
  return P ? { ...r, ...P, sy: .02 } : { ...r, dist: parte && !m ? 1.36 : r.dist };
}
let nav = 0;
function enquadrar(ja) { if (!estudio) return; if (noPedido) { estudio.esconde = null; estudio.explodir(0); estudio.descobrir(null); estudio.camera({ az: -24, el: 36, x: 0, y: 0, z: 0, sx: 0, sy: 0, dist: .94, ...(innerWidth < 900 ? {} : innerWidth < 1200 ? { dist: 1.12 } : { dist: 1.27, sx: -.15, sy: .03 }) }, ja); return; } estudio.explodir(aberto || parte === 'placa' ? 1 : 0); estudio.descobrir(parte === 'switches' && !aberto ? e => e.x < -estudio.L.w / 2 + 6.4 && e.k.c !== 'Space' : null); estudio.esconde = parte === 'chapa' && !aberto ? 'cabo' : null; estudio.camera(pose(), ja); }
function abrir(p, foco) {
  parte = p === parte ? null : p; conflito = null; if (parte !== 'teclas') pincel = null; if (digitando) digitar(false); pintar(); enquadrar();
  if (parte && foco) $('#p-tit').focus({ preventScroll: true });
}

// ---------- telas ----------
function desenharPainel() {
  if (trava) return;
  if (!parte) { painel.hidden = true; return; }
  const era = painel.dataset.p === parte, rol = era ? painel.querySelector('.rola')?.scrollTop : 0, f = era && document.activeElement?.closest('#painel') ? { m: document.activeElement.dataset.m, ac: document.activeElement.dataset.ac, ti: document.activeElement.dataset.tinta } : null;
  painel.hidden = false; painel.dataset.p = parte; const conta = parte === 'conta';
  painel.innerHTML = `<header><h2 id="p-tit" tabindex="-1">${conta ? 'O que soma no preço' : PARTES[parte].t || PARTES[parte].n}</h2>${conta ? '' : `<button data-ac="ant" aria-label="Peça anterior" title="Peça anterior">${ic('esq')}</button><button data-ac="prox" aria-label="Próxima peça" title="Próxima peça">${ic('dir')}</button>`}<button data-ac="fecha" aria-label="Fechar" title="Fechar (Esc)">${ic('x')}</button></header><div class="rola">${CONTEUDO[parte]()}</div>${conflito ? `<div class="conf" role="alertdialog" aria-label="Combinação que não funciona"><p>${conflito.motivo}</p><div><button class="bt p" data-ac="aceita">${conflito.acao}</button><button class="bt" data-ac="recusa">Deixar como está</button></div></div>` : ''}`;
  painel.querySelector('.rola').scrollTop = rol; if (f) [...painel.querySelectorAll('button')].find(b => (f.m && b.dataset.m === f.m) || (f.ac && b.dataset.ac === f.ac) || (f.ti && b.dataset.tinta === f.ti))?.focus({ preventScroll: true });
}
function pintar() {
  const p = D.preco(est), C = D.CORES_TECLAS[est.conj], noite = est.luz !== 'nao', proprio = est.ca || est.cm || est.cd, base = est.ca && !/^#(f|e)/.test(est.ca) ? est.ca : est.cm || C.fundo;
  let fundo = proprio ? base : C.fundo; if (noite) fundo = mistura(fundo, '#14101f', .78); const r = document.documentElement.style; $('.giro').classList.toggle('noite', noite);
  r.setProperty('--f', fundo); r.setProperty('--t', D.lum(fundo) > .2 ? '#241804' : '#ffffff'); $('meta[name=theme-color]').content = fundo; palco.classList.toggle('noite', noite); palco.classList.toggle('com-painel', !!parte); palco.classList.toggle('aberto', aberto);
  if (!digitando) palavra(proprio ? 'Sua' : C.n.split('-')[0]);
  rolarPreco(p.total); $('#desfaz').disabled = !passado.length; $('#refaz').disabled = !futuro.length; $('#val').setAttribute('aria-expanded', parte === 'conta');
  for (const b of document.querySelectorAll('#doca button')) { b.setAttribute('aria-expanded', b.dataset.p === parte); const i = b.querySelector('img'), s = `img/${PARTES[b.dataset.p].i()}.webp`; if (i.getAttribute('src') !== s) i.src = s; }
  for (const b of document.querySelectorAll('#cores button')) b.setAttribute('aria-pressed', b.dataset.k === est.conj && !proprio);
  desenharPainel(); etiquetas(p); desenharNota(p); const cod = D.codificar(est); history.replaceState(null, '', '#m=' + cod); guarda.por('datilo', cod);
  if (sem3D) for (const i of document.querySelectorAll('#espera img,#cv-pedido img')) i.src = `img/cor-${est.conj}.webp`;
  if (estudio) { estudio.montar(D.para3D(est)); if (parte === 'switches') enquadrar(); }
}
const mistura = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
function palavra(t) { const g = $('#gig'); if (g.textContent === t) return; const s = document.createElement('span'); s.textContent = t; g.replaceChildren(s); const k = Math.min(1, innerWidth * (estreita.matches ? .92 : .8) / Math.max(1, s.offsetWidth)); if (k < 1) s.style.transform = `scale(${k})`, s.style.marginInline = `${(s.offsetWidth * (k - 1)) / 2}px`; }
let mostrado = null, rafP; function rolarPreco(v) { const t = $('#total'); cancelAnimationFrame(rafP); if (mostrado === null || calmo.matches) { mostrado = v; t.textContent = rs2(v); return; } const de = mostrado, t0 = performance.now(); if (de === v) return; fala('Total ' + rs2(v)); const q = n => { const k = Math.min(1, (n - t0) / 450), z = 1 - (1 - k) ** 3; mostrado = k === 1 ? v : de + (v - de) * z; t.textContent = rs2(mostrado); if (k < 1) rafP = requestAnimationFrame(q); }; rafP = requestAnimationFrame(q); }
const CENA = new Set(['tamanho', 'gabinete', 'teclas', 'pintadas', 'chapa', 'cabo', 'luz']);
let retratos = {}, retratosDe = '';
function desenharNota(p) {
  const cod = D.codificar(est); if (retratosDe !== cod) retratos = {};
  $('#res').innerHTML = concluido ? `<div class="feito" tabindex="-1"><div class="selo">${ic('ok')}</div><h2 id="t-ped">Pedido anotado</h2><p class="num">${concluido}</p><p>É uma demonstração: nada foi cobrado nem enviado.</p><a class="ok" href="#palco">Montar outro</a></div>`
    : `<h2 id="t-ped">O seu teclado</h2><p class="soma">${rs2(p.total)}</p><button class="ok" data-ac="conclui">Concluir pedido</button><small>É uma simulação: não pede dados e não cobra nada.</small>`;
  $('#res').insertAdjacentHTML('beforeend', `<div class="mini">${concluido ? '' : '<a href="#palco">Mudar algo</a>'}<button data-ac="link">Copiar link</button><button data-ac="foto">Baixar imagem</button></div>`);
  $('#pcs').innerHTML = p.itens.map(i => { const k = i.nome === 'Teclas pintadas' ? 'pintadas' : i.parte; return `<li data-r="${k}"${CENA.has(k) ? ' class="cena"' : ''}><img src="${retratos[k] || `img/${PARTES[i.parte].i()}.webp`}" alt=""><b>${i.nome.replace('Switches ', '').replace('Conexão sem fio', 'Sem fio')}</b><span>${(i.parte === 'switches' ? 'Switches, ' + i.detalhe : i.detalhe).replace(/ × R\$ /, '\u00a0×\u00a0R$\u00a0').replace('(R$ ', '(R$\u00a0')}</span><em>${i.valor ? rs2(i.valor) : 'incluído'}</em></li>`; }).join('');
  if (noPedido) agendaRetratos();
}
/** miniaturas tiradas do próprio teclado montado, para baterem com as cores escolhidas */
let tRet; function agendaRetratos() { clearTimeout(tRet); if (!estudio || retratosDe === D.codificar(est)) return; tRet = setTimeout(() => { if (!noPedido) return; if (estudio.est.some(e => e.mexe || e.nova) || estudio.expl.p > .01) return agendaRetratos(); const L = estudio.L.w / 2, tira = (pose, sem) => { const a = estudio.esconde; estudio.esconde = sem || null; const c = estudio.retrato(400, 300, { e: 0, ...pose }); estudio.esconde = a; return c.toDataURL('image/webp', .85); };
  retratos = { tamanho: tira({ az: 0, el: 84, dist: .8 }, 'cabo'), gabinete: tira({ az: -34, el: 24, dist: .42, x: -L + 2.4, z: 1.2 }, 'cabo'), teclas: tira({ az: -14, el: 48, dist: .3, x: -L + 4, z: .6 }), pintadas: tira({ az: -10, el: 62, dist: .8 }, 'cabo'), chapa: tira({ az: 168, el: 14, dist: .5, y: -.6 }, 'cabo'), cabo: tira({ az: -10, el: 40, dist: .62, z: -4.4 }), luz: tira({ az: -30, el: 22, dist: .55, x: -L + 3.5 }, 'cabo') }; retratosDe = D.codificar(est);
  for (const li of document.querySelectorAll('#pcs li')) if (retratos[li.dataset.r]) li.firstChild.src = retratos[li.dataset.r]; }, 260); }

// ---------- camadas abertas ----------
const ETQ = [['botao', 'botao', 1, [.4, .3, 0], .12], ['teclas', 'teclas', 1, [0, .2, -1], .27], ['switches', 'switches', 1, [0, -.2, -1], .42], ['tamanho', 'pci', 1, [0, -.6, -1], .57], ['gabinete', 'topo', 0, [.3, -.2, 1.6], .3], ['placa', 'placa', 0, [.1, -.35, 1.6], .43], ['chapa', 'fundo', 0, [.3, -.9, 1.6], .56], ['cabo', 'fundo', 0, [.3, -.9, -2], .17]];
function etiquetas(p) {
  const c = $('#etqs'); if (!c.firstChild) { c.append(el('<svg aria-hidden="true"></svg>')); for (const [k] of ETQ) c.append(el(`<button class="etq" data-p="${k}"></button>`)); c.onclick = e => { const b = e.target.closest('.etq'); if (b) abrir(b.dataset.p, true); }; }
  for (const [k] of ETQ) { const i = p.itens.filter(i => i.parte === k), v = i.reduce((t, x) => t + x.valor, 0), b = c.querySelector(`[data-p=${k}]`), nome = { tamanho: 'Circuito', chapa: 'Chapa', botao: 'Botão' }[k] || PARTES[k].n; const det = { tamanho: `${D.TAMANHOS[est.tam].n}, ${D.PADROES[est.padrao].n}`, gabinete: D.MATERIAIS[est.material].n, teclas: D.PERFIS[est.perfil].n, switches: D.SWITCHES[est.sw].n, botao: D.BOTOES[est.botao].n, placa: D.PLACAS[est.placa].n, chapa: D.CHAPAS[est.peso].n, cabo: D.CABOS[est.cabo].n }[k]; b.innerHTML = `<b>${nome}</b><em>${v ? rs(v) : i.length ? 'incluído' : '–'}</em><span>${det}</span>`; }
}
function ligarEtiquetas() {
  if (!aberto || parte || noPedido) return; const m = estreita.matches, w = estudio.cv.clientWidth, h = estudio.cv.clientHeight, c = $('#etqs'), L = estudio.L, ult = [30, 60]; let s = '';
  for (const [k, g, dir, o, y0] of ETQ) {
    const b = c.querySelector(`[data-p=${k}]`), some = (k === 'botao' && est.botao === 'nenhum') || k === 'cabo'; b.hidden = some; if (some) continue;
    const q = g === 'botao' ? estudio.projetar('botao', ...o) : estudio.projetar(g, (dir ? 1 : -1) * (L.w / 2 + o[0]), o[1], o[2]); let y = (y0 + .09) * h; if (m) { y = Math.max(ult[dir] + 46, q[1] + (dir ? -14 : 14)); ult[dir] = y; }
    if (m) { b.style.cssText = `${dir ? 'right' : 'left'}:8px;top:${y}px`; const x = dir ? w - 8 - b.offsetWidth : 8 + b.offsetWidth; s += `<path d="M${q[0]} ${q[1]}L${x} ${y}"/><circle cx="${q[0]}" cy="${q[1]}" r="4"/>`; }
    else { b.style.cssText = `${dir ? 'right' : 'left'}:36px;top:${y}px`; const x = dir ? w - 250 : 250, x2 = dir ? x - 34 : x + 34; s += `<path d="M${q[0]} ${q[1]}L${x2} ${y}H${x}"/><circle cx="${q[0]}" cy="${q[1]}" r="5"/>`; }
  } c.firstChild.innerHTML = s;
}

// ---------- digitar no teclado ----------
function digitar(v) { digitando = v; digitado = ''; const b = $('#digita'); b.setAttribute('aria-pressed', v); b.lastElementChild.textContent = v ? 'Parar (Esc)' : 'Digitar nele'; if (v) { parte = null; pincel = null; aberto = false; botaoAbre(); pintar(); enquadrar(); palavra('Digite'); avisar(estreita.matches ? 'Toque nas teclas do teclado.' : 'Use o seu teclado: cada tecla desce aqui também.'); estudio?.cv.focus({ preventScroll: true }); } else palavra(est.ca || est.cm || est.cd ? 'Sua' : D.CORES_TECLAS[est.conj].n.split('-')[0]); }
function botaoAbre() { const b = $('#abre'); b.setAttribute('aria-pressed', aberto); b.lastElementChild.textContent = aberto ? 'Fechar o teclado' : 'Abrir o teclado'; }
function bater(code, desce = true, letra) { const k = estudio?.apertar(code, desce); if (!k) return; tocar(est.sw, est.placa, k.w > 1.6, !desce); if (digitando && desce) { const l = letra ?? k.l; if (k.c === 'Backspace') digitado = digitado.slice(0, -1); else if (k.c === 'Space') digitado = ''; else if ([...l].length === 1 && /[\p{L}\p{N}\p{P}\p{S}]/u.test(l) && !'↵⇧◆▲▼◀▶'.includes(l)) digitado = [...digitado + l.toLowerCase()].slice(-9).join(''); palavra(digitado || 'Digite'); } }
const amostra = (sw, placa) => { [0, 95, 210, 290].forEach((t, i) => setTimeout(() => tocar(sw, placa, i === 3), t)); };

// ---------- montar a página ----------
$('#doca').innerHTML = Object.entries(PARTES).map(([k, p]) => `<button data-p="${k}" aria-expanded="false" aria-controls="painel"><img src="img/${p.i()}.webp" alt="" width="72" height="44">${p.n}</button>`).join('');
$('#cores').innerHTML = Object.entries(D.CORES_TECLAS).map(([k, c]) => `<button data-k="${k}" aria-label="${c.n}" title="${c.n}" style="--a:${c.a};--m:${c.m};--d:${c.d}"></button>`).join('');
$('#fx').innerHTML = Object.entries(D.PRONTAS).map(([k, e]) => `<button data-k="${k}" style="--f:${D.CORES_TECLAS[k].fundo};--w:${e.tam === 'tkl' ? 476 : 430}px" aria-label="Começar pela ${D.CORES_TECLAS[k].n}, ${rs2(D.preco(e).total)}"><img src="img/alto-${k}.webp" alt="" loading="lazy"><span><b>${D.CORES_TECLAS[k].n}</b><em>${rs2(D.preco(e).total)}</em></span></button>`).join('');
$('#doca').onclick = e => { const b = e.target.closest('button'); if (b) abrir(b.dataset.p, e.detail === 0); };
$('#cores').onclick = e => { const b = e.target.closest('button'); if (b) escolher({ conj: b.dataset.k, ca: null, cm: null, cd: null }); };
$('#fx').onclick = e => { const b = e.target.closest('button'); if (!b) return; parte = null; aberto = false; botaoAbre(); conflito = null; por({ ...D.PRONTAS[b.dataset.k], pint: {} }); enquadrar(); $('#palco').scrollIntoView(); avisar(`${D.CORES_TECLAS[b.dataset.k].n} está no palco. Mude o que quiser.`); };
$('#val').onclick = () => abrir('conta'); $('#desfaz').onclick = () => voltar(passado, futuro); $('#refaz').onclick = () => voltar(futuro, passado);
$('#abre').onclick = () => { aberto = !aberto; parte = null; if (digitando) digitar(false); botaoAbre(); pintar(); enquadrar(); }; $('#digita').onclick = () => digitar(!digitando); $('#link').onclick = copiar; $('#foto').onclick = baixar;
$('#res').onclick = e => { const a = e.target.closest('[data-ac]')?.dataset.ac; if (a === 'link') copiar(); if (a === 'foto') baixar(); if (a === 'conclui') { concluido = 'DT-' + [...D.codificar(est)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36).toUpperCase().slice(-5); desenharNota(D.preco(est)); $('.feito').focus({ preventScroll: true }); fala('Pedido anotado'); if (estudio && !calmo.matches) estudio.camera({ az: estudio.pose.az + 360 }); } };
document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const d = $(a.getAttribute('href')); d.scrollIntoView(); if (a.classList.contains('pula')) $('#doca button').focus(); });
painel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const { m, ac, som, placa, tinta } = b.dataset;
  if (m) { const q = JSON.parse(m); escolher(q); if (q.sw && est.sw === q.sw) amostra(est.sw, est.placa); if (q.placa && est.placa === q.placa) amostra(est.sw, est.placa); }
  if (som) amostra(som, est.placa); if (placa) amostra(est.sw, placa); if (tinta) { corPincel = tinta; desenharPainel(); }
  const ks = Object.keys(PARTES), i = ks.indexOf(parte);
  if (ac === 'fecha') { const p = parte; abrir(parte); (p === 'conta' ? $('#val') : $(`#doca [data-p=${p}]`)).focus({ preventScroll: true }); } if (ac === 'ant') abrir(ks.at(i - 1), true); if (ac === 'prox') abrir(ks[(i + 1) % ks.length], true);
  if (ac === 'aceita') { const c = conflito.corrigido; conflito = null; por(c); enquadrar(); } if (ac === 'recusa') { conflito = null; desenharPainel(); }
  if (ac === 'pincel') { pincel = !pincel; desenharPainel(); enquadrar(); } if (ac === 'limpa') por({ ...est, pint: {} });
});
let corLivre; painel.addEventListener('input', e => { const i = e.target; if (i.dataset.campo) { const c = i.dataset.campo; clearTimeout(corLivre); corLivre = setTimeout(() => { const n = { ...est, [c]: i.value }; corAoVivo(n, c); }, 40); } if ('tintaLivre' in i.dataset) corPincel = i.value; });
painel.addEventListener('change', e => { if (e.target.type === 'color') { por.junta = null; desenharPainel(); } });
// enquanto o seletor de cor está aberto, o painel não é redesenhado (senão ele fecharia)
function corAoVivo(n, c) { if (igual(n, est)) return; if (por.junta !== c) passado.push(est); por.junta = c; futuro = []; est = n; concluido = null; trava = true; pintar(); trava = false; }

function copiar() { const u = location.href.split('#')[0] + '#m=' + D.codificar(est); if (estreita.matches && navigator.share) { navigator.share({ title: 'Meu teclado Dátilo', url: u }).catch(() => {}); return; } const ok = () => avisar('Link copiado. Quem abrir vê esta mesma montagem.'); (navigator.clipboard?.writeText(u) ?? Promise.reject()).then(ok, () => { const t = el('<textarea style="position:fixed;opacity:0"></textarea>'); t.value = u; document.body.append(t); t.select(); const f = document.execCommand('copy'); t.remove(); f ? ok() : avisar('Não consegui copiar. O link está na barra de endereço.'); }); }
async function baixar() {
  if (!estudio) return avisar('A imagem precisa do 3D, que este navegador não abriu.'); const W = 1600, H = 1200, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), s = getComputedStyle(document.documentElement), f = s.getPropertyValue('--f'), t = s.getPropertyValue('--t'), C = D.CORES_TECLAS[est.conj], nome = est.ca || est.cm || est.cd ? 'Sua' : C.n.split('-')[0];
  await document.fonts.load('900 100px Unbounded'); x.fillStyle = f; x.fillRect(0, 0, W, H); x.fillStyle = est.luz === 'nao' ? '#ffffff33' : '#ffffff0d'; x.beginPath(); x.ellipse(W / 2, H * 1.12, W * .62, H * .5, 0, 0, 7); x.fill();
  let q = 330; x.textAlign = 'center'; x.fillStyle = '#fff'; do { x.font = `900 ${q}px Unbounded`; q -= 6; } while (x.measureText(nome).width > W * .86); if ('letterSpacing' in x) x.letterSpacing = '-14px'; x.fillText(nome, W / 2, 400); if ('letterSpacing' in x) x.letterSpacing = '0px';
  x.drawImage(estudio.retrato(W, 1030, { az: -20, el: 38, dist: 1.0, e: 0 }), 0, 170); x.fillStyle = t; x.textAlign = 'left'; x.font = '800 40px Unbounded'; x.fillText('dátilo', 60, 90); x.textAlign = 'right'; x.font = '800 46px Figtree'; x.fillText(rs2(D.preco(est).total), W - 60, 92);
  x.textAlign = 'center'; x.font = '600 29px Figtree'; x.fillText(`${D.TAMANHOS[est.tam].n} ${D.PADROES[est.padrao].n}  ·  ${D.MATERIAIS[est.material].n}  ·  teclas ${D.PERFIS[est.perfil].n}  ·  switches ${D.SWITCHES[est.sw].n}`, W / 2, H - 50);
  c.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `datilo-${nome.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); avisar('Imagem baixada.'); }, 'image/png'); window.__foto = c;
}

// ---------- teclado físico ----------
const livre = t => !t.closest?.('input,textarea,select');
addEventListener('keydown', e => {
  if (!livre(e.target)) return; const z = e.key.toLowerCase(); if ((e.ctrlKey || e.metaKey) && z === 'z') { e.preventDefault(); e.shiftKey ? voltar(futuro, passado) : voltar(passado, futuro); return; } if ((e.ctrlKey || e.metaKey) && z === 'y') { e.preventDefault(); voltar(futuro, passado); return; }
  if (e.key === 'Escape' && !digitando) { if (conflito) { conflito = null; desenharPainel(); } else if (parte) { const p = parte; abrir(parte); (p === 'conta' ? $('#val') : $(`#doca [data-p=${p}]`)).focus({ preventScroll: true }); } else if (aberto) $('#abre').click(); return; }
  if (digitando) { if (e.key === 'Escape') { bater('Escape'); setTimeout(() => { estudio?.apertar('Escape', false); digitar(false); $('#digita').focus({ preventScroll: true }); }, 120); return; } if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || noPedido) return; if (/^(Space|Backspace|Arrow|Page|Home|End|Enter|Quote|Slash|F\d)/.test(e.code) && e.code !== 'F5' && e.code !== 'F12') e.preventDefault(); if (!e.repeat) bater(e.code, true, e.key.length === 1 ? e.key : undefined); return; }
  if (estudio && e.target === estudio.cv) { const g = { ArrowLeft: [-9, 0], ArrowRight: [9, 0], ArrowUp: [0, 6], ArrowDown: [0, -6] }[e.key]; if (g) { e.preventDefault(); estudio.orbitar(...g); } if (e.key === '+' || e.key === '=') estudio.aproximar(.88); if (e.key === '-') estudio.aproximar(1.13); if (e.key === '0') enquadrar(); }
});
addEventListener('keyup', e => { if (digitando && e.key !== 'Escape' && estudio) { const k = estudio.apertar(e.code, false); if (k) tocar(est.sw, est.placa, k.w > 1.6, true); } });
addEventListener('hashchange', () => { const l = doLink(); if (l) por(l); });

// ---------- 3D ----------
let noPedido = false;
function medir() { const s = palco.style; if (estreita.matches) { const b = $('.barra').offsetHeight, H = palco.offsetHeight; if (!parte) s.setProperty('--baixo', b + 'px'); s.setProperty('--alt', (parte ? Math.round(H * .4) : H - b - (aberto ? 52 : 104)) + 'px'); } else s.removeProperty('--alt'); }
new MutationObserver(medir).observe(palco, { attributes: true, attributeFilter: ['class'] }); addEventListener('resize', () => { medir(); palavra(''); pintar(); enquadrar(); });
pintar(); medir();
$('#espera img').src = `img/cor-${est.conj}.webp`;
const semTresD = () => { sem3D = true; $('#espera').classList.add('sem'); $('#espera').innerHTML = '<img src="img/cor-arara.webp" alt="Teclado Dátilo" width="900" height="560"><p>O 3D não abriu neste navegador. As peças e o preço continuam funcionando.</p>'; $('.modos').hidden = true; $('#cv-pedido').innerHTML = '<img src="img/cor-arara.webp" alt="">'; $('.gira-dica').hidden = true; pintar(); };
try {
  const [{ Estudio }] = await Promise.all([import('./estudio.js'), ...['600 60px Rubik', '700 60px Rubik'].map(f => document.fonts.load(f, 'AçÇ1').catch(() => {}))]);
  const cv = el('<canvas tabindex="0" role="img" aria-label="Teclado em 3D. Setas giram, mais e menos aproximam, zero volta ao começo."></canvas>'); $('#cv-palco').append(cv);
  estudio = new Estudio(cv, { fonte: 'Rubik', calmo: calmo.matches, dpr: estreita.matches ? 2 : 1.75 }); calmo.onchange = () => { estudio.calmo = calmo.matches; }; estudio.aoDesenhar = ligarEtiquetas; estudio.montar(D.para3D(est)); enquadrar(true); window.datilo = { estudio, estado: () => est }; await estudio.aquecer();
  performance.mark('teclado-pronto'); requestAnimationFrame(() => { cv.classList.add('pronto'); $('#espera').classList.add('fim'); }); gestos(cv);
  // o mesmo 3D acompanha a pessoa até o pedido
  new IntersectionObserver(([i]) => { if (i.isIntersecting === noPedido) return; noPedido = i.isIntersecting; if (noPedido && digitando) digitar(false); (noPedido ? $('#cv-pedido') : $('#cv-palco')).append(cv); estudio.medir(); enquadrar(true); if (noPedido) agendaRetratos(); }, { rootMargin: '0px 0px -8% 0px' }).observe($('.giro'));
} catch (e) { console.warn('3D indisponível:', e?.message || e); semTresD(); }

function gestos(cv) {
  const ps = new Map(); let ini, andou, alvo, dist0, tecla = null; const xy = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', e => { ps.set(e.pointerId, [e.clientX, e.clientY]); ini = [e.clientX, e.clientY]; andou = 0; alvo = ps.size === 1 ? estudio.apontar(...xy(e)) : null; $('#dica').hidden = true; try { cv.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ }
    if (alvo?.tecla && !pincel && !noPedido) { tecla = alvo.tecla.c; bater(tecla); } dist0 = null; });
  cv.addEventListener('pointermove', e => {
    if (!ps.has(e.pointerId)) { if (e.pointerType === 'mouse') passar(e); return; } const a = ps.get(e.pointerId), dx = e.clientX - a[0], dy = e.clientY - a[1]; ps.set(e.pointerId, [e.clientX, e.clientY]);
    if (ps.size === 2) { const [p, q] = [...ps.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (dist0) estudio.aproximar(dist0 / d); dist0 = d; andou = 99; return; }
    andou += Math.abs(dx) + Math.abs(dy); if (alvo?.parte === 'botao' && !noPedido) { const g = Math.round(estudio.giroAlvo / .26); estudio.girar(dx * .03); if (Math.round(estudio.giroAlvo / .26) !== g) tocar('veludo', 'latao', false, true); return; }
    if (andou > 5 || e.pointerType === 'mouse') { estudio.orbitar(-dx * .32, dy * (e.pointerType === 'mouse' ? .25 : 0)); if (noPedido) $('.giro').classList.add('mexeu'); } });
  const solta = e => { if (!ps.delete(e.pointerId)) return; if (tecla) { estudio.apertar(tecla, false); tecla = null; } if (e.type === 'pointercancel' || andou > 7 || noPedido || !alvo || digitando) return; const p = DE3D[alvo.parte];
    if (pincel) { if (alvo.tecla) { const c = alvo.tecla.c, n = { ...est.pint }; n[c] === corPincel ? delete n[c] : n[c] = corPincel; por({ ...est, pint: n }); } return; } if (p && p !== parte) abrir(p); };
  cv.addEventListener('pointerup', solta); cv.addEventListener('pointercancel', solta); cv.addEventListener('pointerleave', () => { $('#dica').hidden = true; });
  cv.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); estudio.aproximar(e.deltaY > 0 ? 1.08 : .92); }, { passive: false }); cv.addEventListener('dblclick', () => { if (!digitando && !noPedido) return; enquadrar(); });
  let t = 0; function passar(e) { if (e.timeStamp - t < 60) return; t = e.timeStamp; const d = $('#dica'), a = !noPedido && !digitando && estudio.apontar(...xy(e)); cv.classList.toggle('mira', !!a); if (!a) { d.hidden = true; return; } const p = DE3D[a.parte]; d.hidden = !p; if (p) { d.textContent = pincel && a.tecla ? 'Pintar esta tecla' : p === 'botao' ? 'Botão: arraste para girar' : PARTES[p].t || PARTES[p].n; const r = palco.getBoundingClientRect(); d.style.left = e.clientX - r.left + 'px'; d.style.top = e.clientY - r.top + 'px'; } }
}
