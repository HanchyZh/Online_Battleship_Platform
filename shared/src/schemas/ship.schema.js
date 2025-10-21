"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShipSchema = exports.FLEET = exports.SHIP_LENGTHS = exports.ShipKindSchema = exports.ShipKind = void 0;
exports.isShipFullyDamaged = isShipFullyDamaged;
exports.getDamagedCells = getDamagedCells;
const zod_1 = require("zod");
const coord_schema_1 = require("./coord.schema");
exports.ShipKind = {
    CARRIER_5: 'CARRIER_5',
    BATTLESHIP_4: 'BATTLESHIP_4',
    CRUISER_3: 'CRUISER_3',
    SUBMARINE_3: 'SUBMARINE_3',
    DESTROYER_2: 'DESTROYER_2',
};
exports.ShipKindSchema = zod_1.z.enum([
    'CARRIER_5',
    'BATTLESHIP_4',
    'CRUISER_3',
    'SUBMARINE_3',
    'DESTROYER_2',
]);
exports.SHIP_LENGTHS = {
    CARRIER_5: 5,
    BATTLESHIP_4: 4,
    CRUISER_3: 3,
    SUBMARINE_3: 3,
    DESTROYER_2: 2,
};
exports.FLEET = [
    'CARRIER_5',
    'BATTLESHIP_4',
    'CRUISER_3',
    'SUBMARINE_3',
    'DESTROYER_2',
];
exports.ShipSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    kind: exports.ShipKindSchema,
    cells: zod_1.z.array(coord_schema_1.CoordSchema),
    sunk: zod_1.z.boolean(),
    hitIndices: zod_1.z.array(zod_1.z.number().int().min(0)),
});
function isShipFullyDamaged(ship) {
    return ship.hitIndices.length >= ship.cells.length;
}
function getDamagedCells(ship) {
    return ship.hitIndices
        .filter(idx => idx >= 0 && idx < ship.cells.length)
        .map(idx => ship.cells[idx]);
}
//# sourceMappingURL=ship.schema.js.map