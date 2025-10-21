import { z } from 'zod';
export declare const CoordSchema: z.ZodObject<{
    r: z.ZodNumber;
    c: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    r: number;
    c: number;
}, {
    r: number;
    c: number;
}>;
export type Coord = z.infer<typeof CoordSchema>;
export declare function coordEquals(a: Coord, b: Coord): boolean;
export declare function coordIncludes(coords: Coord[], target: Coord): boolean;
