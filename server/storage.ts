import { db } from "./db";
import { users } from "@shared/models/auth";
import {
  rawMaterials, medicines, orders, supplyChainEvents, notifications,
  type InsertRawMaterial, type InsertMedicine, type InsertOrder, type InsertSupplyChainEvent,
  type RawMaterial, type Medicine, type Order, type SupplyChainEvent, type Notification, type User
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  getUsers(role?: string): Promise<User[]>;
  updateUserRole(id: string, role: string): Promise<User | undefined>;

  getRawMaterials(): Promise<RawMaterial[]>;
  createRawMaterial(userId: string, data: InsertRawMaterial): Promise<RawMaterial>;
  updateRawMaterial(id: number, data: Partial<InsertRawMaterial>): Promise<RawMaterial | undefined>;
  deleteRawMaterial(id: number): Promise<void>;

  getMedicines(): Promise<Medicine[]>;
  createMedicine(userId: string, data: InsertMedicine): Promise<Medicine>;
  updateMedicine(id: number, data: Partial<InsertMedicine>): Promise<Medicine | undefined>;
  deleteMedicine(id: number): Promise<void>;

  getOrders(): Promise<Order[]>;
  getOrder(id: number): Promise<Order | undefined>;
  createOrder(userId: string, data: InsertOrder): Promise<Order>;
  updateOrderStatus(id: number, status: string): Promise<Order | undefined>;

  getSupplyChainEvents(orderId: number): Promise<SupplyChainEvent[]>;
  createSupplyChainEvent(userId: string, orderId: number, data: InsertSupplyChainEvent): Promise<SupplyChainEvent>;

  getNotifications(userId: string): Promise<Notification[]>;
  markNotificationRead(id: number): Promise<Notification | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUsers(role?: string): Promise<User[]> {
    if (role) return await db.select().from(users).where(eq(users.role, role));
    return await db.select().from(users);
  }

  async updateUserRole(id: string, role: string): Promise<User | undefined> {
    const [user] = await db.update(users).set({ role }).where(eq(users.id, id)).returning();
    return user;
  }

  async getRawMaterials(): Promise<RawMaterial[]> {
    return await db.select().from(rawMaterials).orderBy(desc(rawMaterials.createdAt));
  }

  async createRawMaterial(userId: string, data: InsertRawMaterial): Promise<RawMaterial> {
    const [item] = await db.insert(rawMaterials).values({ ...data, supplierId: userId }).returning();
    return item;
  }

  async updateRawMaterial(id: number, data: Partial<InsertRawMaterial>): Promise<RawMaterial | undefined> {
    const [item] = await db.update(rawMaterials).set(data).where(eq(rawMaterials.id, id)).returning();
    return item;
  }

  async deleteRawMaterial(id: number): Promise<void> {
    await db.delete(rawMaterials).where(eq(rawMaterials.id, id));
  }

  async getMedicines(): Promise<Medicine[]> {
    return await db.select().from(medicines).orderBy(desc(medicines.createdAt));
  }

  async createMedicine(userId: string, data: InsertMedicine): Promise<Medicine> {
    const [item] = await db.insert(medicines).values({ ...data, manufacturerId: userId }).returning();
    return item;
  }

  async updateMedicine(id: number, data: Partial<InsertMedicine>): Promise<Medicine | undefined> {
    const [item] = await db.update(medicines).set(data).where(eq(medicines.id, id)).returning();
    return item;
  }

  async deleteMedicine(id: number): Promise<void> {
    await db.delete(medicines).where(eq(medicines.id, id));
  }

  async getOrders(): Promise<Order[]> {
    return await db.select().from(orders).orderBy(desc(orders.createdAt));
  }

  async getOrder(id: number): Promise<Order | undefined> {
    const [order] = await db.select().from(orders).where(eq(orders.id, id));
    return order;
  }

  async createOrder(userId: string, data: InsertOrder): Promise<Order> {
    const [order] = await db.insert(orders).values({ ...data, buyerId: userId }).returning();
    return order;
  }

  async updateOrderStatus(id: number, status: string): Promise<Order | undefined> {
    const [order] = await db.update(orders).set({ status, updatedAt: new Date() }).where(eq(orders.id, id)).returning();
    return order;
  }

  async getSupplyChainEvents(orderId: number): Promise<SupplyChainEvent[]> {
    return await db.select().from(supplyChainEvents).where(eq(supplyChainEvents.orderId, orderId)).orderBy(desc(supplyChainEvents.timestamp));
  }

  async createSupplyChainEvent(userId: string, orderId: number, data: InsertSupplyChainEvent): Promise<SupplyChainEvent> {
    const [event] = await db.insert(supplyChainEvents).values({ ...data, orderId, reportedById: userId }).returning();
    return event;
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    return await db.select().from(notifications).where(eq(notifications.userId, userId)).orderBy(desc(notifications.createdAt));
  }

  async markNotificationRead(id: number): Promise<Notification | undefined> {
    const [notification] = await db.update(notifications).set({ read: true }).where(eq(notifications.id, id)).returning();
    return notification;
  }
}

export const storage = new DatabaseStorage();
