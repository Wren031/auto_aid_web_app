
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionStatus, MechanicStatus } from '@prisma/client';

@Injectable()
export class TransactionService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateTransactionDto) {
    if (dto.mechanicId) {
      const mechanic = await this.prisma.mechanic.findUnique({
        where: { id: dto.mechanicId },
      });

      if (!mechanic) {
        throw new NotFoundException('Mechanic not found');
      }
    }

    const parsedDate = new Date(`${dto.scheduleDate}T00:00:00`);

    if (isNaN(parsedDate.getTime())) {
      throw new BadRequestException('Invalid schedule date');
    }
    return this.prisma.transaction.create({
      data: {
        userId: dto.userId,
        specializationId: dto.specializationId,
        mechanicId: dto.mechanicId ?? null,
        location: dto.location,
        lat: dto.lat,
        lng: dto.lng,
        description: dto.description,
        car: dto.car,
        scheduleDate: parsedDate,
      },
      include: {
        user: true,
        mechanic: true,
        specialization: true,
      },
    });
  }


  async findAll() {
    return this.prisma.transaction.findMany({
      include: {
        user: true,
        mechanic: true,
        specialization: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByUser(userId: string) {
    return this.prisma.transaction.findMany({
      where: { userId },
      include: {
        mechanic: true,
        specialization: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByMechanic(mechanicId: string) {
    return this.prisma.transaction.findMany({
      where: { mechanicId },
      include: {
        user: true,
        specialization: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: TransactionStatus) {
    return this.prisma.transaction.update({
      where: { id },
      data: { status },
    });
  }

async acceptTransaction(id: string) {
  const transaction = await this.prisma.transaction.findUnique({
    where: { id },
  });

  if (!transaction) {
    throw new NotFoundException('Transaction not found');
  }

  if (!transaction.mechanicId) {
    throw new BadRequestException('No mechanic assigned');
  }

  if (transaction.status !== TransactionStatus.PENDING) {
    throw new BadRequestException('Transaction is not pending');
  }

  const mechanicId = transaction.mechanicId; // ✅ now string, not null

  // 1️⃣ Update transaction → ACCEPTED
  const updatedTransaction = await this.prisma.transaction.update({
    where: { id },
    data: { status: TransactionStatus.ACCEPTED },
  });

  // 2️⃣ Update mechanic → BUSY
  await this.prisma.mechanic.update({
    where: { id: mechanicId }, // ✅ TypeScript OK
    data: { status: MechanicStatus.BUSY },
  });

  return updatedTransaction;
}


async complete(id: string) {
  const transaction = await this.prisma.transaction.findUnique({
    where: { id },
  });

  if (!transaction) {
    throw new NotFoundException('Transaction not found');
  }

  if (transaction.status !== TransactionStatus.ACCEPTED) {
    throw new BadRequestException('Job must be accepted first');
  }

  if (!transaction.mechanicId) {
    throw new BadRequestException('No mechanic assigned');
  }

  const mechanicId = transaction.mechanicId;

  const updatedTransaction = await this.prisma.transaction.update({
    where: { id },
    data: { status: TransactionStatus.COMPLETED },
  });

  await this.prisma.mechanic.update({
    where: { id: mechanicId }, // ✅ no TS error
    data: { status: MechanicStatus.AVAILABLE },
  });

  return updatedTransaction;
}




}
