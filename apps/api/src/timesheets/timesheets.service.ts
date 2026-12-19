import { Injectable, NotFoundException } from '@nestjs/common';
import { TimesheetStatus } from '@nexora/types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TimesheetsService {
  constructor(private prisma: PrismaService) {}

  async findAll(organizationId: string, employeeId?: string) {
    const where: any = { organizationId };
    if (employeeId) where.employeeId = employeeId;
    return this.prisma.timesheet.findMany({
      where,
      include: {
        employee: { select: { id: true, firstName: true, lastName: true } },
        entries: { include: { project: { select: { id: true, name: true } } } },
      },
      orderBy: { weekStart: 'desc' },
    });
  }

  async logTime(organizationId: string, employeeId: string, dto: any) {
    return this.prisma.timeEntry.create({
      data: {
        organizationId,
        employeeId,
        projectId: dto.projectId,
        taskId: dto.taskId,
        date: new Date(dto.date),
        hours: dto.hours,
        overtimeHours: dto.overtimeHours ?? 0,
        description: dto.description,
        isBillable: dto.isBillable ?? true,
      },
    });
  }

  async updateStatus(
    organizationId: string,
    timesheetId: string,
    status: TimesheetStatus,
    approverId: string,
    rejectionComment?: string,
  ) {
    const ts = await this.prisma.timesheet.findFirst({ where: { id: timesheetId, organizationId } });
    if (!ts) throw new NotFoundException('Timesheet not found');

    return this.prisma.timesheet.update({
      where: { id: timesheetId },
      data: {
        status,
        approvedById: status === TimesheetStatus.APPROVED ? approverId : undefined,
        approvedAt: status === TimesheetStatus.APPROVED ? new Date() : undefined,
        rejectionComment: status === TimesheetStatus.REJECTED ? rejectionComment : undefined,
      },
    });
  }
}
