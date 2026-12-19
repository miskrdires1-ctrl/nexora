import { z } from 'zod';
import {
  EmployeeStatus,
  EmploymentType,
  InvoiceStatus,
  ProjectStatus,
  TaskPriority,
  TaskStatus,
} from '@nexora/types';

export const loginSchema = z.object({
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export const registerSchema = z.object({
  firstName: z.string().min(1, 'First name is required').max(100),
  lastName: z.string().min(1, 'Last name is required').max(100),
  email: z.string().email('Valid email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  organizationName: z.string().min(2, 'Organization name is required').max(150),
});

export const createEmployeeSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  jobTitle: z.string().min(1).max(120),
  departmentId: z.string().uuid().optional(),
  employmentType: z.nativeEnum(EmploymentType).default(EmploymentType.FULL_TIME),
  status: z.nativeEnum(EmployeeStatus).default(EmployeeStatus.ACTIVE),
  hireDate: z.string().datetime().or(z.string().min(1)),
  salary: z.number().nonnegative().optional(),
});

export const createProjectSchema = z.object({
  name: z.string().min(2).max(150),
  description: z.string().optional(),
  clientId: z.string().uuid().optional(),
  managerId: z.string().uuid().optional(),
  status: z.nativeEnum(ProjectStatus).default(ProjectStatus.PLANNING),
  budget: z.number().nonnegative().optional(),
  startDate: z.string().optional(),
  deadline: z.string().optional(),
});

export const createTaskSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().optional(),
  projectId: z.string().uuid(),
  assigneeId: z.string().uuid().optional(),
  status: z.nativeEnum(TaskStatus).default(TaskStatus.TODO),
  priority: z.nativeEnum(TaskPriority).default(TaskPriority.MEDIUM),
  dueDate: z.string().optional(),
  estimatedHours: z.number().nonnegative().optional(),
});

export const createTimeEntrySchema = z.object({
  projectId: z.string().uuid(),
  taskId: z.string().uuid().optional(),
  date: z.string().min(1),
  hours: z.number().positive().max(24),
  overtimeHours: z.number().nonnegative().max(24).default(0),
  description: z.string().max(500).optional(),
  isBillable: z.boolean().default(true),
});

export const createClientSchema = z.object({
  name: z.string().min(2).max(150),
  email: z.string().email().optional().or(z.literal('')),
  phone: z.string().optional(),
  company: z.string().optional(),
  address: z.string().optional(),
  industry: z.string().optional(),
  notes: z.string().optional(),
});

export const createInvoiceSchema = z.object({
  clientId: z.string().uuid(),
  projectId: z.string().uuid().optional(),
  issueDate: z.string().min(1),
  dueDate: z.string().min(1),
  status: z.nativeEnum(InvoiceStatus).default(InvoiceStatus.DRAFT),
  taxRate: z.number().min(0).max(100).default(0),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        description: z.string().min(1),
        quantity: z.number().positive(),
        unitPrice: z.number().nonnegative(),
      }),
    )
    .min(1, 'At least one invoice item is required'),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});
