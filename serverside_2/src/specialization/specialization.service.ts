import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSpecializationDto } from './dto/create-specialization.dto';
import { UpdateSpecializationDto } from './dto/update-specialization.dto';
import {  BadRequestException } from '@nestjs/common';
@Injectable()
export class SpecializationService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateSpecializationDto) {
    return this.prisma.specialization.create({
      data: { name: dto.name },
    });
  }

  findAll() {
    return this.prisma.specialization.findMany();
  }
  
  async update(id: string, dto: UpdateSpecializationDto) {
    const specialization = await this.prisma.specialization.findUnique({
      where: { id },
    });

    if (!specialization) {
      throw new NotFoundException('Specialization not found');
    }

    if (dto.name) {
      const existing = await this.prisma.specialization.findFirst({
        where: {
          name: dto.name,
          NOT: { id },
        },
      });

      if (existing) {
        throw new BadRequestException('Specialization name already exists');
      }
    }

    return this.prisma.specialization.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    const specialization = await this.prisma.specialization.findUnique({
      where: { id },
    });

    if (!specialization) {
      throw new NotFoundException('Specialization not found');
    }

    return this.prisma.specialization.delete({
      where: { id },
    });
  }
}
