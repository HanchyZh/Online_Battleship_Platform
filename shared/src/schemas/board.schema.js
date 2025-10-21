"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BoardSchema = void 0;
exports.createEmptyBoard = createEmptyBoard;
const zod_1 = require("zod");
const coord_schema_1 = require("./coord.schema");
const ship_schema_1 = require("./ship.schema");
exports.BoardSchema = zod_1.z.object({
    ships: zod_1.z.array(ship_schema_1.ShipSchema),
    sunkShips: zod_1.z.array(ship_schema_1.ShipSchema),
    hits: zod_1.z.array(coord_schema_1.CoordSchema),
    misses: zod_1.z.array(coord_schema_1.CoordSchema),
    attacksByMeHits: zod_1.z.array(coord_schema_1.CoordSchema),
    attacksByMeMisses: zod_1.z.array(coord_schema_1.CoordSchema),
});
function createEmptyBoard() {
    return {
        ships: [],
        sunkShips: [],
        hits: [],
        misses: [],
        attacksByMeHits: [],
        attacksByMeMisses: [],
    };
}
//# sourceMappingURL=board.schema.js.map