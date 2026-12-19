import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtPayload, RoleName } from '@nexora/types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { FinanceService } from './finance.service';

@ApiTags('Finance, Invoices & Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('finance')
export class FinanceController {
  constructor(private financeService: FinanceService) {}

  @Get('dashboard')
  getDashboard(@CurrentUser() user: JwtPayload) {
    return this.financeService.getDashboardMetrics(user.organizationId);
  }

  @Get('invoices')
  @Roles(RoleName.ADMIN, RoleName.FINANCE_MANAGER, RoleName.PROJECT_MANAGER)
  listInvoices(@CurrentUser() user: JwtPayload) {
    return this.financeService.listInvoices(user.organizationId);
  }

  @Post('invoices')
  @Roles(RoleName.ADMIN, RoleName.FINANCE_MANAGER)
  createInvoice(@CurrentUser() user: JwtPayload, @Body() dto: any) {
    return this.financeService.createInvoice(user.organizationId, dto);
  }

  @Post('invoices/:id/payments')
  @Roles(RoleName.ADMIN, RoleName.FINANCE_MANAGER)
  recordPayment(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() dto: { amount: number; method?: string },
  ) {
    return this.financeService.recordPayment(user.organizationId, id, dto.amount, dto.method);
  }

  @Get('expenses')
  @Roles(RoleName.ADMIN, RoleName.FINANCE_MANAGER)
  listExpenses(@CurrentUser() user: JwtPayload) {
    return this.financeService.listExpenses(user.organizationId);
  }

  @Post('expenses')
  @Roles(RoleName.ADMIN, RoleName.FINANCE_MANAGER)
  createExpense(@CurrentUser() user: JwtPayload, @Body() dto: any) {
    return this.financeService.createExpense(user.organizationId, dto);
  }
}
