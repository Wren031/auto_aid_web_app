import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateConversationDto {
  @IsUUID()
  userId: string;

  @IsUUID()
  mechanicId: string;

  @IsOptional()
  @IsUUID()
  transactionId?: string;
}
