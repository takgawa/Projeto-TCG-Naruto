/* Replay: rever uma partida do histórico na própria mesa, jogada por jogada. Só comanda; quem refaz a partida é o motor
 * (roteiro em js/historico.js) e quem desenha é js/tela.js.
 * Computador: lista de jogadas e controles em uma coluna à direita. Celular: controles na faixa do meio, lista em uma gaveta. */
window.REPLAY = function (T) {
'use strict';
const $ = s => document.querySelector(s), VELS = [1, 2, 4], RITMO = 1000, CALMO = 450;
const limpo = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
let P = null, R = null, k = 0, lado = 0, vel = 1, tocando = false, vez = 0, andando = Promise.resolve(), turnos = [], calmas = new Set();
const gaveta = document.createElement('aside'); gaveta.id = 'replay'; gaveta.hidden = true; gaveta.setAttribute('aria-label', 'Jogadas da partida'); document.body.append(gaveta);
const larga = matchMedia('(orientation:landscape) and (min-width:1240px)');

// ---------- desenho ----------
const DES = { turnoAntes: '<path d="M5 5v14M19 5l-10 7 10 7z"/>', antes: '<path d="M16 5l-9 7 9 7z"/>', tocar: '<path d="M7 4.5l12 7.5-12 7.5z"/>', pausar: '<path d="M8 5v14M16 5v14" stroke-width="4"/>', depois: '<path d="M8 5l9 7-9 7z"/>', turnoDepois: '<path d="M19 5v14M5 5l10 7-10 7z"/>', lista: '<path d="M4 6h16M4 12h16M4 18h10"/>' };
const bt = (f, nome, off, cl) => `<button type="button" class="bt ${cl || ''}" data-rp="${f}" aria-label="${nome}" title="${nome}" ${off ? 'disabled' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${DES[f] || DES.tocar}</svg></button>`;
const fim = () => R.passos.length;
function controles() {
  if (!P) return '';
  return `<div class="ctlR" role="group" aria-label="Controles do replay">${bt('turnoAntes', 'Turno anterior', !k)}${bt('antes', 'Jogada anterior', !k)}${tocando ? bt('pausar', 'Pausar', false, 'forte') : bt('tocar', k >= fim() ? 'Ver de novo' : 'Tocar', !fim(), 'forte')}${bt('depois', 'Próxima jogada', k >= fim())}${bt('turnoDepois', 'Próximo turno', k >= fim())}<button type="button" class="bt velR" data-rp="vel" aria-label="Velocidade: ${vel} vez${vel > 1 ? 'es' : ''}">${vel}x</button><button type="button" class="bt abreR" data-rp="lista" aria-label="Lista de jogadas"><svg viewBox="0 0 24 24" aria-hidden="true">${DES.lista}</svg><span>Jogadas</span></button></div>`;
}
function montar() {
  const nome = p => P.d[p].n;
  gaveta.innerHTML = `<header><div><h2>${nome(P.l)} x ${nome(1 - P.l)}</h2><p>${HISTORICO.resultado(P)} · ${HISTORICO.quando(P.t)}</p></div><button type="button" class="x" data-rp="lista" aria-label="Fechar lista de jogadas">×</button></header>
  <ol class="jogadasR">${R.itens.map(i => i.turno ? `<li class="turnoR"><button type="button" data-rp="ir" data-k="${i.k}">${limpo(i.l[0])}</button></li>` : `<li><button type="button" class="${i.calmo ? 'calmaR' : ''} ${i.j === P.l ? 'minhaR' : 'deleR'}" data-rp="ir" data-k="${i.k}"><i>${i.k}</i><span>${i.l.map(limpo).join('<br>')}</span></button></li>`).join('')}
  ${R.parou ? `<li class="parouR"><p>${limpo(R.parou)}</p>${R.resto.length ? `<div>${R.resto.map(limpo).join('<br>')}</div>` : ''}</li>` : ''}</ol>
  <footer><label class="trilhoR"><span></span><input type="range" min="0" max="${fim()}" step="1" name="jogada" aria-label="Jogada"></label>${controles()}
  <div class="maisR"><button type="button" class="bt" data-rp="lado" aria-pressed="false">Ver a mão do rival</button><button type="button" class="bt" data-rp="baixar">Baixar partida</button><button type="button" class="bt" data-rp="sair">Sair do replay</button></div></footer>`;
}
function pintar() {
  if (!P) return;
  const foco = document.activeElement && document.activeElement.closest('.ctlR') && document.activeElement, onde = foco && (gaveta.contains(foco) ? '#replay' : '#mesa'), f = foco && foco.dataset.rp;
  document.querySelectorAll('.ctlR').forEach(e => { e.outerHTML = controles(); });
  if (foco) { const n = $(`${onde} .ctlR [data-rp="${f}"]:not(:disabled)`) || $(`${onde} .ctlR .forte`); if (n) n.focus({ preventScroll: true }); }
  gaveta.querySelector('.trilhoR span').textContent = `Jogada ${k} de ${fim()}`; gaveta.querySelector('input').value = k;
  const b = gaveta.querySelector('[data-rp=lado]'); b.setAttribute('aria-pressed', lado !== P.l); b.textContent = lado !== P.l ? 'Voltar para o seu lado' : 'Ver a mão do rival';
  // Acende todas as linhas da jogada à vista e deixa a primeira no alcance dos olhos.
  let alvo = null; gaveta.querySelectorAll('.jogadasR [data-k]').forEach(e => { const sim = +e.dataset.k === k && k > 0; e.classList.toggle('agoraR', sim); if (sim) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); if (sim && !alvo) alvo = e; });
  const l = gaveta.querySelector('.jogadasR'); if (!k) l.scrollTop = 0; else if (alvo) { const a = alvo.getBoundingClientRect(), c = l.getBoundingClientRect(); if (a.top < c.top + 40 || a.bottom > c.bottom - 60) l.scrollTop += a.top - c.top - c.height * .4; }
}
/* A frase da faixa do meio, para saber onde se está. */
const rotulo = () => P ? `Jogada ${k} de ${fim()}` : '';

