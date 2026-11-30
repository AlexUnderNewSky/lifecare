import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';
import { IsIsoDate } from '../../common/decorators/is-iso-date.decorator';
import { DateRangeQuery } from '../../common/dto/date-range.query';

export class HabitsQuery extends DateRangeQuery {
  @ApiPropertyOptional({
    example: '2026-11-26',
    description: "Client's local date used for streaks (defaults to server date)",
  })
  @IsOptional()
  @IsIsoDate()
  today?: string;
}
