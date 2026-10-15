export type Point = { x: number; y: number; z: number };

export const subtract = (a: Point, b: Point): Point => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });

export const length = (v: Point): number => Math.hypot(v.x, v.y, v.z);

export const distance = (a: Point, b: Point): number => length(subtract(a, b));

export const planarDistance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);

export function angleBetween(a: Point, b: Point): number {
  const magnitude = length(a) * length(b);
  if (magnitude === 0) return 0;
  const cosine = (a.x * b.x + a.y * b.y + a.z * b.z) / magnitude;
  return Math.acos(Math.min(1, Math.max(-1, cosine)));
}

export function centroid(points: readonly Point[]): Point {
  const total = points.reduce((sum, p) => ({ x: sum.x + p.x, y: sum.y + p.y, z: sum.z + p.z }), { x: 0, y: 0, z: 0 });
  const count = points.length || 1;
  return { x: total.x / count, y: total.y / count, z: total.z / count };
}

export const clamp = (value: number, min: number, max: number): number => Math.min(max, Math.max(min, value));

export function median(values: readonly number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1]! + sorted[middle]!) / 2 : sorted[middle]!;
}
