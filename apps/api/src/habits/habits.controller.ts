import {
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
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { IsoDatePipe } from '../common/pipes/iso-date.pipe';
import { todayIso } from '../common/utils/date.util';
import { CreateHabitDto } from './dto/create-habit.dto';
import { HabitResponseDto } from './dto/habit-response.dto';
import { HabitsQuery } from './dto/habits.query';
import { UpdateHabitDto } from './dto/update-habit.dto';
import { Habit } from './habit.entity';
import { HabitsService } from './habits.service';

@ApiTags('habits')
@ApiBearerAuth()
@Controller('habits')
export class HabitsController {
  constructor(private readonly habitsService: HabitsService) {}

  @Get()
  @ApiOkResponse({ type: [HabitResponseDto] })
  findAll(@CurrentUser() user: AuthUser, @Query() query: HabitsQuery) {
    return this.habitsService.findAll(
      user.id,
      { from: query.from, to: query.to },
      query.today ?? todayIso(),
    );
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateHabitDto): Promise<Habit> {
    return this.habitsService.create(user.id, dto);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateHabitDto,
  ): Promise<Habit> {
    return this.habitsService.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: AuthUser, @Param('id', ParseUUIDPipe) id: string) {
    return this.habitsService.remove(user.id, id);
  }

  @Put(':id/check-ins/:date')
  @HttpCode(HttpStatus.NO_CONTENT)
  checkIn(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('date', IsoDatePipe) date: string,
  ) {
    return this.habitsService.checkIn(user.id, id, date);
  }

  @Delete(':id/check-ins/:date')
  @HttpCode(HttpStatus.NO_CONTENT)
  undoCheckIn(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('date', IsoDatePipe) date: string,
  ) {
    return this.habitsService.undoCheckIn(user.id, id, date);
  }
}
