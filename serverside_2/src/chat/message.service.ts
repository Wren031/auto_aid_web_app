import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '@prisma/client';

@Injectable()
export class MessageService {
  constructor(private readonly prisma: PrismaService) {}

  async sendMessage(
    conversationId: string,
    senderId: string,
    senderRole: Role,
    content: string,
  ) {
    return this.prisma.message.create({
      data: {
        conversationId,
        senderId,
        senderRole,
        content,
      },
    });
  }

  async getMessages(conversationId: string) {
    return this.prisma.message.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
    });
  }
}
