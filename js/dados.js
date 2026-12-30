// Dátilo: catálogo, preços e regras. Sem tela e sem 3D, para poder ser testado sozinho.
const f = (c, l, w = 1, g = 'a', s) => ({ c, l, w, g, s });
const NUM = [['1', '!'], ['2', '@'], ['3', '#'], ['4', '$'], ['5', '%'], ['6', '&'], ['7', '*'], ['8', '('], ['9', ')'], ['0', '_']];
const letras = s => [...s].map(l => f('Key' + l, l));

/** Monta a lista de teclas de um tamanho. x, z em unidades de tecla, a partir do canto de cima à esquerda. */
export function layout(tam, padrao, giro) {
  const ks = [], ab = padrao === 'abnt2', tkl = tam === 'tkl', tem = tam !== '65';
  const poe = (lista, x, z, r) => { for (const k of lista) { ks.push({ ...k, x: x + k.w / 2, z: z + .5, r }); x += k.w; } };
  const topo = tem ? 1.25 : 0, larg = tkl ? 18.25 : 16;
  if (tem) {
    poe([f('Escape', 'Esc', 1, 'd')], 0, 0, 0);
    const F = i => f('F' + i, 'F' + i, 1, 'm');
    const ini = tkl ? [2, 6.5, 11] : [1.25, 5.5, 9.75];
    [0, 1, 2].forEach(b => poe([1, 2, 3, 4].map(i => { const k = F(b * 4 + i); if (b === 1) k.g = 'a'; return k; }), ini[b], 0, 0));
    if (tkl) poe([f('PrintScreen', 'Print', 1, 'm'), f('ScrollLock', 'Scroll', 1, 'm')], 15.25, 0, 0); else poe([f('Delete', 'Del', 1, 'm')], 14, 0, 0);
    if (!giro) poe([tkl ? f('Pause', 'Pause', 1, 'm') : f('Insert', 'Ins', 1, 'm')], larg - 1, 0, 0);
  }
  const z = i => topo + i;
  poe([tem ? (ab ? f('Backquote', "'", 1, 'm', '"') : f('Backquote', '`', 1, 'm', '~')) : f('Escape', 'Esc', 1, 'd'),
    ...NUM.map(([a, b]) => f('Digit' + a, a, 1, 'a', b)), f('Minus', '-', 1, 'a', '_'), f('Equal', '=', 1, 'a', '+'), f('Backspace', '←', 2, 'm')], 0, z(0), 1);
  poe([f('Tab', 'Tab', 1.5, 'm'), ...letras('QWERTYUIOP'), ab ? f('BracketLeft', '´', 1, 'a', '`') : f('BracketLeft', '[', 1, 'a', '{'), ab ? f('BracketRight', '[', 1, 'a', '{') : f('BracketRight', ']', 1, 'a', '}')], 0, z(1), 2);
  if (!ab) poe([f('Backslash', '\\', 1.5, 'm', '|')], 13.5, z(1), 2);
  poe([f('CapsLock', 'Caps', 1.75, 'm'), ...letras('ASDFGHJKL'), ab ? f('Semicolon', 'Ç') : f('Semicolon', ';', 1, 'a', ':'), ab ? f('Quote', '~', 1, 'a', '^') : f('Quote', "'", 1, 'a', '"')], 0, z(2), 3);
  if (ab) { poe([f('Backslash', ']', 1, 'a', '}')], 12.75, z(2), 3); ks.push({ ...f('Enter', '↵', 1.25, 'd'), iso: true, x: 14.375, z: z(2) + .5, r: 3 }); }
  else poe([f('Enter', '↵', 2.25, 'd')], 12.75, z(2), 3);
  const baixo = [...letras('ZXCVBNM'), f('Comma', ',', 1, 'a', '<'), f('Period', '.', 1, 'a', '>'), ab ? f('Slash', ';', 1, 'a', ':') : f('Slash', '/', 1, 'a', '?')];
  if (ab) poe([f('ShiftLeft', '⇧', 1.25, 'm'), f('IntlBackslash', '\\', 1, 'a', '|'), ...baixo, ...(tkl ? [f('IntlRo', '/', 1, 'a', '?')] : []), f('ShiftRight', '⇧', 1.75, 'm')], 0, z(3), 4);
  else poe([f('ShiftLeft', '⇧', 2.25, 'm'), ...baixo, f('ShiftRight', '⇧', tkl ? 2.75 : 1.75, 'm')], 0, z(3), 4);
  const mods = [f('ControlLeft', 'Ctrl', 1.25, 'm'), f('MetaLeft', '◆', 1.25, 'm'), f('AltLeft', 'Alt', 1.25, 'm'), f('Space', '', 6.25, 'a')];
  if (tkl) {
    poe([...mods, f('AltRight', ab ? 'AltGr' : 'Alt', 1.25, 'm'), f('MetaRight', '◆', 1.25, 'm'), f('ContextMenu', 'Fn', 1.25, 'm'), f('ControlRight', 'Ctrl', 1.25, 'm')], 0, z(4), 5);
    poe([f('Insert', 'Ins', 1, 'm'), f('Home', 'Home', 1, 'm'), f('PageUp', 'PgUp', 1, 'm')], 15.25, z(0), 1);
    poe([f('Delete', 'Del', 1, 'm'), f('End', 'End', 1, 'm'), f('PageDown', 'PgDn', 1, 'm')], 15.25, z(1), 2);
    poe([f('ArrowUp', '▲', 1, 'd')], 16.25, z(3), 4);
    poe([f('ArrowLeft', '◀', 1, 'd'), f('ArrowDown', '▼', 1, 'd'), f('ArrowRight', '▶', 1, 'd')], 15.25, z(4), 5);
  } else {
    poe([...mods, f('AltRight', ab ? 'AltGr' : 'Alt', 1, 'm'), ab ? f('IntlRo', '/', 1, 'm', '?') : f('ContextMenu', 'Fn', 1, 'm'), f('ControlRight', ab ? 'Fn' : 'Ctrl', 1, 'm'),
      f('ArrowLeft', '◀', 1, 'd'), f('ArrowDown', '▼', 1, 'd'), f('ArrowRight', '▶', 1, 'd')], 0, z(4), 5);
    poe([f('ArrowUp', '▲', 1, 'd')], 14, z(3), 4);
    (tem ? [f('Home', 'Home', 1, 'm'), f('PageUp', 'PgUp', 1, 'm'), f('PageDown', 'PgDn', 1, 'm'), f('End', 'End', 1, 'm')]
      : [f('Delete', 'Del', 1, 'm'), f('PageUp', 'PgUp', 1, 'm'), f('PageDown', 'PgDn', 1, 'm'), f('End', 'End', 1, 'm')]).forEach((k, i) => poe([k], 15, z(i), i + 1));
  }
  return { teclas: ks, w: larg, h: topo + 5, giro: giro && tem ? { x: larg - .5, z: .5 } : null };
}

