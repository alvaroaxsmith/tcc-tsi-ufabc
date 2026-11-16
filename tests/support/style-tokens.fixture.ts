import styles from '../../src/adapters/driving/web/shared/app.styles.css?raw';

const ROOT_BLOCK = /:root\s*\{([^}]*)\}/;
const COLOR_TOKEN = /--([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g;

export function declaredTokens(): Map<string, string> {
  const root = ROOT_BLOCK.exec(styles)?.[1] ?? '';
  return new Map([...root.matchAll(COLOR_TOKEN)].map(([, name, hex]) => [name!, hex!.toLowerCase()]));
}

type DrawingLike = { nodes: readonly NodeLike[] };
type NodeLike = { attributes: Record<string, string | number>; children?: readonly NodeLike[] };

const PAINTS = ['fill', 'stroke'];
const TOKEN_REFERENCE = /^var\(--([a-z0-9-]+)\)$/;

const allNodes = (nodes: readonly NodeLike[]): NodeLike[] => nodes.flatMap((node) => [node, ...allNodes(node.children ?? [])]);

export function undeclaredPaints(drawing: DrawingLike): string[] {
  const tokens = declaredTokens();
  return allNodes(drawing.nodes)
    .flatMap((node) => PAINTS.map((paint) => node.attributes[paint]).filter((value) => value !== undefined))
    .map(String)
    .filter((paint) => {
      if (paint === 'none' || paint === 'currentColor') return false;
      const token = TOKEN_REFERENCE.exec(paint)?.[1];
      return token === undefined || !tokens.has(token);
    });
}
