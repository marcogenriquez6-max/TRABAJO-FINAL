import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_SECRET', process.env.JWT_SECRET || 'sisenc-secret-key-change-in-production'),
    });
  }

  async validate(payload: { sub: number; username: string; rol: string }) {
    return { id: payload.sub, nombre_usuario: payload.username, rol: payload.rol };
  }
}
