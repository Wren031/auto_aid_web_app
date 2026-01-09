import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRatingDto } from './dto/create-rating.dto';

@Injectable()
export class RatingsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateRatingDto) {
    const { userId, mechanicId, transactionId, rating, comment } = dto;

    // 1️⃣ Validate transaction
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    if (transaction.status !== 'COMPLETED') {
      throw new BadRequestException('Only completed transactions can be rated');
    }

    if (transaction.mechanicId !== mechanicId) {
      throw new BadRequestException('Mechanic does not match transaction');
    }

    // 2️⃣ Prevent duplicate rating
    const existing = await this.prisma.mechanicRating.findUnique({
      where: { transactionId },
    });

    if (existing) {
      throw new BadRequestException('Transaction already rated');
    }

    // 3️⃣ Create rating
    return this.prisma.mechanicRating.create({
      data: {
        userId,
        mechanicId,
        transactionId,
        rating,
        comment,
      },
    });
  }

  async getMechanicRatings(mechanicId: string) {
    const ratings = await this.prisma.mechanicRating.findMany({
      where: { mechanicId },
      include: {
        user: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const average =
      ratings.length > 0
        ? ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length
        : 0;

    return {
      average: Number(average.toFixed(1)),
      total: ratings.length,
      ratings,
    };
  }
}
