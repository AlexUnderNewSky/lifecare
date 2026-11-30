import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { DateRangeQuery } from '../common/dto/date-range.query';
import { diffInDays } from '../common/utils/date.util';
import { CreateMealDto } from './dto/create-meal.dto';
import { DailyTotalsDto } from './dto/daily-totals.dto';
import { MealsQuery } from './dto/meals.query';
import { UpdateMealDto } from './dto/update-meal.dto';
import { NutritionService } from './nutrition.service';

const MAX_SUMMARY_DAYS = 366;

@ApiTags('nutrition')
@ApiBearerAuth()
@Controller('nutrition')
export class NutritionController {
  constructor(private readonly nutritionService: NutritionService) {}

  @Get('meals')
  findByDate(@CurrentUser() user: AuthUser, @Query() query: MealsQuery) {
    return this.nutritionService.findByDate(user.id, query.date);
  }

  @Post('meals')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateMealDto) {
    return this.nutritionService.create(user.id, dto);
  }

  @Patch('meals/:id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateMealDto,
  ) {
    return this.nutritionService.update(user.id, id, dto);
  }

  @Delete('meals/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.nutritionService.remove(user.id, id);
  }

  @Get('summary')
  @ApiOkResponse({ type: [DailyTotalsDto] })
  summary(@CurrentUser() user: AuthUser, @Query() query: DateRangeQuery) {
    const days = diffInDays(query.from, query.to);
    if (days < 0 || days >= MAX_SUMMARY_DAYS) {
      throw new BadRequestException(`Range must be between 1 and ${MAX_SUMMARY_DAYS} days`);
    }
    return this.nutritionService.dailyTotals(user.id, query.from, query.to);
  }
}
