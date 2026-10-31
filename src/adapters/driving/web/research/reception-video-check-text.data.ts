export const VIDEO_CHECK_TEXT = {
  title: 'Conferir vídeos da recepção',
  intro: 'Confira se nenhum vídeo mostra o nome do termo. Ajuste o início e o fim de cada trecho em reception-sign-clips.data.ts.',
  window: (startSeconds: number, endSeconds: number) =>
    `Trecho de ${startSeconds.toLocaleString('pt-BR')} s a ${endSeconds.toLocaleString('pt-BR')} s`,
} as const;
