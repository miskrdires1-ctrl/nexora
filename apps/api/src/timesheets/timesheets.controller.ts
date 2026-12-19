import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtPayload, RoleName, TimesheetStatus } from '@nexora/types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { TimesheetsService } from './timesheets.service';

@ApiTags('Timesheets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('timesheets')
export class TimesheetsController {
  constructor(private timesheetsService: TimesheetsService) {}

  @Get()
  findAll(@CurrentUser() user: JwtPayload, @Query('employeeId') employeeId?: string) {
    return this.timesheetsService.findAll(user.organizationId, employeeId);
  }

  @Post('entries')
  logTime(@CurrentUser() user: JwtPayload, @Body() dto: any) {
    return this.timesheetsService.logTime(user.organizationId, dto.employeeId || user.sub, dto);
  }

  @Patch(':id/status')
  @Roles(RoleName.ADMIN, RoleName.HR_MANAGER, RoleName.PROJECT_MANAGER, RoleName.TEAM_LEADER)
  updateStatus(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: { status: TimesheetStatus; rejectionComment?: string },
  ) {
    return this.timesheetsService.updateStatus(
      user.organizationId,
      id,
      dto.status,
      user.sub,
      dto.rejectionComment,
    );
  }
}
