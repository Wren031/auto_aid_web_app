import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { SpecializationModule } from './specialization/specialization.module';
import { MechanicModule } from './mechanic/mechanic.module';
import { EventsModule } from './events/events.module';
import { TransactionModule } from './transaction/transaction.module';
import { RatingsModule } from './ratings/ratings.module';
import { ChatModule } from './chat/chat.module';
import { FavoritesModule } from './favorites/favorites.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    UsersModule,
    AuthModule,
    SpecializationModule,
    MechanicModule,
    EventsModule,
    TransactionModule,
    RatingsModule,
    ChatModule,
    FavoritesModule
  ],
})
export class AppModule {}