// ---------- andar ----------
function ir(n) { vez++; k = Math.max(0, Math.min(fim(), n)); T.mesa(R.cfg, lado, R.passos.slice(0, k)); pintar(); }
const pausar = () => { if (tocando) { tocando = false; vez++; pintar(); } };
function um() { k++; pintar(); return andando = T.andar(R.passos[k - 1]); }
async function tocar() {
  if (tocando) return; if (k >= fim()) ir(0);
  tocando = true; const v = ++vez; pintar(); await andando;
  while (tocando && v === vez && k < fim()) {
    const espera = calmas.has(k + 1) ? CALMO : RITMO;
    await T.pausa((k ? espera : 1400) * .5); if (v !== vez) return;
    await um(); if (v !== vez) return; await T.pausa(espera * .5);
  }
  if (v === vez) { tocando = false; pintar(); }
}
const FAZ = {
  tocar, pausar,
  antes() { tocando = false; ir(k - 1); },
  depois() { const era = tocando || T.animando(); tocando = false; if (k >= fim()) return; if (era) ir(k + 1); else { vez++; um(); } },
  turnoAntes() { tocando = false; ir(turnos.filter(x => x < k).pop() || 0); },
  turnoDepois() { tocando = false; const n = turnos.find(x => x > k); ir(n === undefined ? fim() : n); },
  ir(b) { tocando = false; ir(+b.dataset.k); if (!larga.matches) gaveta.hidden = true; },
  vel() { vel = VELS[(VELS.indexOf(vel) + 1) % VELS.length]; pintar(); },
  lista() { gaveta.hidden = !gaveta.hidden; if (!gaveta.hidden) { pausar(); pintar(); } },
  lado() { tocando = false; lado = 1 - lado; ir(k); },
  baixar() { pausar(); T.baixar(P); },
  sair() { T.sair(); },
};
function toque(e) {
  if (!P) return; const b = e.target.closest && e.target.closest('[data-rp]');
  if (b) { e.stopPropagation(); if (!b.disabled) FAZ[b.dataset.rp](b); } else if (gaveta.contains(e.target)) e.stopPropagation(); else if (e.target.closest && e.target.closest('#mesa button')) pausar();   // olhar uma carta para o filme
}
document.addEventListener('click', toque, true);
gaveta.addEventListener('pointerdown', e => e.stopPropagation());
gaveta.addEventListener('input', e => { e.stopPropagation(); tocando = false; ir(+e.target.value); });
document.addEventListener('keydown', e => {
  if (!P || !$('#camada').hidden || e.ctrlKey || e.metaKey || e.altKey || e.target.matches && e.target.matches('input')) return;
  const f = { ArrowLeft: 'antes', ArrowRight: 'depois', ' ': tocando ? 'pausar' : 'tocar' }[e.key]; if (!f || e.key === ' ' && e.target.closest('button')) return;
  e.preventDefault(); FAZ[f]();
});
larga.addEventListener('change', () => { if (P) gaveta.hidden = !larga.matches; });
/* A velocidade vale também para as animações: o CSS e o navegador recebem o mesmo passo. */
function acelerar() {
  if (!P) return; if (vel > 1 && document.getAnimations) document.getAnimations().forEach(a => { if (a.playbackRate === 1) a.playbackRate = vel; });
  requestAnimationFrame(acelerar);
}

function abrir(p) {
  P = p; R = HISTORICO.roteiro(p); lado = p.l; k = 0; tocando = false; vez++;
  turnos = R.itens.filter(i => i.turno).map(i => i.k); calmas = new Set(R.itens.filter(i => i.calmo).map(i => i.k));
  document.body.classList.add('replay'); montar(); gaveta.hidden = !larga.matches;
  T.entrar(R.cfg, lado); ir(0); acelerar(); tocar();
}
function fechar() { if (!P) return; P = R = null; vez++; tocando = false; gaveta.hidden = true; gaveta.innerHTML = ''; document.body.classList.remove('replay'); }
return { abrir, fechar, controles, rotulo, get ligado() { return !!P; }, get vel() { return P ? vel : 1; }, get meu() { return P.l; } };
};
