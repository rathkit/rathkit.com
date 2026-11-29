// Layout of the home page opening, in the units of its 360-wide SVG.

export interface Tile {
  x: number;
  y: number;
  w: 144;
  h: 58;
}

const COLUMNS = [28, 188];
const FIRST_ROW = 190;
const ROW_STEP = 74;

/** Two tiles a row under the mark, with a trunk and a short wire to each tile. */
export function layoutTiles(count: number): { tiles: Tile[]; wires: string[]; height: number } {
  const tiles = Array.from({ length: count }, (_, i): Tile => ({
    x: COLUMNS[i % 2]!, y: FIRST_ROW + ROW_STEP * Math.floor(i / 2), w: 144, h: 58,
  }));
  const rows = Math.ceil(count / 2);
  const middle = (tile: Tile) => tile.y + tile.h / 2;
  const stubs = tiles.map((t) => `M180 ${middle(t)}H${t.x < 180 ? t.x + t.w : t.x}`);
  return {
    tiles,
    wires: [`M180 156V${middle(tiles[count - 1]!)}`, ...stubs],
    height: FIRST_ROW + ROW_STEP * rows - 2,
  };
}

/** The crowded tree that falls away: scattered but the same on every build (Park-Miller). */
export function depNodes(count = 72, seed = 7): { x: number; y: number; delay: number }[] {
  let state = seed;
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647;
  const round = (n: number) => Math.round(n * 100) / 100;
  return Array.from({ length: count }, (_, i) => ({
    x: round(14 + (i % 9) * 41 + random() * 14),
    y: round(14 + Math.floor(i / 8.5) * 24 + random() * 12),
    delay: round(random() * 0.9),
  }));
}
