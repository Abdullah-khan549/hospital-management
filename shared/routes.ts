import { z } from 'zod';
import { 
  insertRawMaterialSchema, 
  insertMedicineSchema, 
  insertOrderSchema, 
  insertSupplyChainEventSchema,
  rawMaterials,
  medicines,
  orders,
  supplyChainEvents,
  notifications
} from './schema';
import { users } from './models/auth';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

const userSchema = z.custom<typeof users.$inferSelect>();
const rawMaterialSchema = z.custom<typeof rawMaterials.$inferSelect>();
const medicineSchema = z.custom<typeof medicines.$inferSelect>();
const orderSchema = z.custom<typeof orders.$inferSelect>();
const supplyChainEventSchema = z.custom<typeof supplyChainEvents.$inferSelect>();
const notificationSchema = z.custom<typeof notifications.$inferSelect>();

export const api = {
  users: {
    list: {
      method: 'GET' as const,
      path: '/api/users' as const,
      input: z.object({ role: z.string().optional() }).optional(),
      responses: {
        200: z.array(userSchema),
      }
    },
    updateRole: {
      method: 'PATCH' as const,
      path: '/api/users/:id/role' as const,
      input: z.object({ role: z.string() }),
      responses: {
        200: userSchema,
        404: errorSchemas.notFound,
      }
    }
  },
  rawMaterials: {
    list: {
      method: 'GET' as const,
      path: '/api/raw-materials' as const,
      responses: { 200: z.array(rawMaterialSchema) }
    },
    create: {
      method: 'POST' as const,
      path: '/api/raw-materials' as const,
      input: insertRawMaterialSchema,
      responses: { 201: rawMaterialSchema, 400: errorSchemas.validation }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/raw-materials/:id' as const,
      input: insertRawMaterialSchema.partial(),
      responses: { 200: rawMaterialSchema, 404: errorSchemas.notFound }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/raw-materials/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound }
    }
  },
  medicines: {
    list: {
      method: 'GET' as const,
      path: '/api/medicines' as const,
      responses: { 200: z.array(medicineSchema) }
    },
    create: {
      method: 'POST' as const,
      path: '/api/medicines' as const,
      input: insertMedicineSchema.extend({
        manufactureDate: z.coerce.date(),
        expiryDate: z.coerce.date(),
        price: z.coerce.number()
      }),
      responses: { 201: medicineSchema, 400: errorSchemas.validation }
    },
    update: {
      method: 'PUT' as const,
      path: '/api/medicines/:id' as const,
      input: insertMedicineSchema.partial().extend({
        manufactureDate: z.coerce.date().optional(),
        expiryDate: z.coerce.date().optional(),
        price: z.coerce.number().optional()
      }),
      responses: { 200: medicineSchema, 404: errorSchemas.notFound }
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/medicines/:id' as const,
      responses: { 204: z.void(), 404: errorSchemas.notFound }
    }
  },
  orders: {
    list: {
      method: 'GET' as const,
      path: '/api/orders' as const,
      responses: { 200: z.array(orderSchema) }
    },
    get: {
      method: 'GET' as const,
      path: '/api/orders/:id' as const,
      responses: { 200: orderSchema, 404: errorSchemas.notFound }
    },
    create: {
      method: 'POST' as const,
      path: '/api/orders' as const,
      input: insertOrderSchema.extend({
        totalPrice: z.coerce.number()
      }),
      responses: { 201: orderSchema, 400: errorSchemas.validation }
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/orders/:id/status' as const,
      input: z.object({ status: z.string() }),
      responses: { 200: orderSchema, 404: errorSchemas.notFound }
    }
  },
  supplyChain: {
    listEvents: {
      method: 'GET' as const,
      path: '/api/orders/:orderId/events' as const,
      responses: { 200: z.array(supplyChainEventSchema) }
    },
    createEvent: {
      method: 'POST' as const,
      path: '/api/orders/:orderId/events' as const,
      input: insertSupplyChainEventSchema.omit({ orderId: true }),
      responses: { 201: supplyChainEventSchema, 400: errorSchemas.validation }
    }
  },
  notifications: {
    list: {
      method: 'GET' as const,
      path: '/api/notifications' as const,
      responses: { 200: z.array(notificationSchema) }
    },
    markRead: {
      method: 'PATCH' as const,
      path: '/api/notifications/:id/read' as const,
      responses: { 200: notificationSchema, 404: errorSchemas.notFound }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
