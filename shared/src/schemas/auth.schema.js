"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtPayloadSchema = exports.AuthResponseSchema = exports.LoginRequestSchema = exports.RegisterRequestSchema = exports.UserSchema = void 0;
const zod_1 = require("zod");
exports.UserSchema = zod_1.z.object({
    id: zod_1.z.string().uuid(),
    email: zod_1.z.string().email(),
    createdAt: zod_1.z.date(),
});
exports.RegisterRequestSchema = zod_1.z.object({
    email: zod_1.z.string().email().min(1).max(255),
    password: zod_1.z.string().min(6).max(100),
});
exports.LoginRequestSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(1),
});
exports.AuthResponseSchema = zod_1.z.object({
    userId: zod_1.z.string().uuid(),
    email: zod_1.z.string().email(),
});
exports.JwtPayloadSchema = zod_1.z.object({
    sub: zod_1.z.string().uuid(),
    email: zod_1.z.string().email(),
    iat: zod_1.z.number().int(),
    exp: zod_1.z.number().int(),
});
//# sourceMappingURL=auth.schema.js.map