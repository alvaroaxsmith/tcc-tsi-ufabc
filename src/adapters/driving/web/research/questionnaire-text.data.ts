import type { QuestionnaireItemId } from '../../../../domain/research/questionnaire.model';

export const QUESTIONNAIRE_ITEMS_TEXT: Record<QuestionnaireItemId, string> = {
  sus01: 'Eu acho que gostaria de usar este jogo com frequência.',
  sus02: 'Eu achei o jogo desnecessariamente complexo.',
  sus03: 'Eu achei o jogo fácil de usar.',
  sus04: 'Eu acho que precisaria da ajuda de uma pessoa com conhecimentos técnicos para usar o jogo.',
  sus05: 'Eu achei que as várias funções do jogo estão bem integradas.',
  sus06: 'Eu achei que o jogo tem muitas inconsistências.',
  sus07: 'Eu imagino que a maioria das pessoas aprenderia a usar este jogo rapidamente.',
  sus08: 'Eu achei o jogo muito complicado de usar.',
  sus09: 'Eu me senti muito confiante usando o jogo.',
  sus10: 'Eu precisei aprender muitas coisas antes de conseguir usar o jogo.',
  fun: 'Eu me diverti jogando.',
  playAgain: 'Eu jogaria de novo.',
  perceivedLearning: 'Eu sinto que aprendi os sinais.',
  fairStars: 'As estrelas que o jogo deu aos meus sinais pareceram justas.',
  helped: 'O que mais ajudou você a aprender?',
  hindered: 'O que mais atrapalhou?',
};

export const AGREEMENT_LABELS = ['Discordo totalmente', 'Discordo', 'Neutro', 'Concordo', 'Concordo totalmente'];

export const QUESTIONNAIRE_TEXT = {
  title: 'Questionário',
  intro: 'Responda pensando nas sessões de jogo. Não há resposta certa.',
  optional: '(opcional)',
  submit: 'Enviar',
} as const;
