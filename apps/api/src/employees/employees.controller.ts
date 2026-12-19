import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtPayload, RoleName } from '@nexora/types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { EmployeesService } from './employees.service';

@ApiTags('Employees & Departments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('employees')
export class EmployeesController {
  constructor(private employeesService: EmployeesService) {}

  @Get()
  findAll(@CurrentUser() user: JwtPayload, @Query() query: any) {
    return this.employeesService.findAll(user.organizationId, query);
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.HR_MANAGER)
  create(@CurrentUser() user: JwtPayload, @Body() dto: any) {
    return this.employeesService.create(user.organizationId, dto);
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN, RoleName.HR_MANAGER)
  update(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Body() dto: any) {
    return this.employeesService.update(user.organizationId, id, dto);
  }

  @Delete(':id')
  @Roles(RoleName.ADMIN, RoleName.HR_MANAGER)
  remove(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.employeesService.remove(user.organizationId, id);
  }

  @Get('departments/list')
  listDepartments(@CurrentUser() user: JwtPayload) {
    return this.employeesService.listDepartments(user.organizationId);
  }

  @Post('departments')
  @Roles(RoleName.ADMIN, RoleName.HR_MANAGER)
  createDepartment(@CurrentUser() user: JwtPayload, @Body() dto: { name: string; description?: string }) {
    return this.employeesService.createDepartment(user.organizationId, dto);
  }
}
