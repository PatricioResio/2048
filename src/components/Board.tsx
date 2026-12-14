import { useEffect, useRef } from 'react';
import { Direction, SIZE, Tile as TileData } from '../game';
import Tile from './Tile';

interface Props {
  tiles: TileData[];
  won: boolean;
  over: boolean;
  onMove: (dir: Direction) => void;
  onKeepGoing: () => void;
  onRestart: () => void;
}

const KEYS: Record<string, Direction> = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  w: 'up', s: 'down', a: 'left', d: 'right',
};

export default function Board({ tiles, won, over, onMove, onKeepGoing, onRestart }: Props) {
  const boardRef = useRef<HTMLDivElement>(null);
  const onMoveRef = useRef(onMove);
  onMoveRef.current = onMove;

  // Teclado + swipe (mouse o táctil)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const dir = KEYS[e.key] ?? KEYS[e.key.toLowerCase()];
      if (dir) {
        e.preventDefault();
        onMoveRef.current(dir);
      }
    };

    let start: { x: number; y: number } | null = null;
    const board = boardRef.current!;
    const onDown = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('button')) return;
      start = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      start = null;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
      if (Math.abs(dx) > Math.abs(dy)) onMoveRef.current(dx > 0 ? 'right' : 'left');
      else onMoveRef.current(dy > 0 ? 'down' : 'up');
    };

    document.addEventListener('keydown', onKey);
    board.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    return () => {
      document.removeEventListener('keydown', onKey);
      board.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const showWin = won && !over;

  return (
    <div className="board" ref={boardRef}>
      <div className="grid">
        {Array.from({ length: SIZE * SIZE }, (_, i) => (
          <i key={i} />
        ))}
      </div>
      <div className="tiles">
        {tiles.map((t) => (
          <Tile key={t.id} tile={t} />
        ))}
      </div>
      {over && (
        <div className="msg on">
          <h2>Sin movimientos</h2>
          <button onClick={onRestart}>Intentar de nuevo</button>
        </div>
      )}
      {showWin && <WinMessage onKeepGoing={onKeepGoing} onRestart={onRestart} />}
    </div>
  );
}

function WinMessage({ onKeepGoing, onRestart }: Pick<Props, 'onKeepGoing' | 'onRestart'>) {
  return (
    <div className="msg on win">
      <h2>¡Llegaste a 2048!</h2>
      <div className="btns">
        <button onClick={onKeepGoing}>Seguir jugando</button>
        <button onClick={onRestart}>Nuevo juego</button>
      </div>
    </div>
  );
}
