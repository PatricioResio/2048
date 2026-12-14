# 2048 5×5

Juego tipo 2048 en un tablero de 5×5. React + TypeScript + Vite.

## Uso

```bash
npm install
npm run dev      # servidor de desarrollo (http://localhost:5173)
npm run build    # build de producción en /dist
npm run preview  # previsualiza el build
```

## Estructura

- `src/game.ts` – lógica pura (deslizar, fusionar, aparición de fichas, fin de juego)
- `src/useGame.ts` – hook con el estado, puntaje, mejor puntaje (localStorage) y deshacer
- `src/components/Board.tsx` – tablero, teclado y swipe
- `src/components/Tile.tsx` – ficha individual
- `src/styles.css` – estilos y animaciones

## Controles

Flechas o W A S D, o deslizar con el dedo / mouse.

## 📸 Capturas del juego

![Home](./docs/images/screenshot.png)
