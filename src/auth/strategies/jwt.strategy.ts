import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    console.log('JWT Strategy Initialized!');
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),

      ignoreExpiration: false,

      secretOrKey: 'KDkadwkawdaw111#!',
    });
  }

  validate(payload: any) {
    console.log('Payload from token:', payload);

    return { userId: payload.sub, email: payload.email };
  }
}
