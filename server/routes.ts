import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { isAuthenticated, setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { z } from "zod";

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  // Setup authentication first
  await setupAuth(app);
  registerAuthRoutes(app);

  // Users
  app.get(api.users.list.path, isAuthenticated, async (req: any, res) => {
    const users = await storage.getUsers(req.query.role as string | undefined);
    res.json(users);
  });

  app.patch(api.users.updateRole.path, isAuthenticated, async (req: any, res) => {
    const input = api.users.updateRole.input.parse(req.body);
    const user = await storage.updateUserRole(req.params.id, input.role);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  });

  // Raw Materials
  app.get(api.rawMaterials.list.path, isAuthenticated, async (req, res) => {
    const materials = await storage.getRawMaterials();
    res.json(materials);
  });

  app.post(api.rawMaterials.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.rawMaterials.create.input.parse(req.body);
      const material = await storage.createRawMaterial(req.user.claims.sub, input);
      res.status(201).json(material);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join('.') });
      }
      throw err;
    }
  });

  app.put(api.rawMaterials.update.path, isAuthenticated, async (req, res) => {
    const input = api.rawMaterials.update.input.parse(req.body);
    const material = await storage.updateRawMaterial(Number(req.params.id), input);
    if (!material) return res.status(404).json({ message: "Not found" });
    res.json(material);
  });

  app.delete(api.rawMaterials.delete.path, isAuthenticated, async (req, res) => {
    await storage.deleteRawMaterial(Number(req.params.id));
    res.status(204).end();
  });

  // Medicines
  app.get(api.medicines.list.path, isAuthenticated, async (req, res) => {
    const items = await storage.getMedicines();
    res.json(items);
  });

  app.post(api.medicines.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const bodySchema = api.medicines.create.input.extend({
        manufactureDate: z.coerce.date(),
        expiryDate: z.coerce.date(),
        price: z.coerce.number()
      });
      const input = bodySchema.parse(req.body);
      const item = await storage.createMedicine(req.user.claims.sub, input as any);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.put(api.medicines.update.path, isAuthenticated, async (req, res) => {
    const bodySchema = api.medicines.update.input.extend({
      manufactureDate: z.coerce.date().optional(),
      expiryDate: z.coerce.date().optional(),
      price: z.coerce.number().optional()
    });
    const input = bodySchema.parse(req.body);
    const item = await storage.updateMedicine(Number(req.params.id), input as any);
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });

  app.delete(api.medicines.delete.path, isAuthenticated, async (req, res) => {
    await storage.deleteMedicine(Number(req.params.id));
    res.status(204).end();
  });

  // Orders
  app.get(api.orders.list.path, isAuthenticated, async (req, res) => {
    const items = await storage.getOrders();
    res.json(items);
  });

  app.get(api.orders.get.path, isAuthenticated, async (req, res) => {
    const item = await storage.getOrder(Number(req.params.id));
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });

  app.post(api.orders.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.orders.create.input.extend({ totalPrice: z.coerce.number() }).parse(req.body);
      const order = await storage.createOrder(req.user.claims.sub, input as any);
      res.status(201).json(order);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  app.patch(api.orders.updateStatus.path, isAuthenticated, async (req, res) => {
    const input = api.orders.updateStatus.input.parse(req.body);
    const item = await storage.updateOrderStatus(Number(req.params.id), input.status);
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });

  // Supply Chain Events
  app.get(api.supplyChain.listEvents.path, isAuthenticated, async (req, res) => {
    const items = await storage.getSupplyChainEvents(Number(req.params.orderId));
    res.json(items);
  });

  app.post(api.supplyChain.createEvent.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.supplyChain.createEvent.input.parse(req.body);
      const item = await storage.createSupplyChainEvent(req.user.claims.sub, Number(req.params.orderId), {
        ...input,
        orderId: Number(req.params.orderId)
      });
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  // Notifications
  app.get(api.notifications.list.path, isAuthenticated, async (req: any, res) => {
    const items = await storage.getNotifications(req.user.claims.sub);
    res.json(items);
  });

  app.patch(api.notifications.markRead.path, isAuthenticated, async (req, res) => {
    const item = await storage.markNotificationRead(Number(req.params.id));
    if (!item) return res.status(404).json({ message: "Not found" });
    res.json(item);
  });

  return httpServer;
}
