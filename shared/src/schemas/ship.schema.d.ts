import { z } from 'zod';
export declare const ShipKind: {
    readonly CARRIER_5: "CARRIER_5";
    readonly BATTLESHIP_4: "BATTLESHIP_4";
    readonly CRUISER_3: "CRUISER_3";
    readonly SUBMARINE_3: "SUBMARINE_3";
    readonly DESTROYER_2: "DESTROYER_2";
};
export declare const ShipKindSchema: z.ZodEnum<["CARRIER_5", "BATTLESHIP_4", "CRUISER_3", "SUBMARINE_3", "DESTROYER_2"]>;
export type ShipKindType = z.infer<typeof ShipKindSchema>;
export declare const SHIP_LENGTHS: Record<ShipKindType, number>;
export declare const FLEET: ShipKindType[];
export declare const ShipSchema: z.ZodObject<{
    id: z.ZodString;
    kind: z.ZodEnum<["CARRIER_5", "BATTLESHIP_4", "CRUISER_3", "SUBMARINE_3", "DESTROYER_2"]>;
    cells: z.ZodArray<z.ZodObject<{
        r: z.ZodNumber;
        c: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        r: number;
        c: number;
    }, {
        r: number;
        c: number;
    }>, "many">;
    sunk: z.ZodBoolean;
    hitIndices: z.ZodArray<z.ZodNumber, "many">;
}, "strip", z.ZodTypeAny, {
    id: string;
    kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
    cells: {
        r: number;
        c: number;
    }[];
    sunk: boolean;
    hitIndices: number[];
}, {
    id: string;
    kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
    cells: {
        r: number;
        c: number;
    }[];
    sunk: boolean;
    hitIndices: number[];
}>;
export type Ship = z.infer<typeof ShipSchema>;
export declare function isShipFullyDamaged(ship: Ship): boolean;
export declare function getDamagedCells(ship: Ship): typeof ship.cells;
