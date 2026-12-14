const { z } = require('zod');

const priorities = ['low', 'medium', 'high'];
const statuses = ['pending', 'in_progress', 'completed'];

const createTaskSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  priority: z.enum(priorities).default('medium'),
  assignee: z.string().trim().min(2).max(100),
  project: z.string().trim().min(2).max(120).optional().default('Genel'),
  dueDate: z.iso.datetime().nullable().optional(),
});

const updateTaskSchema = z.object({
  title: z.string().trim().min(3).max(120).optional(),
  description: z.string().trim().min(10).max(5000).optional(),
  priority: z.enum(priorities).optional(),
  status: z.enum(statuses).optional(),
  assignee: z.string().trim().min(2).max(100).optional(),
  project: z.string().trim().min(2).max(120).optional(),
  dueDate: z.iso.datetime().nullable().optional(),
}).refine((value) => Object.keys(value).length > 0, 'En az bir alan gönderilmelidir.');

const listTasksQuerySchema = z.object({
  status: z.enum(statuses).optional(),
  priority: z.enum(priorities).optional(),
  assignee: z.string().trim().optional(),
  project: z.string().trim().optional(),
  search: z.string().trim().max(100).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  sort: z.enum(['createdAt', 'updatedAt', 'priority', 'dueDate', 'title']).default('createdAt'),
  order: z.enum(['asc', 'desc']).default('desc'),
});

module.exports = { priorities, statuses, createTaskSchema, updateTaskSchema, listTasksQuerySchema };
