import { IsString, IsOptional, IsEmail } from 'class-validator';
import { MechanicStatus } from '@prisma/client';

export class CreateMechanicDto {
  @IsString()
  firstName: string;

  @IsOptional()
  @IsString()
  middleName?: string;

  @IsString()
  lastName: string;

  @IsString()
  address: string;

  @IsString()
  specializationId: string; // ✅ REQUIRED

  @IsOptional()
  @IsString()
  experience?: string;

  @IsOptional()
  @IsString()
  about?: string;

  @IsOptional()
  @IsString()
  workingTime?: string;

  @IsOptional()
  @IsString()
  contactNumber?: string;

  @IsEmail()
  email: string;

  @IsString()
  password: string;

  @IsOptional()
  status?: MechanicStatus;
}
