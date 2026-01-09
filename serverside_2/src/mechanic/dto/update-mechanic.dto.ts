import { IsOptional, IsString, IsEmail } from 'class-validator';
import { MechanicStatus } from '@prisma/client';

export class UpdateMechanicDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  middleName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  experience?: number;

  @IsOptional()
  @IsString()
  about?: string;

  @IsOptional()
  @IsString()
  workingTime?: string;

  @IsOptional()
  @IsString()
  contactNumber?: string;

  @IsOptional()
  status?: MechanicStatus;

  // ✅ ADD THESE
  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  specializationId?: string;
}
