import {
  ConflictException,
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';

import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './dto/register.dto';
import * as fs from 'fs';
import { join } from 'path';
import { MechanicService } from 'src/mechanic/mechanic.service';
import { UserStatus, MechanicStatus } from '@prisma/client';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly mechanics: MechanicService,
  ) {}

async changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
) {
  if (newPassword.length < 8) {
    throw new BadRequestException(
      'New password must be at least 8 characters long',
    );
  }

  const user = await this.users.findById(userId);
  if (!user) {
    throw new UnauthorizedException('User not found');
  }

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw new UnauthorizedException('Current password is incorrect');
  }

  const hashed = await bcrypt.hash(newPassword, 10);
  await this.users.updatePassword(userId, hashed);

  return { message: 'Password updated successfully' };
}

  /* ================= MECHANIC LOGIN ================= */
  async loginMechanic(email: string, password: string) {
    const mechanic = await this.mechanics['prisma'].mechanic.findUnique({
      where: { email },
      include: { specialization: true },
    });

    if (!mechanic) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, mechanic.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // ✅ UPDATE MECHANIC STATUS ON LOGIN
    await this.mechanics.updateStatus(
      mechanic.id,
      MechanicStatus.AVAILABLE,
    );

    return {
      user: {
        id: mechanic.id,
        role: 'MECHANIC',
        name: `${mechanic.firstName} ${mechanic.lastName}`,
        email: mechanic.email,
        address: mechanic.address,
        experience: mechanic.experience,
        status: MechanicStatus.AVAILABLE,
        specialization: mechanic.specialization?.name,
        avatar: mechanic.image || null,
      },
      accessToken: await this.signToken(mechanic.id, mechanic.email),
    };
  }

  /* ================= CLIENT LOGIN ================= */
  async login(email: string, password: string) {
    const user = await this.users.findByEmail(email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // ✅ UPDATE CLIENT STATUS
    await this.users.updateStatus(user.id, UserStatus.ACTIVE);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        nickname: user.nickname,
        address: user.address,
        birthday: user.birthday,
        gender: user.gender,
        avatar: user.profileImage,
        status: UserStatus.ACTIVE,
      },
      accessToken: await this.signToken(user.id, user.email),
    };
  }

  /* ================= CLIENT LOGOUT ================= */
    async logoutUser(userId: string) {
      if (!userId) {
        throw new BadRequestException('Invalid user id');
      }

      await this.users.updateStatus(userId, UserStatus.OFFLINE);

      return { message: 'User logged out successfully' };
    }


  /* ================= MECHANIC LOGOUT ================= */
  async logoutMechanic(mechanicId: string) {
    await this.mechanics.updateStatus(
      mechanicId,
      MechanicStatus.OFFLINE,
    );
    return { message: 'Mechanic logged out successfully' };
  }

  /* ================= CLIENT LIST ================= */
  async getClients() {
    const users = await this.users.findAll();

    return users
      .filter((u) => u.role === 'USER')
      .map((u) => ({
        id: u.id,
        fullName: u.name,
        email: u.email,
        address: u.address,
        birthday: u.birthday,
        gender: u.gender,
        status: u.status, // ✅ REAL STATUS
      }));
  }

  /* ================= REGISTER ================= */
  async register(dto: RegisterDto) {
    const exists = await this.users.findByEmail(dto.email);
    if (exists) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    let imagePath: string | undefined;

    if (dto.profileImage) {
      try {
        const uploadDir = './uploads/profile-images';
        if (!fs.existsSync(uploadDir)) {
          fs.mkdirSync(uploadDir, { recursive: true });
        }

        const base64Data = dto.profileImage.includes(',')
          ? dto.profileImage.split(',')[1]
          : dto.profileImage;

        const fileName = `${Date.now()}.jpg`;
        const filePath = join(uploadDir, fileName);

        fs.writeFileSync(filePath, Buffer.from(base64Data, 'base64'));
        imagePath = `/uploads/profile-images/${fileName}`;
      } catch {
        throw new BadRequestException('Invalid profile image');
      }
    }

    const user = await this.users.create({
      name: dto.name,
      nickname: dto.nickname,
      email: dto.email,
      address: dto.address,
      birthday: dto.birthday ? new Date(dto.birthday) : undefined,
      gender: dto.gender,
      password: hashedPassword,
      role: dto.role ?? 'USER',
      profileImage: imagePath,
    });

    return { user };
  }

  /* ================= JWT ================= */
  private signToken(userId: string, email: string) {
    return this.jwt.signAsync({
      sub: userId,
      email,
    });
  }
}
