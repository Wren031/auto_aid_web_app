import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ConversationService {
  constructor(private prisma: PrismaService) {}

  async getOrCreate(userId: string, mechanicId: string) {
    const existing = await this.prisma.conversation.findFirst({
      where: { userId, mechanicId },
    });

    if (existing) return existing;

    return this.prisma.conversation.create({
      data: { userId, mechanicId },
    });
  }

  async getByMechanic(mechanicId: string) {
  return this.prisma.conversation.findMany({
    where: { mechanicId },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          profileImage: true,
        },
      },
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { updatedAt: 'desc' },
  });
}

}
