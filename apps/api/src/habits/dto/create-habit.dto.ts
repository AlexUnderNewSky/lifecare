import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateHabitDto {
  @ApiProperty({ example: 'Drink 2L of water' })
  @IsString()
  @Length(1, 80)
  name: string;

  @ApiPropertyOptional({ example: '8 glasses during the day' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;

  @ApiProperty({ example: '#2196f3' })
  @Matches(/^#[0-9a-fA-F]{6}$/, { message: 'color must be a hex color like #2196f3' })
  color: string;

  @ApiProperty({
    example: [1, 2, 3, 4, 5],
    description: 'Scheduled weekdays: 0 = Sunday … 6 = Saturday',
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(7)
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(0, { each: true })
  @Max(6, { each: true })
  targetDays: number[];
}
