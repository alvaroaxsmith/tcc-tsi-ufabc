export const VIDEO_CHECK_TEXT = {
  title: 'Conferir vídeos da recepção',
  intro: 'Confira se nenhum vídeo mostra o nome do termo. Ajuste os segundos em reception-video-starts.data.ts.',
  startsAt: (seconds: number) => `Começa em ${seconds.toLocaleString('pt-BR')} s`,
} as const;
