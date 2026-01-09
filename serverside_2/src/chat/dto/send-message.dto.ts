import { IsEnum, IsString, IsUUID, MinLength } from 'class-validator';
import { Role } from '@prisma/client';

export class SendMessageDto {
  @IsUUID()
  conversationId: string;

  @IsUUID()
  senderId: string;

  @IsEnum(Role)
  senderRole: Role;

  @IsString()
  @MinLength(1)
  content: string;
}
