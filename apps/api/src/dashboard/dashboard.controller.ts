import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { MealsQuery } from '../nutrition/dto/meals.query';
import { DashboardService } from './dashboard.service';

@ApiTags('dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get()
  getDay(@CurrentUser() user: AuthUser, @Query() query: MealsQuery) {
    return this.dashboardService.getDay(user.id, query.date);
  }
}
