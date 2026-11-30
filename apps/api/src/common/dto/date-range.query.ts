import { ApiProperty } from '@nestjs/swagger';
import { IsIsoDate } from '../decorators/is-iso-date.decorator';

export class DateRangeQuery {
  @ApiProperty({ example: '2026-11-01' })
  @IsIsoDate()
  from: string;

  @ApiProperty({ example: '2026-11-30' })
  @IsIsoDate()
  to: string;
}
