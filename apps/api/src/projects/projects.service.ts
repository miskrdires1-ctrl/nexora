import { Injectable, NotFoundException } from '@nestjs/common';
import { TaskStatus } from '@nexora/types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async findAll(organizationId: string, query: { page?: number; limit?: number; status?: string }) {
    const page = Number(query.page) || 1;
    const limit = Math.min(Number(query.limit) || 20, 100);
    const skip = (page - 1) * limit;
    const where: any = { organizationId };
    if (query.status) where.status = query.status;

    const [items, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include: {
          client: { select: { id: true, name: true } },
          manager: { select: { id: true, firstName: true, lastName: true } },
          _count: { select: { tasks: true, members: true } },
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.project.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async create(organizationId: string, dto: any) {
    return this.prisma.project.create({
      data: {
        ...dto,
        organizationId,
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        deadline: dto.deadline ? new Date(dto.deadline) : undefined,
      },
    });
  }

  async findTasks(organizationId: string, projectId: string) {
    return this.prisma.task.findMany({
      where: { organizationId, projectId },
      include: { assignee: { select: { id: true, firstName: true, lastName: true } } },
      orderBy: [{ status: 'asc' }, { position: 'asc' }],
    });
  }

  async createTask(organizationId: string, dto: any) {
    const project = await this.prisma.project.findFirst({
      where: { id: dto.projectId, organizationId },
    });
    if (!project) throw new NotFoundException('Project not found');

    return this.prisma.task.create({
      data: {
        ...dto,
        organizationId,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      },
    });
  }

  async updateTaskStatus(
    organizationId: string,
    taskId: string,
    dto: { status: TaskStatus; position?: number },
  ) {
    const task = await this.prisma.task.findFirst({ where: { id: taskId, organizationId } });
    if (!task) throw new NotFoundException('Task not found');
    return this.prisma.task.update({
      where: { id: taskId },
      data: {
        status: dto.status,
        position: dto.position ?? task.position,
      },
    });
  }
}
