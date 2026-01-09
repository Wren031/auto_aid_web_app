
// import { Module } from '@nestjs/common';
// import { AuthService } from './auth.service';
// import { AuthController } from './auth.controller';
// import { JwtModule } from '@nestjs/jwt';
// import { UsersModule } from '../users/users.module';
// import { MechanicModule } from '../mechanic/mechanic.module';

// @Module({
//   imports: [
//     UsersModule,      
//     MechanicModule,  
//     JwtModule.register({
//       secret: process.env.JWT_SECRET || 'secretKey',
//       signOptions: { expiresIn: '7d' },
//     }),
//   ],
//   controllers: [AuthController],
//   providers: [AuthService],
// })
// export class AuthModule {}
import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';
import { UsersModule } from '../users/users.module';
import { MechanicModule } from '../mechanic/mechanic.module';

@Module({
  imports: [
    UsersModule,
    MechanicModule,

    PassportModule.register({ defaultStrategy: 'jwt' }), // ✅ REQUIRED

    JwtModule.register({
      secret: process.env.JWT_SECRET || 'secretKey',
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    JwtStrategy, // ✅ REQUIRED
  ],
  exports: [PassportModule],
})
export class AuthModule {}

