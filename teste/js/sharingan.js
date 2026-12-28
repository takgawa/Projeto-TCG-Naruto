/* Leitura do Sharingan, do Sasuke: ao ativar, a íris se abre na frente dele, as três marcas surgem uma a uma e giram. Quando ela tira dano
   de um golpe, a íris volta, gira depressa e brilha. Só visual: não muda regra nenhuma. Sem a folha, a habilidade segue sem o olho.
   A folha imagens/efeitos/sharingan.webp tem 6 células de 400 px, em linha, com a íris no centro (raio 147): pupila, disco, uma, duas e
   três marcas, e a íris acesa. O giro é feito aqui, ponto a ponto. */
window.SHARINGAN = (() => {
'use strict';
const LADO = 400, RAIO = 147, PUPILA = 0, DISCO = 1, MARCAS = 2, COMPLETA = 4, ACESA = 5;
/* Ritmo ao ativar, em ms: o disco abre, as marcas entram, a íris gira, brilha e se fecha. */
const ABRE = 240, MARCA = 130, GIRA = 1050, BRILHA = 1130, FECHA = 1330, TOTAL = 1520, SEGUE = 1150;   // SEGUE: quando a partida continua
const T_LE = 760;                                                // ao evitar o dano; o número espera a íris sair (.lendo, em estilo.css)
const folha = new Image(); folha.src = 'imagens/efeitos/sharingan.webp?v=1';
const limita = v => Math.max(0, Math.min(1, v)), suave = v => { const k = limita(v); return k * k * (3 - 2 * k); }, salta = v => { const k = limita(v) - 1; return 1 + k * k * (2.4 * k + 1.4); };
function celula(x, i, c, r, alfa, giro = 0) {
  if (alfa <= 0 || r <= 0) return; const e = r / RAIO; x.save(); x.translate(c.x, c.y); x.rotate(giro); x.scale(e, e); x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, alfa); x.drawImage(folha, i * LADO, 0, LADO, LADO, -LADO / 2, -LADO / 2, LADO, LADO); x.restore();
}
function brilho(Q, c, r, a) { if (a <= 0) return; const x = Q.x; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.drawImage(Q.bola('#ff2a1a'), c.x - r, c.y - r, r * 2, r * 2); }
function fundo(Q, c, r, a) { if (a <= 0) return; const x = Q.x; x.globalCompositeOperation = 'source-over'; x.globalAlpha = Math.min(1, a); x.drawImage(Q.bola('#140206'), c.x - r, c.y - r, r * 2, r * 2); }
function anel(Q, c, r, a, larg) { if (a <= 0) return; const x = Q.x; x.globalCompositeOperation = 'lighter'; x.globalAlpha = Math.min(1, a); x.strokeStyle = '#ff5a3c'; x.lineWidth = larg; x.beginPath(); x.arc(c.x, c.y, r, 0, 7); x.stroke(); }

/* lugar(): onde a carta está agora; ela pode se mexer, e a mesa é refeita. */
function abrir(Q, T, lugar) {
  let c = T.centro(lugar());
  Q.correr(TOTAL, k => {
    const ms = k * TOTAL, l = lugar(); if (l) c = T.centro(l); const R = c.w * .62, some = suave((ms - FECHA) / (TOTAL - FECHA)), abre = salta(ms / ABRE), r = R * abre * (1 - some), v = limita((ms - 120) / (GIRA - 120)), giro = (1 - (1 - v) ** 2.4) * Math.PI * 4;
    fundo(Q, c, R * 1.75, .75 * suave(ms / ABRE) * (1 - some)); brilho(Q, c, R * 1.7, (.25 + .5 * suave((ms - GIRA + 60) / 120)) * suave(ms / ABRE) * (1 - some));
    celula(Q.x, DISCO, c, r, 1); if (ms < ABRE || some) celula(Q.x, PUPILA, c, R * Math.max(.6, 1 - some), some ? 1 - suave((some - .6) / .4) : 1);
    for (let i = 0; i < 3; i++) celula(Q.x, MARCAS + i, c, r, suave((ms - ABRE - i * MARCA) / 90), giro);
    celula(Q.x, ACESA, c, r, suave((ms - BRILHA + 60) / 90) * (1 - some), giro); const o = limita((ms - BRILHA) / 330); if (o) anel(Q, c, R * (1 + .75 * o), .8 * (1 - o), 5 * (1 - o) + 1);
  });
  return T.pausa(SEGUE);
}
function ler(Q, T, lugar) {
  let c = T.centro(lugar()); const s = c;
  return Q.correr(T_LE, k => {
    const ms = k * T_LE, l = lugar(); if (l) c = T.centro(l); const R = s.w * .62, some = suave((ms - 560) / 200), r = R * (.55 + .45 * salta(ms / 170)) * (1 + .1 * some), a = suave(ms / 80) * (1 - some), giro = (1 - (1 - limita(ms / 620)) ** 2.2) * Math.PI * 14 / 3;
    fundo(Q, c, R * 1.6, .5 * a); brilho(Q, c, R * 1.8, .75 * a); if (ms < 420) for (let i = 3; i; i--) celula(Q.x, COMPLETA, c, r, a * .16, giro - i * .16); celula(Q.x, COMPLETA, c, r, a * .92, giro); celula(Q.x, ACESA, c, r, a * (1 - suave((ms - 260) / 260)), giro);
    const o = limita((ms - 40) / 380); if (o) anel(Q, c, R * (1 + o), .9 * (1 - o), 7 * (1 - o) + 1);
  });
}
/* Depois de a mesa mudar. V: a foto de antes. Compara quem está com a Leitura ligada e procura o golpe que ela diminuiu. */
function contar(Q, T, V, novos) {
  const l = [];
  T.G.j.forEach((P, p) => P.frente.forEach((n, s) => {
    const era = n && V.j[p].frente.find(a => a && a.uid === n.uid), lugar = () => T.lugar(p, s); if (!era || !lugar()) return;
    if (n.leitura && !era.leitura) l.push(abrir(Q, T, lugar)); else if (era.leitura && !n.leitura && novos.some(e => e.t === 'dano' && e.p === p && e.slot === s && e.poupou)) { lugar().classList.add('lendo'); l.push(ler(Q, T, lugar)); }
  }));
  return Promise.all(l);
}
return { get pronta() { return folha.complete && folha.naturalWidth > 0; }, contar, celula, brilho, fundo, anel, COMPLETA, ACESA };   // js/copia-do-kakashi.js usa a mesma íris
})();
