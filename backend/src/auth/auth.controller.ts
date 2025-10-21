import { Controller, Post, Body, Res, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { AuthResponse } from '@battleship/shared';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(private authService: AuthService) {}

  /**
   * Register a new user
   * POST /auth/register
   * Reference: AuthController.java - register()
   */
  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({ status: 201, description: 'User successfully registered' })
  @ApiResponse({ status: 409, description: 'Email already exists' })
  async register(@Body() body: unknown): Promise<AuthResponse> {
    return this.authService.register(body);
  }

  /**
   * Login user and set JWT cookie
   * POST /auth/login
   * Reference: AuthController.java - login()
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login user' })
  @ApiResponse({ status: 200, description: 'User successfully logged in' })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(
    @Body() body: unknown,
    @Res({ passthrough: true }) reply: any,
  ): Promise<AuthResponse> {
    const authResponse = await this.authService.login(body);
    
    // Generate JWT
    const token = this.authService.generateToken(authResponse.userId, authResponse.email);

    // Set HttpOnly cookie using Fastify's cookie method
    reply.cookie('jwt', token, {
      httpOnly: true,
      path: '/',
      maxAge: 86400,
      sameSite: 'lax',
      secure: false, // set to true in production with HTTPS
    });

    this.logger.log(`User logged in: ${authResponse.email}`);

    // Return auth response (token is in cookie)
    return authResponse;
  }

  /**
   * Logout user by clearing JWT cookie
   * POST /auth/logout
   * Reference: AuthController.java - logout()
   */
  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Logout user' })
  @ApiResponse({ status: 200, description: 'User successfully logged out' })
  async logout(@Res({ passthrough: true }) reply: any): Promise<{ message: string }> {
    // Clear cookie using Fastify's clearCookie
    reply.clearCookie('jwt', { path: '/' });

    this.logger.log('User logged out');

    return { message: 'Logged out successfully' };
  }
}
