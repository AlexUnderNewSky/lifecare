import { ApiProperty } from '@nestjs/swagger';
import { IsIsoDate } from '../../common/decorators/is-iso-date.decorator';

export class MealsQuery {
  @ApiProperty({ example: '2026-11-26' })
  @IsIsoDate()
  date: string;
}
