const LINEAR_THRESHOLD = 0.04045;
const LUMINANCE_OFFSET = 0.05;
const CHANNEL_WEIGHTS = [0.2126, 0.7152, 0.0722] as const;

function linearChannel(value: number): number {
  const channel = value / 255;
  return channel <= LINEAR_THRESHOLD ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => linearChannel(parseInt(hex.slice(start, start + 2), 16)));
  return channels.reduce((sum, channel, index) => sum + channel * CHANNEL_WEIGHTS[index]!, 0);
}

export function contrastRatio(foregroundHex: string, backgroundHex: string): number {
  const [lighter, darker] = [relativeLuminance(foregroundHex), relativeLuminance(backgroundHex)].sort((a, b) => b - a);
  return (lighter! + LUMINANCE_OFFSET) / (darker! + LUMINANCE_OFFSET);
}
