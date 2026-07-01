import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";

export const bookings = pgTable("bookings", {
  id: text().primaryKey(),
  name: text().notNull(),
  phone: text().notNull(),
  email: text().notNull(),
  guests: text().notNull(),
  date: text().notNull(),
  time: text().notNull(),
  seating: text().notNull().default("Indoor"),
  occasion: text().notNull().default("None"),
  requests: text().notNull().default(""),
  status: text().notNull().default("confirmed"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const messages = pgTable("messages", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
  subject: text().notNull(),
  message: text().notNull(),
  read: boolean().notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const menuItems = pgTable("menu_items", {
  id: text().primaryKey(),
  name: text().notNull(),
  description: text().notNull().default(""),
  price: integer().notNull(),
  category: text().notNull(),
  imageUrl: text("image_url").notNull().default(""),
  tags: text().array().notNull().default([]),
  inStock: boolean("in_stock").notNull().default(true),
});
