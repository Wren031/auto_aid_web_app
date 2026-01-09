import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEventDto } from './dto/create-event.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@Injectable()
export class EventsService {
  constructor(private prisma: PrismaService) {}

    create(dto: CreateEventDto) {
    return this.prisma.event.create({
        data: {
        ...dto,
        date: new Date(dto.date),
        },
    });
    }

    findAll() {
    return this.prisma.event.findMany({
        orderBy: { date: 'asc' },
    });
    }


  async findOne(id: string) {
    const event = await this.prisma.event.findUnique({ where: { id } });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

    update(id: string, dto: UpdateEventDto) {
    return this.prisma.event.update({
        where: { id },
        data: {
        ...dto,
        ...(dto.date && { date: new Date(dto.date) }), // ✅ REQUIRED
        },
    });
    }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.event.delete({
      where: { id },
    });
  }
}
