import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  findAll(organizationId: string) {
    return this.prisma.client.findMany({
      where: { organizationId },
      include: { _count: { select: { projects: true, invoices: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  create(organizationId: string, dto: any) {
    return this.prisma.client.create({
      data: { ...dto, organizationId },
    });
  }

  async update(organizationId: string, id: string, dto: any) {
    const existing = await this.prisma.client.findFirst({ where: { id, organizationId } });
    if (!existing) throw new NotFoundException('Client not found');
    return this.prisma.client.update({ where: { id }, data: dto });
  }
}
