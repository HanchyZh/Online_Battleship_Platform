"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CoordSchema = void 0;
exports.coordEquals = coordEquals;
exports.coordIncludes = coordIncludes;
const zod_1 = require("zod");
exports.CoordSchema = zod_1.z.object({
    r: zod_1.z.number().int().min(0).max(9),
    c: zod_1.z.number().int().min(0).max(9),
});
function coordEquals(a, b) {
    return a.r === b.r && a.c === b.c;
}
function coordIncludes(coords, target) {
    return coords.some(coord => coordEquals(coord, target));
}
//# sourceMappingURL=coord.schema.js.map