import { Injectable, NotFoundException } from '@nestjs/common';
import { InvoiceStatus } from '@nexora/types';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FinanceService {
  constructor(private prisma: PrismaService) {}

  async getDashboardMetrics(organizationId: string) {
    const [
      totalEmployees,
      activeProjects,
      completedProjects,
      pendingTasks,
      paidInvoices,
      outstandingInvoices,
    ] = await Promise.all([
      this.prisma.employee.count({ where: { organizationId } }),
      this.prisma.project.count({ where: { organizationId, status: 'ACTIVE' } }),
      this.prisma.project.count({ where: { organizationId, status: 'COMPLETED' } }),
      this.prisma.task.count({ where: { organizationId, status: { in: ['TODO', 'IN_PROGRESS'] } } }),
      this.prisma.invoice.aggregate({
        where: { organizationId, status: 'PAID' },
        _sum: { totalAmount: true },
      }),
      this.prisma.invoice.aggregate({
        where: { organizationId, status: { in: ['SENT', 'OVERDUE', 'PARTIALLY_PAID'] } },
        _sum: { totalAmount: true },
        _count: true,
      }),
    ]);

    return {
      totalEmployees,
      activeProjects,
      completedProjects,
      pendingTasks,
      totalRevenue: Number(paidInvoices._sum.totalAmount ?? 0),
      outstandingAmount: Number(outstandingInvoices._sum.totalAmount ?? 0),
      outstandingInvoicesCount: outstandingInvoices._count,
    };
  }

  async listInvoices(organizationId: string) {
    return this.prisma.invoice.findMany({
      where: { organizationId },
      include: {
        client: { select: { id: true, name: true, company: true } },
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createInvoice(organizationId: string, dto: any) {
    const count = await this.prisma.invoice.count({ where: { organizationId } });
    const invoiceNumber = `INV-${new Date().getFullYear()}-${String(count + 1).padStart(4, '0')}`;

    const items = (dto.items || []).map((item: any) => ({
      description: item.description,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      total: Number(item.quantity) * Number(item.unitPrice),
    }));

    const subtotal = items.reduce((sum: number, i: any) => sum + i.total, 0);
    const taxRate = Number(dto.taxRate ?? 0);
    const taxAmount = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + taxAmount;

    return this.prisma.invoice.create({
      data: {
        organizationId,
        clientId: dto.clientId,
        projectId: dto.projectId,
        invoiceNumber,
        status: dto.status ?? InvoiceStatus.DRAFT,
        issueDate: new Date(dto.issueDate),
        dueDate: new Date(dto.dueDate),
        subtotal,
        taxRate,
        taxAmount,
        totalAmount,
        notes: dto.notes,
        items: { create: items },
      },
      include: { items: true, client: true },
    });
  }

  async recordPayment(organizationId: string, invoiceId: string, amount: number, method = 'BANK_TRANSFER') {
    const invoice = await this.prisma.invoice.findFirst({ where: { id: invoiceId, organizationId } });
    if (!invoice) throw new NotFoundException('Invoice not found');

    const newPaid = Number(invoice.paidAmount) + Number(amount);
    const status =
      newPaid >= Number(invoice.totalAmount) ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID;

    return this.prisma.$transaction(async (tx) => {
      await tx.payment.create({
        data: { invoiceId, amount, method },
      });
      return tx.invoice.update({
        where: { id: invoiceId },
        data: { paidAmount: newPaid, status },
      });
    });
  }

  async listExpenses(organizationId: string) {
    return this.prisma.expense.findMany({
      where: { organizationId },
      orderBy: { date: 'desc' },
    });
  }

  async createExpense(organizationId: string, dto: any) {
    return this.prisma.expense.create({
      data: {
        ...dto,
        organizationId,
        date: new Date(dto.date),
      },
    });
  }
}