// ---------- catálogo (loja e peças fictícias; preços em reais) ----------
export const CORES_TECLAS = {
  arara: { n: 'Arara', fundo: '#f2b632', a: '#f1ece0', la: '#2c3f8f', m: '#f2b632', lm: '#3a2a10', d: '#e8503a', ld: '#fff4ea', caixa: '#2c3f8f' },
  pitanga: { n: 'Pitanga', fundo: '#f3917a', a: '#f8ecdb', la: '#a8241c', m: '#dd4030', lm: '#ffe9d6', d: '#2f7d4f', ld: '#eaf7d8', caixa: '#f0e4d2' },
  mare: { n: 'Maré', fundo: '#2a98a3', a: '#e9f1f0', la: '#0f4c5c', m: '#1b7f8c', lm: '#e3fbff', d: '#ffb238', ld: '#4a2c00', caixa: '#dfe3e4' },
  jabuticaba: { n: 'Jabuticaba', fundo: '#6b4fb0', a: '#352850', la: '#e0d2ff', m: '#4d3880', lm: '#e9dfff', d: '#c6f05a', ld: '#2b2140', caixa: '#2a2036' },
  ipe: { n: 'Ipê', fundo: '#8a5cc4', a: '#fff3cf', la: '#5a3d00', m: '#f5b81c', lm: '#4a3200', d: '#6b3fa0', ld: '#f6ecff', caixa: '#6b3fa0' },
  algodao: { n: 'Algodão-doce', fundo: '#ffb9cb', a: '#fbf7f5', la: '#d94a76', m: '#bcd8f7', lm: '#2c4d80', d: '#ff9db6', ld: '#6d1a36', caixa: '#f6d3dc' },
  grafite: { n: 'Grafite', fundo: '#8b919c', a: '#44474f', la: '#eceef2', m: '#2a2c32', lm: '#ced2da', d: '#ff7a3d', ld: '#2a1206', caixa: '#7d828c' },
};
export const SWITCHES = {
  garoa: { n: 'Garoa', tipo: 'Linear', d: 'Desce liso, do começo ao fim. Bom para jogar.', forca: 45, som: 2, preco: 2.4, haste: '#e8503a', base: '#26262b', tampa: '#d8dbe2' },
  cascalho: { n: 'Cascalho', tipo: 'Tátil', d: 'Um degrau no meio avisa que a tecla valeu.', forca: 55, som: 3, preco: 2.9, haste: '#8a5a34', base: '#ece5d8', tampa: '#f6efe2' },
  estalo: { n: 'Estalo', tipo: 'Clique', d: 'Tátil com um clique bem audível.', forca: 60, som: 5, preco: 2.2, haste: '#2f7fe0', base: '#1f2a44', tampa: '#cfe0f6' },
  veludo: { n: 'Veludo', tipo: 'Silencioso', d: 'Linear com batente de borracha. Não acorda ninguém.', forca: 45, som: 1, preco: 3.6, haste: '#f3a7bd', base: '#4a3b52', tampa: '#efe6f2' },
  ima: { n: 'Ímã', tipo: 'Magnético', d: 'Você escolhe a que altura a tecla dispara, de 0,2 a 3,8 mm.', forca: 38, som: 2, preco: 5.9, haste: '#c6f05a', base: '#17171a', tampa: '#5b5f69' },
};

