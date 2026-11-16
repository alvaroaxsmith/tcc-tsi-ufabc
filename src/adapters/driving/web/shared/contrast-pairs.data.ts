export type ContrastPair = { foreground: string; background: string; minimum: 3 | 4.5; use: string };

const TEXT = 4.5;
const GRAPHIC = 3;
const PLAYERS = ['player-0', 'player-1', 'player-2', 'player-3', 'player-4', 'player-5', 'player-6', 'player-7'];

const text = (foreground: string, background: string, use: string): ContrastPair => ({ foreground, background, minimum: TEXT, use });
const graphic = (foreground: string, background: string, use: string): ContrastPair => ({ foreground, background, minimum: GRAPHIC, use });

export const CONTRAST_PAIRS: readonly ContrastPair[] = [
  text('ink', 'paper', 'body text'),
  text('ink', 'surface', 'text on cards'),
  text('ink-soft', 'paper', 'secondary text'),
  text('ink-soft', 'surface', 'secondary text on cards'),
  text('primary', 'paper', 'links and accents'),
  text('primary', 'surface', 'links and accents on cards'),
  text('primary-ink', 'primary', 'primary buttons'),
  text('primary', 'primary-soft', 'selected options'),
  text('primary-ink', 'success', 'people chip and correct badges'),
  text('success', 'paper', 'correct text'),
  text('success', 'success-soft', 'success messages'),
  text('primary-ink', 'danger', 'wrong badges'),
  text('danger', 'danger-soft', 'error messages'),
  text('danger', 'surface', 'error text on cards'),
  ...PLAYERS.flatMap((player) => [
    text('primary-ink', player, 'player badges'),
    text(player, 'surface', 'player names'),
    text(player, 'paper', 'player names on the page'),
  ]),
  graphic('focus-ring', 'paper', 'keyboard focus'),
  graphic('focus-ring', 'surface', 'keyboard focus on cards'),
  graphic('card-edge', 'paper', 'playing card edge'),
  graphic('control-border', 'surface', 'switch and option borders'),
  graphic('control-border', 'paper', 'back button border'),
  ...['success-soft', 'danger-soft', 'surface'].flatMap((background) => [
    graphic('star-on', background, 'earned star'),
    graphic('star-off', background, 'missing star'),
  ]),
];
