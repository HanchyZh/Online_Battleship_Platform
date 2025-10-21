import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { AuthService } from './auth.service';

/**
 * JWT Strategy for Passport
 * Reference: JwtAuthenticationFilter.java + JwtUtil.java
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(
    private configService: ConfigService,
    private authService: AuthService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        // Extract from Cookie first
        (request: any) => {
          const token = request?.cookies?.jwt;
          if (token) {
            return token;
          }
          return null;
        },
        // Fallback to Authorization header
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get('jwt.secret'),
    });
  }

  /**
   * Validate JWT payload and return user
   * This is called automatically after JWT is verified
   */
  async validate(payload: any) {
    const userId = payload.sub;

    if (!userId) {
      throw new UnauthorizedException('Invalid token payload');
    }

    // Validate user exists
    const user = await this.authService.validateUser(userId);

    // This will be available as req.user in controllers
    return {
      userId: user.id,
      email: user.email,
    };
  }
}

