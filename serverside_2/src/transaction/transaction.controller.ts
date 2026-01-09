import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Patch,
} from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { TransactionStatus } from '@prisma/client';

@Controller('transactions')
export class TransactionController {
  constructor(private readonly transactionService: TransactionService) {}

  @Post()
  create(@Body() dto: CreateTransactionDto) {
    return this.transactionService.create(dto);
  }

  @Get()
  findAll() {
    return this.transactionService.findAll();
  }

  @Get('user/:userId')
  findByUser(@Param('userId') userId: string) {
    return this.transactionService.findByUser(userId);
  }

  @Get('mechanic/:id')
  findByMechanic(@Param('id') id: string) {
    return this.transactionService.findByMechanic(id);
  }

  @Patch(':id/cancel')
  cancel(@Param('id') id: string) {
    return this.transactionService.updateStatus(
      id,
      TransactionStatus.CANCELLED,
    );
  }

    @Patch(':id/accept')
    accept(@Param('id') id: string) {
      return this.transactionService.acceptTransaction(id);
    }


  @Patch(':id/decline')
  decline(@Param('id') id: string) {
    return this.transactionService.updateStatus(
      id,
      TransactionStatus.CANCELLED,
    );
  }


  @Patch(':id/complete')
  complete(@Param('id') id: string) {
    return this.transactionService.complete(id);
  }

}
