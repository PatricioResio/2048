import Board from "./components/Board";
import { useGame } from "./useGame";

export default function App() {
  const { state, move, undo, restart, keepGoing, canUndo } = useGame();
  const showWin = state.won && !state.keepGoing;

  return (
    <main>
      <div className="top">
        <h1>2048</h1>
        <div className="scores">
          <div className="box">
            <small>Puntos</small>
            <b>{state.score}</b>
            {state.lastGain > 0 && (
              <span className="add" key={state.gainKey}>
                +{state.lastGain}
              </span>
            )}
          </div>
          <div className="box">
            <small>Mejor</small>
            <b>{state.best}</b>
          </div>
        </div>
      </div>

      <div className="bar">
        <p>
          Uní fichas iguales y llegá a <b>2048</b>.
        </p>
        <div className="btns">
          <button onClick={undo} disabled={!canUndo}>
            Deshacer
          </button>
          <button onClick={restart}>Nuevo juego</button>
        </div>
      </div>

      <Board
        tiles={state.tiles}
        won={showWin}
        over={state.over}
        onMove={move}
        onKeepGoing={keepGoing}
        onRestart={restart}
      />

      <p className="help">
        <b>Cómo se juega:</b> usá las flechas (o W A S D) o deslizá el dedo.
        Todas las fichas se mueven hacia ese lado y, cuando dos con el mismo
        número chocan, se fusionan en una sola con la suma.
      </p>
    </main>
  );
}
