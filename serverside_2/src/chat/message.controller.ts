import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { MessageService } from './message.service';
import { SendMessageDto } from './dto/send-message.dto';

@Controller('messages')
export class MessageController {
  constructor(private readonly service: MessageService) {}

  @Post()
  sendMessage(@Body() dto: SendMessageDto) {
    return this.service.sendMessage(
      dto.conversationId,
      dto.senderId,
      dto.senderRole,
      dto.content,
    );
  }

  @Get(':conversationId')
  getMessages(@Param('conversationId') conversationId: string) {
    return this.service.getMessages(conversationId);
  }
}
