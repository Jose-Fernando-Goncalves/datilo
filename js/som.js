// Dátilo: som das teclas, gerado na hora (nenhum arquivo de áudio). A placa muda o tom.
let ac, ruido;
const VOZ = { garoa: { g: 165, a: .5, c: 1500, r: .5 }, cascalho: { g: 190, a: .55, c: 2100, r: .6, degrau: .5 }, estalo: { g: 210, a: .45, c: 4200, r: .75, clique: 1 }, veludo: { g: 130, a: .28, c: 700, r: .2 }, ima: { g: 235, a: .42, c: 2700, r: .5 } };
const PLACA = { fibra: .84, poli: .93, aluminio: 1.08, latao: 1.24 };
export function tocar(sw, placa, larga, sobe) {
  try {
    ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    if (!ruido) { ruido = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const v = VOZ[sw], k = PLACA[placa] * (larga ? .78 : 1) * (.96 + Math.random() * .08), t = ac.currentTime + .002, vol = sobe ? .3 : 1, s = ac.createGain(); s.gain.value = .55 * vol; s.connect(ac.destination);
    const chiado = (q, f, Q, a, d, tipo = 'bandpass') => { const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = ruido; b.type = tipo; b.frequency.value = f; b.Q.value = Q; g.gain.setValueAtTime(a, q); g.gain.exponentialRampToValueAtTime(.0008, q + d); n.connect(b).connect(g).connect(s); n.start(q, Math.random() * .08); n.stop(q + d); };
    const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(v.g * k * (sobe ? 1.5 : 1.25), t); o.frequency.exponentialRampToValueAtTime(v.g * k * .8, t + .06); g.gain.setValueAtTime(v.a, t); g.gain.exponentialRampToValueAtTime(.0008, t + (larga ? .13 : .085)); o.connect(g).connect(s); o.start(t); o.stop(t + .15);
    chiado(t, v.c * k, 1.1, v.r, .035); chiado(t, 420 * k, 1.6, v.r * .9, .06);
    if (v.degrau && !sobe) chiado(t - .001 + .018, v.c * 1.5 * k, 2, v.degrau * .6, .02); if (v.clique) { chiado(t, 5200, 6, 1.5, .014); chiado(t + .009, 3900, 7, 1.1, .02); }
  } catch { /* sem áudio, a tecla só desce */ }
}
