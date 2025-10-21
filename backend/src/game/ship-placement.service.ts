import { Injectable, Logger } from '@nestjs/common';
import { Ship, Coord, FLEET, SHIP_LENGTHS, ShipKindType } from '@battleship/shared';
import { v4 as uuidv4 } from 'uuid';

/**
 * Ship Placement Service
 * Reference: ShipPlacementService.java
 */
@Injectable()
export class ShipPlacementService {
  private readonly logger = new Logger(ShipPlacementService.name);
  private readonly BOARD_SIZE = 10;

  /**
   * Randomly place all ships on the board
   * Reference: ShipPlacementService.java - placeShipsRandomly()
   */
  placeShipsRandomly(): Ship[] {
    const ships: Ship[] = [];
    const occupied: boolean[][] = Array(this.BOARD_SIZE)
      .fill(null)
      .map(() => Array(this.BOARD_SIZE).fill(false));

    for (const kind of FLEET) {
      let ship: Ship | null = null;
      let attempts = 0;
      const maxAttempts = 1000;

      while (!ship && attempts < maxAttempts) {
        attempts++;

        const isHorizontal = Math.random() < 0.5;
        const length = SHIP_LENGTHS[kind];

        let r: number, c: number;
        if (isHorizontal) {
          r = Math.floor(Math.random() * this.BOARD_SIZE);
          c = Math.floor(Math.random() * (this.BOARD_SIZE - length + 1));
        } else {
          r = Math.floor(Math.random() * (this.BOARD_SIZE - length + 1));
          c = Math.floor(Math.random() * this.BOARD_SIZE);
        }

        const cells: Coord[] = [];
        let valid = true;

        for (let i = 0; i < length; i++) {
          const cr = isHorizontal ? r : r + i;
          const cc = isHorizontal ? c + i : c;

          if (occupied[cr][cc]) {
            valid = false;
            break;
          }
          cells.push({ r: cr, c: cc });
        }

        if (valid) {
          ship = {
            id: uuidv4(),
            kind,
            cells,
            sunk: false,
            hitIndices: [],
          };

          // Mark cells as occupied
          for (const cell of cells) {
            occupied[cell.r][cell.c] = true;
          }
        }
      }

      if (!ship) {
        throw new Error(`Failed to place ship: ${kind}`);
      }

      ships.push(ship);
    }

    this.logger.debug(`Placed ${ships.length} ships randomly`);
    return ships;
  }

  /**
   * Validate coordinate is within board bounds
   * Reference: ShipPlacementService.java - isValidCoord()
   */
  isValidCoord(coord: Coord): boolean {
    return (
      coord.r >= 0 &&
      coord.r < this.BOARD_SIZE &&
      coord.c >= 0 &&
      coord.c < this.BOARD_SIZE
    );
  }
}


