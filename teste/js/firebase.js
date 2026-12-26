/* Endereço do projeto no Firebase: o único lugar a mudar se o jogo trocar de projeto ou de conta.
 * São dados públicos, do app da Web, em Configurações do projeto. Quem protege o banco são as regras de acesso
 * (ferramentas/firebase-regras.json). Sem a apiKey, o botão de entrar com o Google não aparece. */
window.FIREBASE = {
  apiKey: 'AIzaSyCibYuUehYqP45A8D7ZGSPTvij7qyDTitw',
  authDomain: 'tcg-card-game-15315.firebaseapp.com',
  projectId: 'tcg-card-game-15315',
  databaseURL: 'https://tcg-card-game-15315-default-rtdb.firebaseio.com',
  appId: '1:923050684597:web:3f1ece14fecd7073e10efc',
};
