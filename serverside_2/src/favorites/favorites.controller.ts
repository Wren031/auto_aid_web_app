import {
  Controller,
  Post,
  Delete,
  Get,
  Param,
  UseGuards,
  Req,
} from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Post(':mechanicId')
  addFavorite(@Req() req, @Param('mechanicId') mechanicId: string) {
    return this.favoritesService.addFavorite(req.user.sub, mechanicId);
  }

  @Delete(':mechanicId')
  removeFavorite(@Req() req, @Param('mechanicId') mechanicId: string) {
    return this.favoritesService.removeFavorite(req.user.sub, mechanicId);
  }

  @Get()
  getMyFavorites(@Req() req) {
    return this.favoritesService.getMyFavorites(req.user.sub);
  }

  @Get(':mechanicId/check')
  async checkFavorite(@Req() req, @Param('mechanicId') mechanicId: string) {
    const isFavorite = await this.favoritesService.isFavorite(
      req.user.sub,
      mechanicId,
    );

    return { isFavorite };
  }
}