export const TAMANHOS = {
  65: { n: '65%', d: 'Só o essencial, com setas. Cabe em mesa pequena.', preco: 389, cm: 33 },
  75: { n: '75%', d: 'Com a fileira F1 a F12, sem ocupar muito mais.', preco: 459, cm: 33 },
  tkl: { n: 'TKL', d: 'Completo, só sem o bloco de números.', preco: 519, cm: 37 },
};
export const PADROES = { abnt2: { n: 'ABNT2', d: 'Com Ç e Enter grande', preco: 25 }, ansi: { n: 'ANSI', d: 'Padrão americano, sem Ç', preco: 0 } };
export const MATERIAIS = {
  aluminio: { n: 'Alumínio', d: 'Jateado e anodizado, frio ao toque.', preco: 420, cores: { '#2c3f8f': 'Azul', '#f0e4d2': 'Creme', '#dfe3e4': 'Prata', '#7d828c': 'Chumbo', '#24262c': 'Preto', '#6b3fa0': 'Roxo', '#f6d3dc': 'Rosa', '#d8452f': 'Vermelho', '#1f6f5c': 'Verde', '#f2b632': 'Amarelo' }, livre: true },
  policarbonato: { n: 'Policarbonato', d: 'Translúcido e fosco: a luz atravessa.', preco: 190, cores: { '#e6eef2': 'Gelo', '#b9dced': 'Céu', '#f3b9cd': 'Chiclete', '#cbb8f0': 'Lilás', '#f7cf8a': 'Mel', '#6d737d': 'Fumê' } },
  madeira: { n: 'Madeira', d: 'Bloco maciço, com veio diferente em cada um.', preco: 560, cores: { nogueira: 'Nogueira', freijo: 'Freijó', imbuia: 'Imbuia' }, amostra: { nogueira: '#7a4a2a', freijo: '#c0905a', imbuia: '#46291a' } },
};
export const LINHAS = { quina: { n: 'Quina', d: 'Borda chanfrada', preco: 0 }, seixo: { n: 'Seixo', d: 'Borda arredondada', preco: 40 } };
export const FILETES = { '#d8a24a': 'Dourado', '#dfe2e6': 'Prateado', '#1c1d22': 'Preto', '#e8503a': 'Coral', '#c6f05a': 'Lima' };
export const PERFIS = { cereja: { n: 'Cereja', d: 'Altura média, cada fileira com um ângulo.', preco: 180 }, seixo: { n: 'Seixo', d: 'Baixas e iguais, bem arredondadas.', preco: 160 }, torre: { n: 'Torre', d: 'Altas e côncavas, como as de máquina antiga.', preco: 260 } };
export const PLACAS = { fibra: { n: 'Fibra de vidro', d: 'grave e abafado', preco: 0 }, poli: { n: 'Policarbonato', d: 'macio e redondo', preco: 20 }, aluminio: { n: 'Alumínio', d: 'claro e firme', preco: 40 }, latao: { n: 'Latão', d: 'agudo e seco', preco: 110 } };
export const CHAPAS = { nenhuma: { n: 'Sem chapa', d: 'Costas lisas', preco: 0 }, inox: { n: 'Aço inox', d: '570 g a mais', preco: 90 }, latao: { n: 'Latão polido', d: '620 g a mais', preco: 140 }, titanio: { n: 'Titânio colorido', d: '330 g a mais', preco: 210 } };
export const BOTOES = { nenhum: { n: 'Sem botão', d: 'Uma tecla no lugar', preco: 0 }, liso: { n: 'Liso', d: 'Borda arredondada', preco: 65 }, recartilhado: { n: 'Recartilhado', d: 'Riscos finos, não escorrega', preco: 65 }, canelado: { n: 'Canelado', d: 'Sulcos largos, de amplificador', preco: 65 } };
export const METAIS_BOTAO = { latao: { n: 'Latão', c: '#d9a94a', preco: 30 }, prata: { n: 'Prata', c: '#ccd0d6', preco: 0 }, preto: { n: 'Preto', c: '#26282e', preco: 0 } };
export const CABOS = { espiral: { n: 'Espiral', d: 'Com conector de aviador, solta com um giro.', preco: 139 }, reto: { n: 'Reto', d: 'Trançado, 1,8 m.', preco: 49 }, semfio: { n: 'Sem fio', d: 'Bluetooth e bateria para 3 semanas.', preco: 180 } };
export const LUZES = { nao: 'Sem luz', '#ff5a7a': 'Coral', '#ffb03a': 'Âmbar', '#7dff9a': 'Verde', '#4fc3ff': 'Azul', '#b07cff': 'Violeta', '#ffffff': 'Branca' };
export const PRECO_LUZ = 85, PRECO_PINTADA = 6;

