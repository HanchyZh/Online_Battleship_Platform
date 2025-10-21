import { z } from 'zod';
export declare const BoardSchema: z.ZodObject<{
    ships: z.ZodArray<z.ZodObject<{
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
    }>, "many">;
    sunkShips: z.ZodArray<z.ZodObject<{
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
    }>, "many">;
    hits: z.ZodArray<z.ZodObject<{
        r: z.ZodNumber;
        c: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        r: number;
        c: number;
    }, {
        r: number;
        c: number;
    }>, "many">;
    misses: z.ZodArray<z.ZodObject<{
        r: z.ZodNumber;
        c: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        r: number;
        c: number;
    }, {
        r: number;
        c: number;
    }>, "many">;
    attacksByMeHits: z.ZodArray<z.ZodObject<{
        r: z.ZodNumber;
        c: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        r: number;
        c: number;
    }, {
        r: number;
        c: number;
    }>, "many">;
    attacksByMeMisses: z.ZodArray<z.ZodObject<{
        r: z.ZodNumber;
        c: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        r: number;
        c: number;
    }, {
        r: number;
        c: number;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    ships: {
        id: string;
        kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
        cells: {
            r: number;
            c: number;
        }[];
        sunk: boolean;
        hitIndices: number[];
    }[];
    sunkShips: {
        id: string;
        kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
        cells: {
            r: number;
            c: number;
        }[];
        sunk: boolean;
        hitIndices: number[];
    }[];
    hits: {
        r: number;
        c: number;
    }[];
    misses: {
        r: number;
        c: number;
    }[];
    attacksByMeHits: {
        r: number;
        c: number;
    }[];
    attacksByMeMisses: {
        r: number;
        c: number;
    }[];
}, {
    ships: {
        id: string;
        kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
        cells: {
            r: number;
            c: number;
        }[];
        sunk: boolean;
        hitIndices: number[];
    }[];
    sunkShips: {
        id: string;
        kind: "CARRIER_5" | "BATTLESHIP_4" | "CRUISER_3" | "SUBMARINE_3" | "DESTROYER_2";
        cells: {
            r: number;
            c: number;
        }[];
        sunk: boolean;
        hitIndices: number[];
    }[];
    hits: {
        r: number;
        c: number;
    }[];
    misses: {
        r: number;
        c: number;
    }[];
    attacksByMeHits: {
        r: number;
        c: number;
    }[];
    attacksByMeMisses: {
        r: number;
        c: number;
    }[];
}>;
export type Board = z.infer<typeof BoardSchema>;
export declare function createEmptyBoard(): Board;
