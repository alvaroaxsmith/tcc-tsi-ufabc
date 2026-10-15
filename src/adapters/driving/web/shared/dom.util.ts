type Child = Node | string | null | undefined | false;
type AttributeValue = string | number | boolean | undefined;

const isRenderable = (child: Child): child is Node | string => Boolean(child);

export function element<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attributes: Record<string, AttributeValue> = {},
  children: Child[] = [],
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) {
    if (value === undefined || value === false) continue;
    node.setAttribute(name, value === true ? '' : String(value));
  }
  node.append(...children.filter(isRenderable));
  return node;
}

export function button(
  label: Child[] | string,
  className: string,
  onClick: () => void,
  attributes: Record<string, AttributeValue> = {},
): HTMLButtonElement {
  const node = element('button', { type: 'button', class: className, ...attributes }, typeof label === 'string' ? [label] : label);
  node.addEventListener('click', onClick);
  return node;
}

export function replaceChildren(parent: Element, children: Child[]): void {
  parent.replaceChildren(...children.filter(isRenderable));
}
