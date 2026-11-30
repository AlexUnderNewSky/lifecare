import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { DateRangeQuery } from '../common/dto/date-range.query';
import { IsoDatePipe } from '../common/pipes/iso-date.pipe';
import { MoodStatsDto } from './dto/mood-stats.dto';
import { UpsertMoodDto } from './dto/upsert-mood.dto';
import { MoodService } from './mood.service';

@ApiTags('mood')
@ApiBearerAuth()
@Controller('mood')
export class MoodController {
  constructor(private readonly moodService: MoodService) {}

  @Get()
  findRange(@CurrentUser() user: AuthUser, @Query() query: DateRangeQuery) {
    return this.moodService.findRange(user.id, query.from, query.to);
  }

  @Get('stats')
  @ApiOkResponse({ type: MoodStatsDto })
  stats(@CurrentUser() user: AuthUser, @Query() query: DateRangeQuery): Promise<MoodStatsDto> {
    return this.moodService.stats(user.id, query.from, query.to);
  }

  /** PUT because the date identifies the resource: creates or replaces the entry for that day. */
  @Put(':date')
  upsert(
    @CurrentUser() user: AuthUser,
    @Param('date', IsoDatePipe) date: string,
    @Body() dto: UpsertMoodDto,
  ) {
    return this.moodService.upsert(user.id, date, dto);
  }

  @Delete(':date')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@CurrentUser() user: AuthUser, @Param('date', IsoDatePipe) date: string) {
    return this.moodService.remove(user.id, date);
  }
}
