import { useCallback, useEffect, useRef, useState } from 'react';
import { Direction, Tile, WIN_VALUE, canMove, finalize, initialTiles, slide, spawn } from './game';

const SLIDE_MS = 115;
const BEST_KEY = 'g2048x5:best';

interface State {
  tiles: Tile[];
  nextId: number;
  score: number;
  best: number;
  won: boolean;
  keepGoing: boolean;
  over: boolean;
  lastGain: number;
  gainKey: number;
}

interface Snapshot {
  tiles: Tile[];
  nextId: number;
  score: number;
  won: boolean;
}

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function freshState(best: number): State {
  const { tiles, nextId } = initialTiles();
  return { tiles, nextId, score: 0, best, won: false, keepGoing: false, over: false, lastGain: 0, gainKey: 0 };
}

export function useGame() {
  const [state, setState] = useState<State>(() => freshState(readBest()));
  const stateRef = useRef(state);
  const busy = useRef(false);
  const [prev, setPrev] = useState<Snapshot | null>(null);

  const commit = useCallback((s: State) => {
    stateRef.current = s;
    setState(s);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(BEST_KEY, String(state.best));
    } catch {
      /* sin almacenamiento disponible */
    }
  }, [state.best]);

  const move = useCallback(
    (dir: Direction) => {
      const s = stateRef.current;
      if (busy.current || s.over || (s.won && !s.keepGoing)) return;

      const res = slide(s.tiles, dir);
      if (!res.moved) return;

      busy.current = true;
      setPrev({
        tiles: s.tiles.map((t) => ({ ...t, isNew: false, isMerged: false })),
        nextId: s.nextId,
        score: s.score,
        won: s.won,
      });
      commit({ ...s, tiles: res.tiles });

      window.setTimeout(() => {
        const cur = stateRef.current;
        const merged = finalize(cur.tiles);
        const { tiles, nextId } = spawn(merged, cur.nextId);
        const score = cur.score + res.gained;
        commit({
          ...cur,
          tiles,
          nextId,
          score,
          best: Math.max(cur.best, score),
          won: cur.won || tiles.some((t) => t.value >= WIN_VALUE),
          over: !canMove(tiles),
          lastGain: res.gained,
          gainKey: cur.gainKey + (res.gained ? 1 : 0),
        });
        busy.current = false;
      }, SLIDE_MS);
    },
    [commit]
  );

  const undo = useCallback(() => {
    if (!prev || busy.current) return;
    const s = stateRef.current;
    commit({ ...s, tiles: prev.tiles, nextId: prev.nextId, score: prev.score, won: prev.won, over: false, lastGain: 0 });
    setPrev(null);
  }, [prev, commit]);

  const restart = useCallback(() => {
    busy.current = false;
    setPrev(null);
    commit(freshState(stateRef.current.best));
  }, [commit]);

  const keepGoing = useCallback(() => commit({ ...stateRef.current, keepGoing: true }), [commit]);

  return { state, move, undo, restart, keepGoing, canUndo: prev !== null };
}
