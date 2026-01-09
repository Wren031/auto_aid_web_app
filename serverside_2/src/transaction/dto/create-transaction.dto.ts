import {
  IsString,
  IsOptional,
  IsDateString,
  IsNumber,
} from 'class-validator';

export class CreateTransactionDto {
  @IsString()
  userId: string;

  @IsString()
  specializationId: string;

  @IsOptional()
  @IsString()
  mechanicId?: string;

  @IsString()
  location: string;

  @IsNumber()
  lat: number;

  @IsNumber()
  lng: number;

  @IsString()
  description: string;

  @IsString()
  car: string;

  // ✅ accepts YYYY-MM-DD
  @IsDateString()
  scheduleDate: string;
}
