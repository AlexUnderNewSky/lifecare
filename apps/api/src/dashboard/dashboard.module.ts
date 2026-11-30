import { Module } from '@nestjs/common';
import { HabitsModule } from '../habits/habits.module';
import { MoodModule } from '../mood/mood.module';
import { NutritionModule } from '../nutrition/nutrition.module';
import { UsersModule } from '../users/users.module';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';

@Module({
  imports: [UsersModule, HabitsModule, MoodModule, NutritionModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
