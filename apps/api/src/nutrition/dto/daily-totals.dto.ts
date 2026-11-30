import { ApiProperty } from '@nestjs/swagger';

export class DailyTotalsDto {
  @ApiProperty() date: string;
  @ApiProperty() calories: number;
  @ApiProperty() protein: number;
  @ApiProperty() carbs: number;
  @ApiProperty() fat: number;
  @ApiProperty() meals: number;
}
