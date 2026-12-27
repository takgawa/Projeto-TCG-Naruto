/* Conversa do duelo online. Tela larga: coluna fixa à direita. Tela estreita: gaveta que abre pela direita.
 * O texto entra sempre por textContent, nunca como HTML. */
(function (raiz) {
'use strict';
const $ = s => document.querySelector(s), larga = matchMedia('(min-width:1240px)');
let rede = null, aberta = false, vistas = 0, mostradas = 0, some = null, pronto = false, pendentes = [];
const painel = () => $('#chat'), bt = () => $('#abreChat'), balao = () => $('#balao');

function montar() {
  painel().innerHTML = '<header><h2>Conversa</h2><small class="plateia"></small><button type="button" class="x" aria-label="Fechar conversa">×</button></header><div class="falas" role="log" aria-live="polite"></div><form><input name="fala" maxlength="200" autocomplete="off" placeholder="Escreva para a sala" aria-label="Mensagem"><button class="bt forte">Enviar</button></form>';
  // Os toques daqui não podem chegar ao jogo.
  ['click', 'pointerdown', 'submit', 'input'].forEach(t => [painel(), bt()].forEach(e => e.addEventListener(t, x => x.stopPropagation())));
  painel().querySelector('.x').onclick = () => alternar(false);
  bt().onclick = () => alternar(true);
  painel().querySelector('form').onsubmit = e => {
    e.preventDefault(); const i = e.target.fala, txt = i.value.trim(); if (!txt || !rede) return;
    i.value = ''; i.focus(); const p = { txt, falhou: false }, r = rede; pendentes.push(p); atualizar(true);
    r.falar(txt).catch(() => false).then(ok => { if (r !== rede) return; if (ok) { p.ok = true; } else p.falhou = true; atualizar(); });
  };
  painel().addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); alternar(false); } });
  if (raiz.visualViewport) ['resize', 'scroll'].forEach(t => visualViewport.addEventListener(t, ajustar));
  larga.addEventListener('change', () => { if (rede) alternar(larga.matches); });
}
// Com o teclado aberto, a gaveta usa só a parte visível da tela.
function ajustar() { const v = raiz.visualViewport, p = painel(); if (!v || larga.matches) { p.style.height = p.style.top = ''; return; } p.style.height = v.height + 'px'; p.style.top = v.offsetTop + 'px'; const f = p.querySelector('.falas'); if (f) f.scrollTop = f.scrollHeight; }

function alternar(sim, semFoco) {
  aberta = sim; painel().hidden = !sim; bt().hidden = sim; document.body.classList.toggle('com-chat', sim); balao().hidden = true;
  ajustar(); atualizar(true); if (sim && !semFoco && larga.matches) painel().querySelector('input').focus();
  if (!sim && !semFoco) bt().focus();
  dispatchEvent(new Event('resize'));
}
function atualizar(rola) {
  if (!rede) return;
  const l = rede.conversa(), f = painel().querySelector('.falas'), noFim = f.scrollHeight - f.scrollTop - f.clientHeight < 60;
  // Some a cópia provisória quando a mensagem gravada aparece na lista.
  pendentes = pendentes.filter(p => !(p.ok && l.some(m => m.meu && m.txt === p.txt)));
  const novas = l.slice(mostradas).filter(m => !m.meu); mostradas = l.length;
  f.replaceChildren(...(l.length || pendentes.length ? [] : [linha('Nenhuma mensagem ainda.', 'vazio')]),
    ...l.map(m => linha(m.txt, m.meu ? 'minha' : 'dele', m.meu ? '' : m.nome)), ...pendentes.map(p => linha(p.txt + (p.falhou ? ' (não enviada)' : ''), 'minha indo')));
  const pl = rede.plateia(); painel().querySelector('.plateia').textContent = pl ? `${pl} assistindo` : '';
  if (aberta) vistas = l.length;
  if (rola || noFim || novas.length) f.scrollTop = f.scrollHeight;
  const n = l.slice(vistas).filter(m => !m.meu).length, b = bt();
  b.textContent = n ? `Chat (${n})` : 'Chat'; b.classList.toggle('nova', n > 0);
  const c = $('.btChat'); if (c) { c.textContent = b.textContent; c.classList.toggle('nova', n > 0); }   // no celular o botão fica junto dos outros
  if (!aberta && novas.length && pronto) { const e = balao(); const u = novas[novas.length - 1]; e.textContent = `${u.nome}: ${u.txt}`; e.hidden = false; clearTimeout(some); some = setTimeout(() => { e.hidden = true; }, 6000); }
}
function linha(t, c, nome) { const p = document.createElement('p'); p.className = c; p.textContent = t; if (nome) { const b = document.createElement('b'); b.textContent = nome; p.prepend(b); } return p; }

raiz.CHAT = {
  abrir(r) { if (!painel().firstChild) montar(); rede = r; pendentes = []; mostradas = vistas = r.conversa().length; pronto = true; document.body.classList.add('online'); alternar(larga.matches, true); },
  fechar() { rede = null; pronto = false; aberta = false; clearTimeout(some); painel().hidden = bt().hidden = balao().hidden = true; document.body.classList.remove('com-chat', 'online'); },
  atualizar() { atualizar(); },
  mostrar() { alternar(true); },
};
})(window);
