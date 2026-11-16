import styles from '../../src/adapters/driving/web/shared/app.styles.css?raw';

const ROOT_BLOCK = /:root\s*\{([^}]*)\}/;
const COLOR_TOKEN = /--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g;

export function declaredTokens(): Map<string, string> {
  const root = ROOT_BLOCK.exec(styles)?.[1] ?? '';
  return new Map([...root.matchAll(COLOR_TOKEN)].map(([, name, hex]) => [name!, hex!.toLowerCase()]));
}
