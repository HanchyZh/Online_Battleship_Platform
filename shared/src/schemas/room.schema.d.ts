import { z } from 'zod';
export declare const RoomStatus: {
    readonly WAITING: "WAITING";
    readonly FULL: "FULL";
    readonly IN_GAME: "IN_GAME";
    readonly EMPTY: "EMPTY";
};
export declare const RoomStatusSchema: z.ZodEnum<["WAITING", "FULL", "IN_GAME", "EMPTY"]>;
export type RoomStatusType = z.infer<typeof RoomStatusSchema>;
export declare const RoomSchema: z.ZodObject<{
    id: z.ZodString;
    status: z.ZodEnum<["WAITING", "FULL", "IN_GAME", "EMPTY"]>;
    playerIds: z.ZodArray<z.ZodString, "many">;
    gameId: z.ZodNullable<z.ZodString>;
    createdAt: z.ZodDate;
    updatedAt: z.ZodDate;
    lastEmptyAt: z.ZodNullable<z.ZodDate>;
}, "strip", z.ZodTypeAny, {
    status: "WAITING" | "FULL" | "IN_GAME" | "EMPTY";
    id: string;
    gameId: string | null;
    playerIds: string[];
    createdAt: Date;
    updatedAt: Date;
    lastEmptyAt: Date | null;
}, {
    status: "WAITING" | "FULL" | "IN_GAME" | "EMPTY";
    id: string;
    gameId: string | null;
    playerIds: string[];
    createdAt: Date;
    updatedAt: Date;
    lastEmptyAt: Date | null;
}>;
export type Room = z.infer<typeof RoomSchema>;
export declare function isRoomFull(room: Room): boolean;
export declare function isRoomEmpty(room: Room): boolean;
