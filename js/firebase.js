/* Endereço do projeto no Firebase: o único lugar a mudar se o jogo trocar de projeto ou de conta.
 * São dados públicos, do app da Web, em Configurações do projeto. Quem protege o banco são as regras de acesso
 * (ferramentas/firebase-regras.json). Sem a apiKey, o botão de entrar com o Google não aparece. */
window.FIREBASE = {
  apiKey: '',
  authDomain: 'duelo-de-vilas.firebaseapp.com',
  projectId: 'duelo-de-vilas',
  databaseURL: 'https://duelo-de-vilas-default-rtdb.firebaseio.com',
};
