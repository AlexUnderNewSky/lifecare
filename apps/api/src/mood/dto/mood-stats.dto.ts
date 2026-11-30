import { ApiProperty } from '@nestjs/swagger';

export class TagCountDto {
  @ApiProperty() tag: string;
  @ApiProperty() count: number;
}

export class MoodStatsDto {
  @ApiProperty() entries: number;
  @ApiProperty({ nullable: true, type: Number }) avgMood: number | null;
  @ApiProperty({ nullable: true, type: Number }) avgEnergy: number | null;
  @ApiProperty({ nullable: true, type: Number }) avgStress: number | null;
  @ApiProperty({ nullable: true, type: Number }) avgSleep: number | null;
  @ApiProperty({ type: [TagCountDto] }) topTags: TagCountDto[];
}
