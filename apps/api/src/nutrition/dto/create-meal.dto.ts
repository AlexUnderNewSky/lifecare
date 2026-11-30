import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNumber, IsString, Length, Max, Min } from 'class-validator';
import { IsIsoDate } from '../../common/decorators/is-iso-date.decorator';
import { MealType } from '../meal-entry.entity';

export class CreateMealDto {
  @ApiProperty({ example: '2026-11-26' })
  @IsIsoDate()
  date: string;

  @ApiProperty({ enum: MealType, example: MealType.Breakfast })
  @IsEnum(MealType)
  mealType: MealType;

  @ApiProperty({ example: 'Oatmeal with berries' })
  @IsString()
  @Length(1, 120)
  name: string;

  @ApiProperty({ example: 350 })
  @IsInt()
  @Min(0)
  @Max(5000)
  calories: number;

  @ApiProperty({ example: 12.5 })
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(0)
  @Max(1000)
  protein: number;

  @ApiProperty({ example: 55 })
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(0)
  @Max(1000)
  carbs: number;

  @ApiProperty({ example: 8 })
  @IsNumber({ maxDecimalPlaces: 1 })
  @Min(0)
  @Max(1000)
  fat: number;
}
