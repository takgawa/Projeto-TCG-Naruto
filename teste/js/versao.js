/* Versão de teste: o mesmo jogo, aberto em um endereço com /teste/. Na oficial, este arquivo não faz nada.
 * Carregar antes dos outros. O que fica separado da oficial:
 * - o que o navegador guarda (decks, sala, nível, efeitos), com "teste:" na frente do nome;
 * - as salas online, em js/rede.js: a oficial não entra em sala de teste, nem o contrário;
 * - o login na conta Google: entrar ou sair no teste não mexe no da oficial. Os decks da conta são os mesmos nas duas. */
(function (raiz) {
'use strict';
raiz.TESTE = /\/teste\//.test(location.pathname);
if (!raiz.TESTE) return;
const guarda = Storage.prototype;
for (const f of ['getItem', 'setItem', 'removeItem']) {
  const original = guarda[f];
  guarda[f] = function (k, ...v) { return original.call(this, this === raiz.localStorage ? 'teste:' + k : k, ...v); };
}
document.title += ' (teste)';
const manifesto = document.querySelector('link[rel=manifest]'), titulo = document.querySelector('meta[name=apple-mobile-web-app-title]');
if (manifesto) manifesto.href = 'manifesto-teste.webmanifest?v=1';
if (titulo) titulo.content = 'Duelo (teste)';
const estilo = document.createElement('style');
estilo.textContent = `#menu h1:first-child::after{content:"Versão de teste: as regras e as cartas podem mudar.";display:block;width:fit-content;margin-top:12px;padding:6px 10px;border-radius:6px;background:#ffcf5a;color:#2a1d00;font-size:.9rem;line-height:1.3;font-weight:700;letter-spacing:0}
#fitaTeste{position:fixed;left:0;top:50%;z-index:25;transform:translateY(-50%);writing-mode:vertical-rl;padding:7px 2px;border-radius:0 5px 5px 0;background:#ffcf5a;color:#2a1d00;font-size:.6rem;line-height:1;font-weight:800;letter-spacing:.08em;pointer-events:none}`;
document.head.append(estilo);
addEventListener('DOMContentLoaded', () => { const fita = document.createElement('div'); fita.id = 'fitaTeste'; fita.textContent = 'TESTE'; document.body.append(fita); });
})(window);
