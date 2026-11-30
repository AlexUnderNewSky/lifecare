import { ApiProperty } from '@nestjs/swagger';

export class HabitResponseDto {
  @ApiProperty() id: string;
  @ApiProperty() name: string;
  @ApiProperty({ nullable: true, type: String }) description: string | null;
  @ApiProperty() color: string;
  @ApiProperty({ type: [Number] }) targetDays: number[];
  @ApiProperty({ type: [String], description: 'Completed dates within the requested range' })
  checkIns: string[];
  @ApiProperty() currentStreak: number;
  @ApiProperty() longestStreak: number;
  @ApiProperty() createdAt: Date;
}
