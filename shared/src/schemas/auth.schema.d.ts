import { z } from 'zod';
export declare const UserSchema: z.ZodObject<{
    id: z.ZodString;
    email: z.ZodString;
    createdAt: z.ZodDate;
}, "strip", z.ZodTypeAny, {
    id: string;
    createdAt: Date;
    email: string;
}, {
    id: string;
    createdAt: Date;
    email: string;
}>;
export type User = z.infer<typeof UserSchema>;
export declare const RegisterRequestSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export declare const LoginRequestSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export declare const AuthResponseSchema: z.ZodObject<{
    userId: z.ZodString;
    email: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    userId: string;
}, {
    email: string;
    userId: string;
}>;
export type AuthResponse = z.infer<typeof AuthResponseSchema>;
export declare const JwtPayloadSchema: z.ZodObject<{
    sub: z.ZodString;
    email: z.ZodString;
    iat: z.ZodNumber;
    exp: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    sub: string;
    email: string;
    iat: number;
    exp: number;
}, {
    sub: string;
    email: string;
    iat: number;
    exp: number;
}>;
export type JwtPayload = z.infer<typeof JwtPayloadSchema>;
