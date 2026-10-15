import type { BodyRegion } from '../../../../domain/recognition/body-region.model';
import type { MovementFamily } from '../../../../domain/recognition/movement.model';

const plural = (count: number, singular: string, pluralForm: string) => `${count} ${count === 1 ? singular : pluralForm}`;

export const REGION_NAMES: Record<BodyRegion, string> = {
  neutralSpace: 'espaço neutro',
  head: 'cabeça',
  neck: 'pescoço',
  trunk: 'tronco',
  hands: 'mãos',
  arms: 'braços',
  legs: 'pernas',
};

export const MOVEMENT_NAMES: Record<MovementFamily, string> = {
  still: 'parado',
  linear: 'reto',
  circular: 'circular',
  reversal: 'vai e volta',
  oscillation: 'repetido',
  contact: 'toque',
  approach: 'aproximação',
  separation: 'separação',
  handShapeChange: 'mudança dos dedos',
  wristRotation: 'giro do pulso',
};

export const TEXT = {
  appName: 'Sinais da Ciência',
  appTagline: 'Vire a carta e faça o sinal em Libras antes do tempo acabar.',
  back: 'Voltar',
  home: {
    play: 'Jogar',
    playHint: 'Desafio de sinais com a câmera',
    learn: 'Aprender os sinais',
    learnHint: 'Vídeos do Glossário Librateca',
    lab: 'Laboratório',
    labHint: 'Testar o reconhecimento',
  },
  camera: {
    loading: 'Ligando a câmera…',
    unavailable: 'Não foi possível usar a câmera. Confira a permissão do navegador.',
    peopleInView: (count: number) => (count === 0 ? 'Ninguém na câmera' : plural(count, 'pessoa na câmera', 'pessoas na câmera')),
    getReady: 'Prepare-se',
    signNow: 'Faça o sinal!',
  },
  hints: {
    hand: 'Mão',
    place: 'Local',
    movement: 'Movimento',
    source: (source: string) => `Fonte: ${source}`,
    unknownSource: 'Fonte não informada',
    variation: (position: number, total: number) => `Forma ${position} de ${total}`,
    playVideo: (word: string) => `Ver o sinal de ${word}`,
  },
  learn: {
    title: 'Aprender os sinais',
    intro: 'Veja cada sinal antes de jogar. Alguns termos têm mais de uma forma, e todas valem no jogo.',
    credits: 'Sinais do Glossário Librateca. Os vídeos são exibidos pelo YouTube e pertencem às fontes indicadas.',
    glossaryLink: 'Abrir o Glossário Librateca',
  },
  challenge: {
    title: 'Desafio de sinais',
    howManyPlayers: 'Quantas pessoas vão jogar?',
    positioning: 'Fiquem lado a lado, de frente para a câmera, com o rosto e as mãos aparecendo.',
    start: 'Começar',
    playerName: (position: number) => `Jogador ${position}`,
    cardCounter: (current: number, total: number) => `Carta ${current} de ${total}`,
    flipCard: 'Virar carta',
    signNow: 'Todos fazem o sinal!',
    resultsTitle: 'Este é o sinal',
    correct: 'Acertou',
    wrong: 'Errou',
    points: (points: number) => `+${points}`,
    streak: (streak: number) => `${streak} seguidos`,
    fixResult: 'Corrigir',
    nextCard: 'Próxima carta',
    seeResults: 'Ver resultado',
    score: (points: number) => plural(points, 'ponto', 'pontos'),
    bestStreak: (streak: number) => `Melhor sequência: ${streak}`,
    winner: (names: string) => `${names} venceu!`,
    tie: (names: string) => `Empate: ${names}!`,
    playAgain: 'Jogar de novo',
    starsLabel: (stars: number) => `${stars} de 3 estrelas`,
  },
  lab: {
    title: 'Laboratório',
    intro: 'Escolha um termo, faça o sinal e veja o que a câmera entendeu.',
    chooseTerm: 'Termo',
    analyze: 'Analisar sinal',
    expected: 'Esperado',
    detected: 'Detectado',
    handshapeScore: (percent: number) => `Melhor semelhança da mão: ${percent}%`,
    postureHeld: (heldMs: number, requiredMs: number) => `Mão mantida por ${Math.round(heldMs)} ms, de ${requiredMs} ms exigidos`,
    framesWithHands: (count: number) => plural(count, 'quadro com mãos', 'quadros com mãos'),
    performance: (fps: number, inferenceMs: number) =>
      `${fps.toFixed(0)} quadros por segundo · ${inferenceMs.toFixed(0)} ms por quadro`,
    nothing: 'nada',
    yes: 'sim',
    no: 'não',
  },
} as const;
