'use client';

import React, { useMemo } from 'react';
import { Coord } from '@battleship/shared';

/**
 * OpponentBoard Component
 * Reference: OpponentBoard.tsx from SpringBoot version
 * Shows opponent's board with fog of war (only attacks and sunk ships visible)
 */

interface Ship {
  kind: string;
  length: number;
  cells?: Coord[];
}

interface OpponentBoardProps {
  attacksByMe: {
    hits: Coord[];
    misses: Coord[];
  };
  sunkShips: Ship[];
  onAttack: (target: Coord) => void;
  disabled: boolean;
}

const OpponentBoard: React.FC<OpponentBoardProps> = ({
  attacksByMe,
  sunkShips,
  onAttack,
  disabled,
}) => {
  const board = useMemo(() => {
    const grid: string[][] = Array(10)
      .fill(null)
      .map(() => Array(10).fill(''));

    // Mark hits
    if (attacksByMe?.hits) {
      attacksByMe.hits.forEach((hit) => {
        if (hit.r >= 0 && hit.r < 10 && hit.c >= 0 && hit.c < 10) {
          grid[hit.r][hit.c] = 'hit';
        }
      });
    }

    // Mark misses
    if (attacksByMe?.misses) {
      attacksByMe.misses.forEach((miss) => {
        if (miss.r >= 0 && miss.r < 10 && miss.c >= 0 && miss.c < 10) {
          grid[miss.r][miss.c] = 'miss';
        }
      });
    }

    return grid;
  }, [attacksByMe]);

  const handleCellClick = (r: number, c: number) => {
    if (disabled) return;
    
    // Allow re-attacking to verify if opponent moved ships
    onAttack({ r, c });
  };

  return (
    <div>
      <div className="board max-w-lg mx-auto">
        {board.map((row, r) => (
          <div key={r} className="board-row">
            {row.map((cell, c) => {
              const cellClass = `cell ${cell} ${!disabled ? 'attackable' : ''}`;
              const cellContent = cell === 'hit' ? '💥' : cell === 'miss' ? '💦' : '';

              return (
                <div
                  key={`${r}-${c}`}
                  className={cellClass}
                  onClick={() => handleCellClick(r, c)}
                  title={`[${r},${c}] ${cell || 'empty'} (click to ${cell ? 're-attack' : 'attack'})`}
                >
                  {cellContent}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Sunk Ships Display */}
      {sunkShips.length > 0 && (
        <div className="mt-6 bg-gray-100 p-4 rounded-lg">
          <h3 className="font-semibold text-lg mb-2">Enemy Ships Destroyed:</h3>
          <ul className="space-y-1">
            {sunkShips.map((ship, index) => (
              <li key={index} className="text-gray-700">
                🚢 {ship.kind.replace('_', ' ')} ({ship.length})
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default React.memo(OpponentBoard);