// ---------- montagens prontas ----------
const base = { tam: '75', padrao: 'abnt2', linha: 'quina', material: 'aluminio', cor: '#2c3f8f', filete: '#d8a24a', conj: 'arara', ca: null, cm: null, cd: null, pint: {}, perfil: 'cereja', sw: 'garoa', botao: 'recartilhado', metal: 'latao', placa: 'aluminio', peso: 'latao', cabo: 'espiral', ccabo: '#e8503a', luz: 'nao' };
export const PRONTAS = {
  arara: { ...base },
  pitanga: { ...base, conj: 'pitanga', tam: '65', linha: 'seixo', material: 'madeira', cor: 'nogueira', sw: 'cascalho', botao: 'nenhum', placa: 'fibra', cabo: 'reto', ccabo: '#2f7d4f' },
  mare: { ...base, conj: 'mare', cor: '#dfe3e4', filete: '#dfe2e6', tam: 'tkl', sw: 'veludo', botao: 'liso', metal: 'prata', peso: 'inox', ccabo: '#1b7f8c' },
  jabuticaba: { ...base, conj: 'jabuticaba', material: 'policarbonato', cor: '#cbb8f0', filete: '#c6f05a', perfil: 'seixo', sw: 'ima', botao: 'canelado', metal: 'preto', placa: 'poli', peso: 'nenhuma', cabo: 'espiral', ccabo: '#c6f05a', luz: '#b07cff' },
  ipe: { ...base, conj: 'ipe', cor: '#6b3fa0', padrao: 'ansi', perfil: 'torre', sw: 'estalo', placa: 'latao', ccabo: '#f5b81c' },
  algodao: { ...base, conj: 'algodao', tam: '65', linha: 'seixo', cor: '#f6d3dc', filete: '#dfe2e6', perfil: 'seixo', sw: 'veludo', botao: 'nenhum', placa: 'fibra', peso: 'titanio', cabo: 'espiral', ccabo: '#bcd8f7' },
  grafite: { ...base, conj: 'grafite', cor: '#7d828c', filete: '#1c1d22', sw: 'cascalho', metal: 'preto', peso: 'inox', cabo: 'semfio' },
};

