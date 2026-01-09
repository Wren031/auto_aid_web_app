import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

import { ConversationController } from './conversation.controller';
import { ConversationService } from './conversation.service';
import { MessageController } from './message.controller';
import { MessageService } from './message.service';

@Module({
  controllers: [ConversationController, MessageController],
  providers: [PrismaService, ConversationService, MessageService],
})
export class ChatModule {}
