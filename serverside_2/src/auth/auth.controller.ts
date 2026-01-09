import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { ChangePasswordDto } from './dto/change-password.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.auth.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  @Post('login/mechanic')
  loginMechanic(
    @Body('email') email: string,
    @Body('password') password: string,
  ) {
    return this.auth.loginMechanic(email, password);
  }

    @UseGuards(JwtAuthGuard)
    @Post('logout')
    logout(@Req() req: any) {
      console.log('LOGOUT req.user:', req.user);
      return this.auth.logoutUser(req.user.sub);
    }


  // ✅ MECHANIC LOGOUT
  @UseGuards(JwtAuthGuard)
  @Post('logout/mechanic')
  logoutMechanic(@Req() req: any) {
    return this.auth.logoutMechanic(req.user.sub);
  }

  @UseGuards(JwtAuthGuard)
  @Post('change-password')
  changePassword(
    @Req() req: any,
    @Body() dto: ChangePasswordDto,
  ) {
    return this.auth.changePassword(
      req.user.sub,
      dto.currentPassword,
      dto.newPassword,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() req: any) {
    return req.user;
  }

  @Get('clients')
  getClients() {
    return this.auth.getClients();
  }
}


// // @Controller('auth')
// // export class AuthController {
// //   constructor(private auth: AuthService) {}

// //   @UseGuards(JwtAuthGuard)
// //   @Post('change-password')
// //   changePassword(
// //     @Req() req: any,
// //     @Body() dto: ChangePasswordDto,
// //   ) {
// //     return this.auth.changePassword(
// //       req.user.sub,
// //       dto.currentPassword,
// //       dto.newPassword,
// //     );
// //   }

// //   @Post('register')
// //   register(@Body() dto: RegisterDto) {
// //     return this.auth.register(dto);
// //   }

// //   @Post('login')
// //   login(@Body() dto: LoginDto) {
// //     return this.auth.login(dto.email, dto.password);
// //   }

// //   @UseGuards(JwtAuthGuard)
// //   @Get('me')
// //   me(@Req() req: any) {
// //     return req.user;
// //   }
// // }

// import {
//   Body,
//   Controller,
//   Post,
//   Get,
//   Req,
//   UseGuards,
// } from '@nestjs/common';
// import { AuthService } from './auth.service';
// import { RegisterDto } from './dto/register.dto';
// import { LoginDto } from './dto/login.dto';
// import { JwtAuthGuard } from './jwt-auth.guard';
// import { ChangePasswordDto } from './dto/change-password.dto';

// @Controller('auth')
// export class AuthController {
//   constructor(private readonly auth: AuthService) {}

//   @Post('register')
//   register(@Body() dto: RegisterDto) {
//     return this.auth.register(dto);
//   }

//   @Post('login')
//   login(@Body() dto: LoginDto) {
//     return this.auth.login(dto.email, dto.password);
//   }


//   @UseGuards(JwtAuthGuard)
//   @Post('change-password')
//   changePassword(
//     @Req() req: any,
//     @Body() dto: ChangePasswordDto,
//   ) {
//     return this.auth.changePassword(
//       req.user.sub,
//       dto.currentPassword,
//       dto.newPassword,
//     );
//   }

//   @UseGuards(JwtAuthGuard)
//   @Get('me')
//   me(@Req() req: any) {
//     return req.user;
//   }

//   @Get('clients')
//   getClients() {
//     return this.auth.getClients();
//   }

//   @Post('login/mechanic')
//   loginMechanic(
//     @Body('email') email: string,
//     @Body('password') password: string,
//   ) {
//     return this.auth.loginMechanic(email, password);
//   }


// }
