import { z } from 'zod';

/**
 * User schema
 */
export const UserSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  createdAt: z.date(),
});

export type User = z.infer<typeof UserSchema>;

/**
 * Register request schema
 */
export const RegisterRequestSchema = z.object({
  email: z.string().email().min(1).max(255),
  password: z.string().min(6).max(100),
});

export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;

/**
 * Login request schema
 */
export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type LoginRequest = z.infer<typeof LoginRequestSchema>;

/**
 * Auth response schema
 */
export const AuthResponseSchema = z.object({
  userId: z.string().uuid(),
  email: z.string().email(),
});

export type AuthResponse = z.infer<typeof AuthResponseSchema>;

/**
 * JWT payload schema
 */
export const JwtPayloadSchema = z.object({
  sub: z.string().uuid(), // userId
  email: z.string().email(),
  iat: z.number().int(),
  exp: z.number().int(),
});

export type JwtPayload = z.infer<typeof JwtPayloadSchema>;


