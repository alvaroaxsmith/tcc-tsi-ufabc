import type { ResearchStage } from '../../../../domain/research/research-journey.model';

export const STAGE_NAMES: Record<ResearchStage, string> = {
  pretest: 'Teste inicial',
  session1: 'Sessão de jogo 1',
  session2: 'Sessão de jogo 2',
  session3: 'Sessão de jogo 3',
  posttest: 'Teste final',
  retention: 'Teste de memória',
};

const dayAndMonth = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit' });
const hourAndMinute = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' });

export const RESEARCH_TEXT = {
  title: 'Pesquisa',
  invalidLink: 'Este link de pesquisa não é válido. Confira o endereço que você recebeu.',
  declined: 'Tudo bem. Nenhum dado foi registrado. Você pode jogar normalmente pela tela inicial.',
  ineligible:
    'Obrigado pelo interesse! Esta pesquisa é só para pessoas com 18 anos ou mais que ainda não sabem Libras. Nenhum dado foi registrado.',
  waiting: (stage: ResearchStage, availableAt: number) => {
    const date = new Date(availableAt);
    return `A próxima etapa, ${STAGE_NAMES[stage]}, abre em ${dayAndMonth.format(date)} às ${hourAndMinute.format(date)}.`;
  },
  finished: 'Você concluiu todas as etapas. Muito obrigado!',
  start: (stage: ResearchStage) => `Começar: ${STAGE_NAMES[stage]}`,
  reviewSigns: 'Rever os sinais',
  next: 'Próximo',
  progress: (position: number, total: number) => `${position} de ${total}`,
  production: {
    title: 'Fazer os sinais',
    intro: 'Veja a carta e faça o sinal dela em Libras. Se não souber, tente mesmo assim. O jogo não mostra se acertou.',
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
  backToResearch: 'Voltar para a pesquisa',
  consent: {
    title: 'Pesquisa: aprendizagem de sinais de ciências em Libras com um jogo',
    paragraphs: [
      'Esta pesquisa faz parte de um Trabalho de Conclusão de Curso da UFABC. Ela verifica se as pessoas aprendem sinais de ciências em Libras jogando o Sinais da Ciência.',
      'O que você vai fazer: um teste inicial, três sessões de jogo em dias diferentes, um teste final com um questionário e, 7 dias depois, um teste curto. Cada etapa leva cerca de 10 a 15 minutos.',
      'O que é registrado: suas respostas nos testes, as estrelas que o jogo deu aos seus sinais, quais vídeos você assistiu e suas respostas ao questionário, ligados só ao código do seu link. Não registramos nome, e-mail, imagem da câmera nem o endereço do seu aparelho. A câmera é processada só no seu celular.',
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
