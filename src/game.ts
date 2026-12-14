// Lógica pura del juego: sin React, fácil de testear.

export const SIZE = 5;
export const WIN_VALUE = 2048;

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface Tile {
  id: number;
  value: number;
  row: number;
  col: number;
  isNew?: boolean; // recién aparecida (animación de aparición)
  isMerged?: boolean; // resultado de una fusión (animación "pop")
  willMerge?: boolean; // va a duplicar su valor cuando termine el deslizamiento
  consumed?: boolean; // se desliza sobre otra y desaparece al terminar
}

const VECTORS: Record<Direction, [number, number]> = {
  up: [-1, 0],
  down: [1, 0],
  left: [0, -1],
  right: [0, 1],
};

const range = [...Array(SIZE).keys()];
const inBounds = (r: number, c: number) => r >= 0 && r < SIZE && c >= 0 && c < SIZE;

/**
 * Fase 1 del movimiento: calcula las nuevas posiciones.
 * Las fichas que se fusionan se deslizan hasta la posición de destino y quedan
 * marcadas (`consumed` / `willMerge`) para resolverlas en `finalize`.
 */
export function slide(tiles: Tile[], dir: Direction) {
  const [dr, dc] = VECTORS[dir];
  const next = tiles.map((t) => ({ ...t, isNew: false, isMerged: false }));
  const grid: (Tile | null)[][] = range.map(() => Array<Tile | null>(SIZE).fill(null));
  next.forEach((t) => (grid[t.row][t.col] = t));

  // Se recorre desde el borde hacia el que se mueve, para que las fichas más cercanas se muevan primero
  const rows = dr === 1 ? [...range].reverse() : range;
  const cols = dc === 1 ? [...range].reverse() : range;

  let moved = false;
  let gained = 0;

  for (const r of rows) {
    for (const c of cols) {
      const t = grid[r][c];
      if (!t) continue;

      let nr = r;
      let nc = c;
      while (inBounds(nr + dr, nc + dc) && !grid[nr + dr][nc + dc]) {
        nr += dr;
        nc += dc;
      }
      grid[r][c] = null;

      const other = inBounds(nr + dr, nc + dc) ? grid[nr + dr][nc + dc] : null;
      if (other && other.value === t.value && !other.willMerge) {
        other.willMerge = true;
        t.consumed = true;
        t.row = other.row;
        t.col = other.col;
        gained += t.value * 2;
        moved = true;
      } else {
        grid[nr][nc] = t;
        if (nr !== t.row || nc !== t.col) moved = true;
        t.row = nr;
        t.col = nc;
      }
    }
  }

  return { tiles: next, moved, gained };
}

/** Fase 2: elimina las fichas consumidas y duplica el valor de las fusionadas. */
export function finalize(tiles: Tile[]): Tile[] {
  return tiles
    .filter((t) => !t.consumed)
    .map((t) =>
      t.willMerge
        ? { ...t, value: t.value * 2, willMerge: false, isMerged: true }
        : { ...t, isNew: false, isMerged: false }
    );
}

/** Agrega una ficha (2 con 90%, 4 con 10%) en una celda vacía al azar. */
export function spawn(tiles: Tile[], nextId: number) {
  const used = new Set(tiles.map((t) => t.row * SIZE + t.col));
  const free = range.flatMap((r) => range.map((c) => r * SIZE + c)).filter((k) => !used.has(k));
  if (free.length === 0) return { tiles, nextId };
  const k = free[Math.floor(Math.random() * free.length)];
  const tile: Tile = {
    id: nextId,
    value: Math.random() < 0.9 ? 2 : 4,
    row: Math.floor(k / SIZE),
    col: k % SIZE,
    isNew: true,
  };
  return { tiles: [...tiles, tile], nextId: nextId + 1 };
}

export function canMove(tiles: Tile[]): boolean {
  if (tiles.length < SIZE * SIZE) return true;
  const values = new Map(tiles.map((t) => [t.row * SIZE + t.col, t.value]));
  return tiles.some((t) => {
    const right = t.col < SIZE - 1 && values.get(t.row * SIZE + t.col + 1) === t.value;
    const down = t.row < SIZE - 1 && values.get((t.row + 1) * SIZE + t.col) === t.value;
    return right || down;
  });
}

export function initialTiles() {
  const a = spawn([], 1);
  return spawn(a.tiles, a.nextId);
}
