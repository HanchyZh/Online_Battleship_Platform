import { z } from 'zod';

/**
 * Room status enum
 */
export const RoomStatus = {
  WAITING: 'WAITING',
  FULL: 'FULL',
  IN_GAME: 'IN_GAME',
  EMPTY: 'EMPTY',
} as const;

export const RoomStatusSchema = z.enum(['WAITING', 'FULL', 'IN_GAME', 'EMPTY']);
export type RoomStatusType = z.infer<typeof RoomStatusSchema>;

/**
 * Room schema
 */
export const RoomSchema = z.object({
  id: z.string().uuid(),
  status: RoomStatusSchema,
  playerIds: z.array(z.string().uuid()),
  gameId: z.string().uuid().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
  lastEmptyAt: z.date().nullable(),
});

export type Room = z.infer<typeof RoomSchema>;

/**
 * Room helper functions
 */
export function isRoomFull(room: Room): boolean {
  return room.playerIds.length >= 2;
}

export function isRoomEmpty(room: Room): boolean {
  return room.playerIds.length === 0;
}


