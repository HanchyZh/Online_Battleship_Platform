import { Injectable, UnauthorizedException, ConflictException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';
import { RegisterRequestSchema, LoginRequestSchema, AuthResponse } from '@battleship/shared';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /**
   * Register a new user
   * Reference: AuthService.java - register()
   */
  async register(data: unknown): Promise<AuthResponse> {
    // Validate with Zod
    const validated = RegisterRequestSchema.parse(data);

    // Check if email already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(validated.password, 10);

    // Create user
    const user = await this.prisma.user.create({
      data: {
        email: validated.email,
        passwordHash,
      },
    });

    this.logger.log(`User registered: ${user.email}`);

    return {
      userId: user.id,
      email: user.email,
    };
  }

  /**
   * Login user and generate JWT
   * Reference: AuthService.java - login()
   */
  async login(data: unknown): Promise<AuthResponse> {
    // Validate with Zod
    const validated = LoginRequestSchema.parse(data);

    // Find user
    const user = await this.prisma.user.findUnique({
      where: { email: validated.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(validated.password, user.passwordHash);
    
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    this.logger.log(`User logged in: ${user.email}`);

    return {
      userId: user.id,
      email: user.email,
    };
  }

  /**
   * Generate JWT token
   * Reference: JwtUtil.java - generateToken()
   */
  generateToken(userId: string, email: string): string {
    const payload = {
      sub: userId,
      email,
    };

    return this.jwtService.sign(payload);
  }

  /**
   * Validate user by ID (used by JWT strategy)
   */
  async validateUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }
}

