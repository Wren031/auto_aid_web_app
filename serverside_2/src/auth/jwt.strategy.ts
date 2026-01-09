import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

// @Injectable()


// export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {

//   constructor() {
//     super({
//       jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
//       secretOrKey: process.env.JWT_SECRET ?? 'fallback-secret',
//     });
//   }


//     validate(payload: { sub: string; email: string }) {
//       return {
//         sub: payload.sub,
//         email: payload.email,
//       };
//     }


// }

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET ?? 'fallback-secret',
    });
  }

  validate(payload: { sub: string; email: string }) {
    return {
      sub: payload.sub,
      email: payload.email,
    };
  }
}

