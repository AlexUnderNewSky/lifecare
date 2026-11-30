import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Length, Max, Min } from 'class-validator';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Alex' })
  @IsOptional()
  @IsString()
  @Length(2, 80)
  name?: string;

  @ApiPropertyOptional({ example: 2200, description: 'Daily calorie goal, kcal' })
  @IsOptional()
  @IsInt()
  @Min(800)
  @Max(10000)
  calorieGoal?: number;

  @ApiPropertyOptional({ example: 130, description: 'Daily protein goal, g' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  proteinGoal?: number;

  @ApiPropertyOptional({ example: 250, description: 'Daily carbs goal, g' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1500)
  carbsGoal?: number;

  @ApiPropertyOptional({ example: 70, description: 'Daily fat goal, g' })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(500)
  fatGoal?: number;
}