// ---------- regras de combinação ----------
export const REGRAS = [
  { id: 'botao65', vale: e => e.tam === '65' && e.botao !== 'nenhum', motivo: 'O botão giratório fica na fileira F1 a F12, e o 65% não tem essa fileira.',
    arruma: k => k === 'tam' ? [{ botao: 'nenhum' }, 'Usar o 65% e tirar o botão'] : [{ tam: '75' }, 'Colocar o botão e passar para o 75%'] },
  { id: 'torreAbnt', vale: e => e.padrao === 'abnt2' && e.perfil === 'torre', motivo: 'O jogo de teclas Torre não é feito com Ç nem com o Enter grande do ABNT2.',
    arruma: k => k === 'perfil' ? [{ padrao: 'ansi' }, 'Usar Torre e passar para ANSI'] : [{ perfil: 'cereja' }, 'Usar ABNT2 e passar para Cereja'] },
  { id: 'imaSemFio', vale: e => e.sw === 'ima' && e.cabo === 'semfio', motivo: 'O switch Ímã lê a posição da tecla o tempo todo e acabaria com a bateria em um dia.',
    arruma: k => k === 'sw' ? [{ cabo: 'reto' }, 'Usar Ímã e trocar por cabo reto'] : [{ sw: 'garoa' }, 'Ficar sem fio e trocar para o Garoa'] },
  { id: 'chapaPoli', vale: e => e.material === 'policarbonato' && e.peso !== 'nenhuma', motivo: 'A chapa de trás é parafusada, e o aperto do parafuso racha o policarbonato.',
    arruma: k => k === 'material' ? [{ peso: 'nenhuma' }, 'Usar policarbonato e tirar a chapa'] : [{ material: 'aluminio', cor: '#dfe3e4' }, 'Colocar a chapa e passar para alumínio prata'] },
];
/** aplica uma mudança; se ela criar conflito, devolve o motivo e o estado já corrigido */
export function mudar(e, m) {
  const novo = { ...e, ...m };
  if (m.material && m.material !== e.material && !m.cor) novo.cor = Object.keys(MATERIAIS[m.material].cores)[0];
  const k = Object.keys(m), c = REGRAS.filter(r => r.vale(novo) && !r.vale(e)); if (!c.length) return { novo };
  const ch = k.find(q => ['tam', 'botao', 'padrao', 'perfil', 'sw', 'cabo', 'material', 'peso'].includes(q)); let corr = { ...novo }; const txt = [];
  for (const r of c) { const [a, t] = r.arruma(ch); corr = { ...corr, ...a }; txt.push(t); }
  for (const r of REGRAS) if (r.vale(corr)) corr = { ...corr, ...r.arruma(ch)[0] };
  return { novo, conflito: { motivo: c.map(r => r.motivo).join(' '), corrigido: corr, acao: txt.join('. ') } };
}
/** um teclado que já existe combina com esta opção? */
export const bloqueia = (e, m) => mudar(e, m).conflito?.motivo;

// ---------- preço ----------
export const nTeclas = e => layout(e.tam, e.padrao, e.botao !== 'nenhum').teclas.length;
export function preco(e) {
  const n = nTeclas(e), M = MATERIAIS[e.material], S = SWITCHES[e.sw], it = [], poe = (parte, nome, detalhe, valor) => it.push({ parte, nome, detalhe, valor: Math.round(valor * 100) / 100 });
  const pintadas = layout(e.tam, e.padrao, e.botao !== 'nenhum').teclas.filter(k => e.pint[k.c]).length;
  poe('tamanho', 'Kit ' + TAMANHOS[e.tam].n, 'circuito, montagem e teste', TAMANHOS[e.tam].preco);
  poe('gabinete', 'Gabinete', `${M.n} ${(M.cores[e.cor] || 'na sua cor').toLowerCase()}, borda ${LINHAS[e.linha].n.toLowerCase()}`, M.preco + LINHAS[e.linha].preco);
  poe('switches', 'Switches ' + S.n, `${n} × R$ ${S.preco.toFixed(2).replace('.', ',')}`, n * S.preco);
  poe('teclas', 'Teclas ' + PERFIS[e.perfil].n, `${e.ca || e.cm || e.cd ? 'cores suas' : CORES_TECLAS[e.conj].n}${e.padrao === 'abnt2' ? ', com as do ABNT2 (R$ 25)' : ', ANSI'}`, PERFIS[e.perfil].preco + PADROES[e.padrao].preco);
  if (pintadas) poe('teclas', 'Teclas pintadas', `${pintadas} × R$ 6,00`, pintadas * PRECO_PINTADA);
  if (e.botao !== 'nenhum') poe('botao', 'Botão giratório', `${BOTOES[e.botao].n}, ${METAIS_BOTAO[e.metal].n.toLowerCase()}`, BOTOES[e.botao].preco + METAIS_BOTAO[e.metal].preco);
  poe('placa', 'Placa', PLACAS[e.placa].n, PLACAS[e.placa].preco);
  if (e.peso !== 'nenhuma') poe('chapa', 'Chapa de trás', CHAPAS[e.peso].n, CHAPAS[e.peso].preco);
  poe('cabo', e.cabo === 'semfio' ? 'Conexão sem fio' : 'Cabo', e.cabo === 'semfio' ? 'Bluetooth e bateria' : CABOS[e.cabo].n, CABOS[e.cabo].preco);
  if (e.luz !== 'nao') poe('luz', 'Luz', LUZES[e.luz] || 'cor sua', PRECO_LUZ);
  return { itens: it, total: Math.round(it.reduce((t, i) => t + i.valor * 100, 0)) / 100 };
}

