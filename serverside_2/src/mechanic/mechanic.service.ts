import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMechanicDto } from './dto/create-mechanic.dto';
import { UpdateMechanicDto } from './dto/update-mechanic.dto';
import { MechanicStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class MechanicService {
  constructor(private prisma: PrismaService) {}


  async findByEmail(email: string) {
    return this.prisma.mechanic.findUnique({
      where: { email },
      include: { specialization: true },
    });
  }


  async create(dto: CreateMechanicDto) {
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    return this.prisma.mechanic.create({
      data: {
        firstName: dto.firstName,
        middleName: dto.middleName || null,
        lastName: dto.lastName,
        address: dto.address,

        experience: dto.experience
          ? Number(dto.experience)
          : null,

        about: dto.about || null,
        workingTime: dto.workingTime || null,
        contactNumber: dto.contactNumber || null,

        email: dto.email,
        password: hashedPassword,
        status: dto.status ?? MechanicStatus.AVAILABLE,

        specialization: {
          connect: { id: dto.specializationId },
        },
      },
    });
  }


  findAll() {
    return this.prisma.mechanic.findMany({
      include: { specialization: true },
    });
  }

  async findOne(id: string) {
    const mechanic = await this.prisma.mechanic.findUnique({
      where: { id },
      include: { specialization: true },
    });

    if (!mechanic) {
      throw new NotFoundException('Mechanic not found');
    }

    return mechanic;
  }

    async update(id: string, dto: UpdateMechanicDto) {
      await this.findOne(id);

      const data: any = {
        firstName: dto.firstName,
        middleName: dto.middleName,
        lastName: dto.lastName,
        address: dto.address,
        experience: dto.experience ? Number(dto.experience) : undefined,
        about: dto.about,
        workingTime: dto.workingTime,
        contactNumber: dto.contactNumber,
        status: dto.status,
      };

      // ✅ EMAIL UPDATE
      if (dto.email) {
        data.email = dto.email;
      }

      // ✅ PASSWORD UPDATE
      if (dto.password) {
        data.password = await bcrypt.hash(dto.password, 10);
      }

      if (dto.specializationId) {
        data.specialization = {
          connect: { id: dto.specializationId },
        };
      }

      return this.prisma.mechanic.update({
        where: { id },
        data,
      });
    }



  async updateImage(id: string, filename: string) {
    await this.findOne(id);

    return this.prisma.mechanic.update({
      where: { id },
      data: { image: filename },
    });
  }


  async updateStatus(id: string, status: MechanicStatus) {
    await this.findOne(id);

    return this.prisma.mechanic.update({
      where: { id },
      data: { status },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    return this.prisma.mechanic.delete({
      where: { id },
    });
  }
}
