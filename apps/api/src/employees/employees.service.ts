import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class EmployeesService {
  constructor(private prisma: PrismaService) {}

  async findAll(
    organizationId: string,
    query: { page?: number; limit?: number; search?: string; departmentId?: string },
  ) {
    const page = Number(query.page) || 1;
    const limit = Math.min(Number(query.limit) || 20, 100);
    const skip = (page - 1) * limit;

    const where: any = { organizationId };
    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.search) {
      where.OR = [
        { firstName: { contains: query.search } },
        { lastName: { contains: query.search } },
        { email: { contains: query.search } },
        { jobTitle: { contains: query.search } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.employee.findMany({
        where,
        include: { department: { select: { id: true, name: true } } },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.employee.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async create(organizationId: string, dto: any) {
    const count = await this.prisma.employee.count({ where: { organizationId } });
    const employeeCode = `EMP-${String(count + 1).padStart(4, '0')}`;
    return this.prisma.employee.create({
      data: {
        ...dto,
        organizationId,
        employeeCode,
        hireDate: new Date(dto.hireDate),
      },
      include: { department: true },
    });
  }

  async update(organizationId: string, id: string, dto: any) {
    const existing = await this.prisma.employee.findFirst({ where: { id, organizationId } });
    if (!existing) throw new NotFoundException('Employee not found');
    return this.prisma.employee.update({
      where: { id },
      data: {
        ...dto,
        hireDate: dto.hireDate ? new Date(dto.hireDate) : undefined,
      },
    });
  }

  async remove(organizationId: string, id: string) {
    const existing = await this.prisma.employee.findFirst({ where: { id, organizationId } });
    if (!existing) throw new NotFoundException('Employee not found');
    await this.prisma.employee.delete({ where: { id } });
    return { deleted: true };
  }

  async listDepartments(organizationId: string) {
    return this.prisma.department.findMany({
      where: { organizationId },
      include: { _count: { select: { employees: true } } },
      orderBy: { name: 'asc' },
    });
  }

  async createDepartment(organizationId: string, dto: { name: string; description?: string }) {
    return this.prisma.department.create({
      data: { ...dto, organizationId },
    });
  }
}
