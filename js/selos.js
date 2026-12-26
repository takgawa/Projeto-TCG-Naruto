/* Selos de mão que aparecem antes dos jutsus. Só visual: não muda regra nenhuma.
   Para incluir um selo novo (falta o javali): ponha imagens/selos/javali.webp (300x330, fundo transparente),
   acrescente javali: '亥' em SINAIS e use o nome dele nas sequências que quiser. */
window.SELOS = {
  SINAIS: { rato: '子', boi: '丑', tigre: '寅', lebre: '卯', dragao: '辰', serpente: '巳', cavalo: '午', carneiro: '未', macaco: '申', galo: '酉', cao: '戌' },
  /* Nome do jutsu: [símbolo, cor da faixa, cor do símbolo, selos na ordem].
     Custo até 2: 2 selos; 3 ou 4: 3 selos; 5 ou mais: 5 selos. Jutsu fora da lista sai sem selos. */
  JUTSUS: {
    'Grande Bola de Fogo': ['火', '#5e1a14', '#ffb02e', 'cavalo serpente tigre'],
    'Dragão de Fogo': ['火', '#5e1a14', '#ffb02e', 'serpente lebre cao dragao tigre'],
    'Amaterasu': ['火', '#2a0f3d', '#d08cf0', 'rato serpente carneiro'],
    'Clone Explosivo': ['忍', '#5e1a14', '#ffb02e', 'cao tigre'],
    'Lâmina Voadora': ['風', '#1f4a3c', '#d8f5ea', 'galo lebre'],
    'Lâmina de Vento': ['風', '#1f4a3c', '#d8f5ea', 'galo cao serpente'],
    'Esferas de Vácuo': ['風', '#1f4a3c', '#d8f5ea', 'lebre rato galo'],
    'Ondas de Vácuo em Série': ['風', '#1f4a3c', '#d8f5ea', 'macaco lebre rato cavalo galo'],
    'Rasenshuriken': ['風', '#173455', '#bfe6ff', 'carneiro macaco galo'],
    'Chidori': ['雷', '#173455', '#bfe6ff', 'boi lebre macaco'],
    'Raikiri': ['雷', '#173455', '#bfe6ff', 'macaco dragao boi'],
    'Rasengan': ['忍', '#173455', '#7fd4ff', 'carneiro galo'],
    'Treino de Clones': ['忍', '#173455', '#7fd4ff', 'carneiro tigre'],
    'Clone na Frente': ['忍', '#173455', '#7fd4ff', 'tigre carneiro'],
    'Jutsu de Substituição': ['替', '#3b2a1c', '#e9dcc0', 'carneiro cao'],
    'Jutsu da Sombra': ['影', '#1d1a2b', '#c9bfe6', 'cao galo rato'],
    'Casulo de Areia': ['砂', '#5a3d1c', '#f1ddb0', 'boi serpente'],
    'Muralha de Areia': ['砂', '#5a3d1c', '#f1ddb0', 'carneiro boi serpente'],
    'Pó de Ouro': ['金', '#5c430c', '#ffd24a', 'dragao cavalo boi'],
    'Jiongu': ['心', '#1d1a2b', '#c9bfe6', 'boi cao dragao rato serpente'],
    'Pele de Ferro': ['土', '#3b2a1c', '#e9dcc0', 'serpente boi carneiro'],
    '600 Bilhões de Selos': ['紙', '#5e1a14', '#ffb02e', 'tigre serpente cao dragao carneiro'],
    'Shuriken de Papel': ['紙', '#173455', '#e9dcc0', 'lebre galo'],
    'Desfazer em Papel': ['紙', '#173455', '#e9dcc0', 'carneiro lebre galo'],
    'Funeral de Ouro': ['金', '#5c430c', '#ffd24a', 'boi dragao macaco cavalo serpente'],
  },
};
