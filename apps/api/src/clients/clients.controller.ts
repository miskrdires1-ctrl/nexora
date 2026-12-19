import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtPayload, RoleName } from '@nexora/types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ClientsService } from './clients.service';

@ApiTags('Clients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('clients')
export class ClientsController {
  constructor(private clientsService: ClientsService) {}

  @Get()
  findAll(@CurrentUser() user: JwtPayload) {
    return this.clientsService.findAll(user.organizationId);
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.PROJECT_MANAGER, RoleName.FINANCE_MANAGER)
  create(@CurrentUser() user: JwtPayload, @Body() dto: any) {
    return this.clientsService.create(user.organizationId, dto);
  }

  @Patch(':id')
  @Roles(RoleName.ADMIN, RoleName.PROJECT_MANAGER, RoleName.FINANCE_MANAGER)
  update(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Body() dto: any) {
    return this.clientsService.update(user.organizationId, id, dto);
  }
}
