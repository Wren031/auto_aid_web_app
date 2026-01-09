import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FavoritesService {
  constructor(private readonly prisma: PrismaService) {}

async addFavorite(userId: string, mechanicId: string) {
  const mechanic = await this.prisma.mechanic.findUnique({
    where: { id: mechanicId },
  });

  if (!mechanic) {
    throw new NotFoundException('Mechanic not found');
  }

  return this.prisma.favoriteMechanic.upsert({
    where: {
      userId_mechanicId: {
        userId,
        mechanicId,
      },
    },
    update: {},
    create: {
      userId,
      mechanicId,
    },
  });
}




  // ✅ SAFE DELETE
  async removeFavorite(userId: string, mechanicId: string) {
    await this.prisma.favoriteMechanic.deleteMany({
      where: { userId, mechanicId },
    });

    return { success: true };
  }

  async getMyFavorites(userId: string) {
    return this.prisma.favoriteMechanic.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        mechanic: {
          include: {
            specialization: true,
            ratings: true,
          },
        },
      },
    });
  }

  // ✅ SAFE CHECK
  async isFavorite(userId: string, mechanicId: string): Promise<boolean> {
    const favorite = await this.prisma.favoriteMechanic.findFirst({
      where: { userId, mechanicId },
    });

    return !!favorite;
  }
}
