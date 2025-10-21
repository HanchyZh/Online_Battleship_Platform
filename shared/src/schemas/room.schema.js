"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomSchema = exports.RoomStatusSchema = exports.RoomStatus = void 0;
exports.isRoomFull = isRoomFull;
exports.isRoomEmpty = isRoomEmpty;
const zod_1 = require("zod");
exports.RoomStatus = {
    WAITING: 'WAITING',
    FULL: 'FULL',
    IN_GAME: 'IN_GAME',
    EMPTY: 'EMPTY',
};
exports.RoomStatusSchema = zod_1.z.enum(['WAITING', 'FULL', 'IN_GAME', 'EMPTY']);
exports.RoomSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    status: exports.RoomStatusSchema,
    playerIds: zod_1.z.array(zod_1.z.string().uuid()),
    gameId: zod_1.z.string().uuid().nullable(),
    createdAt: zod_1.z.date(),
    updatedAt: zod_1.z.date(),
    lastEmptyAt: zod_1.z.date().nullable(),
});
function isRoomFull(room) {
    return room.playerIds.length >= 2;
}
function isRoomEmpty(room) {
    return room.playerIds.length === 0;
}
//# sourceMappingURL=room.schema.js.map