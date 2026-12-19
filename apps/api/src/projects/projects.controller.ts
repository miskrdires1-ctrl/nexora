import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtPayload, RoleName, TaskStatus } from '@nexora/types';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { ProjectsService } from './projects.service';

@ApiTags('Projects & Tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('projects')
export class ProjectsController {
  constructor(private projectsService: ProjectsService) {}

  @Get()
  findAll(@CurrentUser() user: JwtPayload, @Query() query: any) {
    return this.projectsService.findAll(user.organizationId, query);
  }

  @Post()
  @Roles(RoleName.ADMIN, RoleName.PROJECT_MANAGER)
  create(@CurrentUser() user: JwtPayload, @Body() dto: any) {
    return this.projectsService.create(user.organizationId, dto);
  }

  @Get(':projectId/tasks')
  findTasks(@CurrentUser() user: JwtPayload, @Param('projectId') projectId: string) {
    return this.projectsService.findTasks(user.organizationId, projectId);
  }

  @Post('tasks')
  @Roles(RoleName.ADMIN, RoleName.PROJECT_MANAGER, RoleName.TEAM_LEADER)
  createTask(@CurrentUser() user: JwtPayload, @Body() dto: any) {
    return this.projectsService.createTask(user.organizationId, dto);
  }

  @Patch('tasks/:taskId/status')
  updateTaskStatus(
    @CurrentUser() user: JwtPayload,
    @Param('taskId') taskId: string,
    @Body() dto: { status: TaskStatus; position?: number },
  ) {
    return this.projectsService.updateTaskStatus(user.organizationId, taskId, dto);
  }
}