// ---------- link da montagem ----------
const ids = { tam: ['65', '75', 'tkl'], padrao: ['abnt2', 'ansi'], linha: Object.keys(LINHAS), material: Object.keys(MATERIAIS), conj: Object.keys(CORES_TECLAS), perfil: Object.keys(PERFIS), sw: Object.keys(SWITCHES), botao: Object.keys(BOTOES), metal: Object.keys(METAIS_BOTAO), placa: Object.keys(PLACAS), peso: Object.keys(CHAPAS), cabo: Object.keys(CABOS) };
const CAMPOS = Object.keys(ids), CORES = ['cor', 'filete', 'ca', 'cm', 'cd', 'ccabo', 'luz'], HEX = /^#[0-9a-f]{6}$/;
export function codificar(e) {
  const L = layout(e.tam, e.padrao, e.botao !== 'nenhum').teclas;
  return ['1' + CAMPOS.map(c => ids[c].indexOf(e[c]).toString(36)).join(''), ...CORES.map(c => (e[c] || '').replace('#', '')), L.map((k, i) => e.pint[k.c] ? i.toString(36) + '-' + e.pint[k.c].slice(1) : '').filter(Boolean).join('_')].join('.');
}
/** devolve null se o link não for de uma montagem válida */
export function decodificar(t) {
  try {
    const p = t.split('.'); if (p.length !== CORES.length + 2 || p[0].length !== CAMPOS.length + 1 || p[0][0] !== '1') return null; const e = { pint: {} };
    CAMPOS.forEach((c, i) => { e[c] = ids[c][parseInt(p[0][i + 1], 36)]; }); if (CAMPOS.some(c => !e[c])) return null;
    CORES.forEach((c, i) => { const v = p[i + 1]; e[c] = !v ? null : /^[0-9a-f]{6}$/.test(v) ? '#' + v : v; });
    const M = MATERIAIS[e.material]; if (!(e.cor in M.cores) && !(M.livre && HEX.test(e.cor))) return null; if (!(e.filete in FILETES) || !HEX.test(e.ccabo) || !(e.luz in LUZES)) return null; if (['ca', 'cm', 'cd'].some(c => e[c] && !HEX.test(e[c]))) return null;
    const L = layout(e.tam, e.padrao, e.botao !== 'nenhum').teclas; for (const q of p.at(-1).split('_').filter(Boolean)) { const [i, h] = q.split('-'), k = L[parseInt(i, 36)]; if (!k || !HEX.test('#' + h)) return null; e.pint[k.c] = '#' + h; }
    return REGRAS.some(r => r.vale(e)) ? null : e;
  } catch { return null; }
}
export const lum = h => { const v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
export const escrita = h => lum(h) > .3 ? '#1d1a24' : '#fbf7ee';
export function coresDe(e) { const C = CORES_TECLAS[e.conj], r = {}; for (const g of 'amd') { r[g] = e['c' + g] || C[g]; r['l' + g] = e['c' + g] ? escrita(r[g]) : C['l' + g]; } return r; }
/** estado da loja -> o que o estúdio 3D entende */
export const para3D = e => ({ tam: e.tam, padrao: e.padrao, linha: e.linha, material: e.material, cor: e.cor, filete: e.filete, peso: e.peso === 'nenhuma' ? null : e.peso, placa: e.placa, sw: SWITCHES[e.sw], perfil: e.perfil, cores: coresDe(e), pintadas: e.pint, botao: e.botao === 'nenhum' ? null : { estilo: e.botao, metal: e.metal }, cabo: e.cabo === 'semfio' ? null : { tipo: e.cabo, cor: e.ccabo }, luz: e.luz === 'nao' ? null : e.luz });
