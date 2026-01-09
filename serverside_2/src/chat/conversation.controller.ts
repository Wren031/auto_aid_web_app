import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { ConversationService } from './conversation.service';

@Controller('conversations')
export class ConversationController {
  constructor(private readonly conversationService: ConversationService) {}

  @Post()
  async getOrCreate(@Body() body: { userId: string; mechanicId: string }) {
    return this.conversationService.getOrCreate(
      body.userId,
      body.mechanicId,
    );
  }

  @Get('mechanic/:mechanicId')
  getByMechanic(@Param('mechanicId') mechanicId: string) {
    return this.conversationService.getByMechanic(mechanicId);
  }
}

// import { Controller, Get, Param } from '@nestjs/common';
// import { ConversationService } from './conversation.service';

// @Controller('conversations')
// export class ConversationController {
//   constructor(private readonly conversationService: ConversationService) {}

//   @Get('mechanic/:mechanicId')
//   getByMechanic(@Param('mechanicId') mechanicId: string) {
//     return this.conversationService.getByMechanic(mechanicId);
//   }
// }
