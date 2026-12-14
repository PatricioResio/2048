import type { CSSProperties } from 'react';
import type { Tile as TileData } from '../game';

export default function Tile({ tile }: { tile: TileData }) {
  const digits = String(tile.value).length;
  const cls = [
    'tile',
    tile.value > 2048 ? 'vbig' : `v${tile.value}`,
    digits >= 3 ? `n${Math.min(digits, 5)}` : '',
    tile.isNew ? 'new' : '',
    tile.isMerged ? 'pop' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const style = { '--r': tile.row, '--c': tile.col } as CSSProperties;

  return (
    <div className={cls} style={style}>
      <div className="in">{tile.value}</div>
    </div>
  );
}
