import type { ResearchStage } from '../../../../domain/research/research-journey.model';

export const STAGE_NAMES: Record<ResearchStage, string> = {
  pretest: 'Teste inicial',
  session: 'Partida',
  posttest: 'Teste final',
};

export const RESEARCH_TEXT = {
  title: 'Pesquisa',
  sessionPlayerName: 'Você',
  invalidLink: 'Este link de pesquisa não é válido. Confira o endereço que você recebeu.',
  declined: 'Tudo bem. Nenhum dado foi registrado. Você pode jogar normalmente pela tela inicial.',
  ineligible:
    'Obrigado pelo interesse! Esta pesquisa é só para pessoas com 18 anos ou mais que ainda não sabem Libras. Nenhum dado foi registrado.',
  finished: 'Você concluiu todas as etapas. Muito obrigado!',
  start: (stage: ResearchStage) => `Começar: ${STAGE_NAMES[stage]}`,
  next: 'Próximo',
  progress: (position: number, total: number) => `${position} de ${total}`,
  production: {
    title: 'Fazer os sinais',
    intro: (seconds: number) =>
      `Veja a carta e faça o sinal dela em Libras. Você tem ${seconds} segundos. Se não souber, tente mesmo assim. O jogo não mostra se acertou.`,
    signThis: 'Faça este sinal',
    record: 'Gravar sinal',
    recorded: 'Sinal registrado',
    skip: 'Pular esta parte',
  },
  reception: {
    title: 'Reconhecer os sinais',
    intro: 'Veja o vídeo e escolha o que o sinal significa. O jogo não mostra se acertou.',
    question: 'Qual é este sinal?',
  },
  consent: {
    title: 'Pesquisa: aprendizagem de sinais de ciências em Libras com um jogo',
    paragraphs: [
      'Esta pesquisa faz parte de um Trabalho de Conclusão de Curso da UFABC. Ela verifica se as pessoas aprendem sinais de ciências em Libras jogando o Sinais da Ciência.',
      'O que você vai fazer, numa única vez, em cerca de 15 minutos: um teste curto, uma partida do jogo, outro teste curto e um questionário.',
      'O que é registrado: suas respostas nos testes, as estrelas que o jogo deu aos seus sinais e suas respostas ao questionário, ligados só ao código do seu link. Não registramos nome, e-mail, imagem da câmera nem o endereço do seu aparelho. A câmera é processada só no seu celular.',
      'Sua participação é voluntária. Você pode parar a qualquer momento. Para desistir e apagar seus dados, ou para tirar dúvidas, fale com o pesquisador que enviou este link e informe o seu código. Os dados serão apagados depois da defesa do TCC.',
    ],
    yourCode: (code: string) => `Seu código: ${code}`,
    agree: 'Li e concordo em participar',
    adult: 'Tenho 18 anos ou mais',
    knowsLibras: 'Eu já sei Libras',
    continue: 'Continuar',
    decline: 'Não quero participar',
  },
} as const;
