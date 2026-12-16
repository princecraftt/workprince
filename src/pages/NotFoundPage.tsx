import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

type Cell = 'X' | 'O' | null;

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function checkWinner(board: Cell[]): 'X' | 'O' | 'draw' | null {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  return board.every(Boolean) ? 'draw' : null;
}

function minimax(board: Cell[], isMax: boolean): number {
  const res = checkWinner(board);
  if (res === 'O') return 10;
  if (res === 'X') return -10;
  if (res === 'draw') return 0;

  let best = isMax ? -Infinity : Infinity;
  for (let i = 0; i < 9; i += 1) {
    if (board[i]) continue;
    board[i] = isMax ? 'O' : 'X';
    const score = minimax(board, !isMax);
    board[i] = null;
    best = isMax ? Math.max(best, score) : Math.min(best, score);
  }
  return best;
}

function pickBestMove(board: Cell[]): number {
  let bestScore = -Infinity;
  let move = -1;
  for (let i = 0; i < 9; i += 1) {
    if (board[i]) continue;
    board[i] = 'O';
    const score = minimax(board, false);
    board[i] = null;
    if (score > bestScore) {
      bestScore = score;
      move = i;
    }
  }
  return move;
}

export const NotFoundPage: React.FC = () => {
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null));
  const [princeScore, setPrinceScore] = useState(0);
  const [youScore, setYouScore] = useState(0);
  const [status, setStatus] = useState('your move.');
  const [result, setResult] = useState<'O' | 'draw' | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (result) {
      dialogRef.current?.showModal();
    }
  }, [result]);

  const handleCellClick = (idx: number) => {
    if (board[idx] || result) return;
    const next = [...board];
    next[idx] = 'X';
    const afterX = checkWinner(next);

    if (afterX) {
      setBoard(next);
      if (afterX === 'X') setYouScore((s) => s + 1);
      setResult(afterX === 'draw' ? 'draw' : 'O');
      setStatus('nice try.');
      return;
    }

    setBoard(next);
    setStatus("go on. i'll wait.");

    window.setTimeout(() => {
      const aiMove = pickBestMove([...next]);
      if (aiMove === -1) return;
      next[aiMove] = 'O';
      setBoard([...next]);

      const afterO = checkWinner(next);
      if (afterO === 'O') {
        setPrinceScore((s) => s + 1);
        setResult('O');
        setStatus('told you.');
      } else if (afterO === 'draw') {
        setResult('draw');
        setStatus('a draw. still counts as mine.');
      } else {
        setStatus('your move.');
      }
    }, 220);
  };

  const resetBoard = () => {
    dialogRef.current?.close();
    setBoard(Array(9).fill(null));
    setResult(null);
    setStatus('your move.');
  };

  return (
    <main id="content" className="ttt-page">
      <header style={{ textAlign: 'center', display: 'grid', gap: '0.4rem' }}>
        <h1 className="display" style={{ fontSize: 'clamp(1.7rem, 3.4vw, 2.8rem)', lineHeight: 0.96, color: 'var(--ink)' }}>
          YOU LOST THE PAGE.
          <br />
          YOU’LL LOSE THIS GAME, TOO.
        </h1>
        <p className="micro" aria-live="polite">
          PRINCE {princeScore} · YOU {youScore} · {status}
        </p>
      </header>

      <div className="ttt-stage">
        <span className="ttt-four" aria-hidden="true">4</span>

        <div className="ttt-board" role="grid" aria-label="Unbeatable Tic-Tac-Toe">
          {board.map((cell, idx) => (
            <button
              key={idx}
              type="button"
              className="ttt-cell"
              onClick={() => handleCellClick(idx)}
              aria-label={`Square ${idx + 1}${cell ? `: ${cell === 'X' ? 'Your X' : 'Prince heart'}` : ''}`}
              data-cursor={cell ? undefined : 'play'}
            >
              {!cell && (
                <svg className="ttt-ghost-x" viewBox="0 0 60 60" width="44" height="44" aria-hidden="true">
                  <line x1="14" y1="14" x2="46" y2="46" stroke="#1c1b1a" strokeWidth="5" strokeLinecap="round" />
                  <line x1="46" y1="14" x2="14" y2="46" stroke="#1c1b1a" strokeWidth="5" strokeLinecap="round" />
                </svg>
              )}

              {cell === 'X' && (
                <svg viewBox="0 0 60 60" width="46" height="46" aria-hidden="true">
                  <line className="ttt-x-stroke" x1="12" y1="12" x2="48" y2="48" stroke="#1c1b1a" strokeWidth="6" strokeLinecap="round" />
                  <line className="ttt-x-stroke" x1="48" y1="12" x2="12" y2="48" stroke="#1c1b1a" strokeWidth="6" strokeLinecap="round" />
                </svg>
              )}

              {cell === 'O' && (
                <svg className="ttt-heart-flip" viewBox="0 0 60 60" width="46" height="46" aria-hidden="true">
                  <path
                    d="M30 49 C30 49 10 35 10 21 C10 13 17 9 23 11 C27 12 29 16 30 18 C31 16 33 12 37 11 C43 9 50 13 50 21 C50 35 30 49 30 49 Z"
                    fill="#e33529"
                  />
                </svg>
              )}
            </button>
          ))}
        </div>

        <span className="ttt-four" aria-hidden="true">4</span>
      </div>

      <footer style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '2rem' }}>
        <button type="button" className="micro" style={{ color: 'var(--ink)' }} onClick={resetBoard}>
          [ LOSE AGAIN ]
        </button>
        <Link to="/" className="micro" style={{ color: 'var(--ink)' }}>
          [ TAKE ME HOME ]
        </Link>
      </footer>

      <dialog ref={dialogRef} className="ttt-brag" onClose={() => {}}>
        <div className="ttt-band-red">
          {result === 'draw' ? 'NOBODY BEATS PRINCE.' : 'PRINCE WINS AGAIN.'}
        </div>
        <div className="ttt-band-ink">UNDEFEATED ON THIS 404 PAGE</div>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button type="button" className="btn-cinnabar" onClick={resetBoard}>
            LOSE AGAIN
          </button>
          <Link to="/" className="btn-outline" onClick={() => dialogRef.current?.close()}>
            TAKE ME HOME
          </Link>
        </div>
      </dialog>
    </main>
  );
};
