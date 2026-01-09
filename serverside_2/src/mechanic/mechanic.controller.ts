import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Param,
  Body,
  UploadedFile,
  UseInterceptors,
BadRequestException} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { MechanicStatus } from '@prisma/client';

import { MechanicService } from './mechanic.service';
import { CreateMechanicDto } from './dto/create-mechanic.dto';
import { UpdateMechanicDto } from './dto/update-mechanic.dto';

@Controller('mechanics')
export class MechanicController {
  constructor(private readonly service: MechanicService) {}

  @Post()
  create(@Body() dto: CreateMechanicDto) {
    return this.service.create(dto);
  }

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMechanicDto,
  ) {
    return this.service.update(id, dto);
  }
  
  // @Put(':id/status')
  // updateStatus(
  //   @Param('id') id: string,
  //   @Body('status') status: MechanicStatus,
  // ) {
  //   return this.service.updateStatus(id, status);
  // }

@Put(':id/status')
updateStatus(
  @Param('id') id: string,
  @Body('status') status: MechanicStatus,
) {
  console.log('STATUS RECEIVED:', status, typeof status);

  if (!Object.values(MechanicStatus).includes(status)) {
    throw new BadRequestException('Invalid mechanic status');
  }

  return this.service.updateStatus(id, status);
}



  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }

  @Post(':id/image')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueName =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, uniqueName + extname(file.originalname));
        },
      }),
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
          return cb(new Error('Only image files are allowed'), false);
        }
        cb(null, true);
      },
    }),
  )
  uploadImage(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
  ) {
    return this.service.updateImage(id, file.filename);
  }


}
