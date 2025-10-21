'use client';

import React, { useMemo, useState, useCallback } from 'react';
import { Coord } from '@battleship/shared';

/**
 * MyBoard Component
 * Reference: MyBoard.tsx from SpringBoot version
 * Shows player's own board with ships, hits, and drag-to-move functionality
 */

interface Ship {
  id: string;
  kind: string;
  cells: Coord[];
  sunk: boolean;
}

interface MyBoardProps {
  ships: Ship[];
  hits: Coord[];
  misses: Coord[];
  canMove?: boolean;
  onShipMove?: (shipId: string, newPosition: Coord, isHorizontal: boolean) => void;
}

interface DragState {
  shipId: string | null;
  shipLength: number;
  isHorizontal: boolean;
  previewCells: Coord[] | null;
  isValid: boolean;
}

const MyBoard: React.FC<MyBoardProps> = ({ ships, hits, misses, canMove = false, onShipMove }) => {
  const [dragState, setDragState] = useState<DragState>({
    shipId: null,
    shipLength: 0,
    isHorizontal: true,
    previewCells: null,
    isValid: false,
  });

  // Check if ship is horizontal
  const isShipHorizontal = (ship: Ship): boolean => {
    if (ship.cells.length < 2) return true;
    return ship.cells[0].r === ship.cells[1].r;
  };

  // Validate ship placement
  const validateShipPlacement = useCallback((shipId: string, cells: Coord[]): boolean => {
    // Check bounds
    for (const cell of cells) {
      if (cell.r < 0 || cell.r >= 10 || cell.c < 0 || cell.c >= 10) {
        return false;
      }
    }

    // Check overlaps
    for (const ship of ships) {
      if (ship.id === shipId) continue;
      
      for (const shipCell of ship.cells) {
        for (const newCell of cells) {
          if (shipCell.r === newCell.r && shipCell.c === newCell.c) {
            return false;
          }
        }
      }
    }

    return true;
  }, [ships]);

  // Drag handlers
  const handleDragStart = useCallback((e: React.DragEvent, ship: Ship) => {
    if (!canMove || ship.sunk) return;

    const isHorizontal = isShipHorizontal(ship);
    e.dataTransfer.setData('shipId', ship.id);
    e.dataTransfer.setData('length', ship.cells.length.toString());
    e.dataTransfer.setData('isHorizontal', isHorizontal.toString());

    setDragState({
      shipId: ship.id,
      shipLength: ship.cells.length,
      isHorizontal,
      previewCells: null,
      isValid: false,
    });
  }, [canMove]);

  const handleDragOver = useCallback((e: React.DragEvent, r: number, c: number) => {
    e.preventDefault();
    if (!dragState.shipId) return;

    const previewCells: Coord[] = [];
    for (let i = 0; i < dragState.shipLength; i++) {
      if (dragState.isHorizontal) {
        previewCells.push({ r, c: c + i });
      } else {
        previewCells.push({ r: r + i, c });
      }
    }

    const isValid = validateShipPlacement(dragState.shipId, previewCells);

    setDragState({
      ...dragState,
      previewCells,
      isValid,
    });
  }, [dragState, validateShipPlacement]);

  const handleDrop = useCallback((e: React.DragEvent, r: number, c: number) => {
    e.preventDefault();

    const shipId = e.dataTransfer.getData('shipId');
    const length = parseInt(e.dataTransfer.getData('length'));
    const isHorizontal = e.dataTransfer.getData('isHorizontal') === 'true';

    const newCells: Coord[] = [];
    for (let i = 0; i < length; i++) {
      if (isHorizontal) {
        newCells.push({ r, c: c + i });
      } else {
        newCells.push({ r: r + i, c });
      }
    }

    const isValid = validateShipPlacement(shipId, newCells);

    if (isValid && onShipMove) {
      onShipMove(shipId, { r, c }, isHorizontal);
    }

    setDragState({
      shipId: null,
      shipLength: 0,
      isHorizontal: true,
      previewCells: null,
      isValid: false,
    });
  }, [validateShipPlacement, onShipMove]);

  const handleDragEnd = useCallback(() => {
    setDragState({
      shipId: null,
      shipLength: 0,
      isHorizontal: true,
      previewCells: null,
      isValid: false,
    });
  }, []);

  // Create board grid
  const boardData = useMemo(() => {
    const grid: { type: string; shipId?: string }[][] = Array(10)
      .fill(null)
      .map(() => Array(10).fill(null).map(() => ({ type: '' })));

    // Mark ships
    ships.forEach((ship) => {
      ship.cells.forEach((cell) => {
        grid[cell.r][cell.c] = {
          type: ship.sunk ? 'ship-sunk' : 'ship',
          shipId: ship.id,
        };
      });
    });

    // Mark hits
    hits.forEach((hit) => {
      if (grid[hit.r][hit.c].type.startsWith('ship')) {
        grid[hit.r][hit.c].type = 'hit';
      }
    });

    // Mark misses
    misses.forEach((miss) => {
      grid[miss.r][miss.c].type = 'miss';
    });

    return grid;
  }, [ships, hits, misses]);

  // Check if cell is in preview
  const getCellPreviewClass = (r: number, c: number): string => {
    if (!dragState.previewCells) return '';
    
    const isPreview = dragState.previewCells.some(cell => cell.r === r && cell.c === c);
    if (!isPreview) return '';

    return dragState.isValid ? 'preview-valid' : 'preview-invalid';
  };

  return (
    <div className="board max-w-lg mx-auto">
      {boardData.map((row, r) => (
        <div key={r} className="board-row">
          {row.map((cellData, c) => {
            const previewClass = getCellPreviewClass(r, c);
            const isDragging = dragState.shipId === cellData.shipId;

            return (
              <div
                key={`${r}-${c}`}
                className={`cell ${cellData.type} ${previewClass} ${isDragging ? 'dragging' : ''}`}
                draggable={canMove && cellData.type.startsWith('ship') && cellData.type !== 'ship-sunk'}
                onDragStart={(e) => {
                  if (cellData.shipId) {
                    const ship = ships.find(s => s.id === cellData.shipId);
                    if (ship) handleDragStart(e, ship);
                  }
                }}
                onDragOver={(e) => handleDragOver(e, r, c)}
                onDrop={(e) => handleDrop(e, r, c)}
                onDragEnd={handleDragEnd}
              >
                {cellData.type === 'hit' && '💥'}
                {cellData.type === 'miss' && '💦'}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default React.memo(MyBoard);


