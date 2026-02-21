import { pgTable, text, serial, integer, boolean, timestamp, varchar, numeric } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

export const rawMaterials = pgTable("raw_materials", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  supplierId: varchar("supplier_id").notNull().references(() => users.id),
  quantity: integer("quantity").notNull(),
  unit: text("unit").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const medicines = pgTable("medicines", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  manufacturerId: varchar("manufacturer_id").notNull().references(() => users.id),
  batchNumber: text("batch_number").notNull(),
  manufactureDate: timestamp("manufacture_date").notNull(),
  expiryDate: timestamp("expiry_date").notNull(),
  price: numeric("price").notNull(),
  status: text("status").notNull().default("in_production"), // in_production, available, sold
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  buyerId: varchar("buyer_id").notNull().references(() => users.id),
  sellerId: varchar("seller_id").notNull().references(() => users.id),
  itemType: text("item_type").notNull(), // 'medicine' or 'rawMaterial'
  itemId: integer("item_id").notNull(),
  quantity: integer("quantity").notNull(),
  totalPrice: numeric("total_price").notNull(),
  status: text("status").notNull().default("pending"), // pending, approved, shipped, delivered, rejected
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const supplyChainEvents = pgTable("supply_chain_events", {
  id: serial("id").primaryKey(),
  orderId: integer("order_id").notNull().references(() => orders.id),
  location: text("location").notNull(),
  description: text("description").notNull(),
  reportedById: varchar("reported_by_id").notNull().references(() => users.id),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const notifications = pgTable("notifications", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  read: boolean("read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relationships
export const usersRelations = relations(users, ({ many }) => ({
  medicines: many(medicines),
  rawMaterials: many(rawMaterials),
  ordersBought: many(orders, { relationName: "buyer" }),
  ordersSold: many(orders, { relationName: "seller" }),
  notifications: many(notifications),
}));

export const medicinesRelations = relations(medicines, ({ one }) => ({
  manufacturer: one(users, {
    fields: [medicines.manufacturerId],
    references: [users.id],
  }),
}));

export const rawMaterialsRelations = relations(rawMaterials, ({ one }) => ({
  supplier: one(users, {
    fields: [rawMaterials.supplierId],
    references: [users.id],
  }),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  buyer: one(users, {
    fields: [orders.buyerId],
    references: [users.id],
    relationName: "buyer",
  }),
  seller: one(users, {
    fields: [orders.sellerId],
    references: [users.id],
    relationName: "seller",
  }),
  events: many(supplyChainEvents),
}));

export const supplyChainEventsRelations = relations(supplyChainEvents, ({ one }) => ({
  order: one(orders, {
    fields: [supplyChainEvents.orderId],
    references: [orders.id],
  }),
  reporter: one(users, {
    fields: [supplyChainEvents.reportedById],
    references: [users.id],
  }),
}));

// Schemas
export const insertRawMaterialSchema = createInsertSchema(rawMaterials).omit({ id: true, createdAt: true, supplierId: true });
export const insertMedicineSchema = createInsertSchema(medicines).omit({ id: true, createdAt: true, manufacturerId: true });
export const insertOrderSchema = createInsertSchema(orders).omit({ id: true, createdAt: true, updatedAt: true, buyerId: true });
export const insertSupplyChainEventSchema = createInsertSchema(supplyChainEvents).omit({ id: true, timestamp: true, reportedById: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true, read: true, userId: true });

// Types
export type RawMaterial = typeof rawMaterials.$inferSelect;
export type InsertRawMaterial = z.infer<typeof insertRawMaterialSchema>;

export type Medicine = typeof medicines.$inferSelect;
export type InsertMedicine = z.infer<typeof insertMedicineSchema>;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;

export type SupplyChainEvent = typeof supplyChainEvents.$inferSelect;
export type InsertSupplyChainEvent = z.infer<typeof insertSupplyChainEventSchema>;

export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
