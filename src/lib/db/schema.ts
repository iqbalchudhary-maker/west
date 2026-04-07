import { boolean, integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const artistBookings = pgTable("artist_bookings", {
  id: serial("id").primaryKey(),
  artistName: text("artist_name").notNull(),
  eventType: text("event_type").notNull(),
  city: text("city").notNull(),
  currency: text("currency").notNull().default("USD"),
  minPrice: integer("min_price").notNull(),
  maxPrice: integer("max_price").notNull(),
  isAvailable: boolean("is_available").notNull().default(true),
  responseSlaHours: integer("response_sla_hours").notNull().default(24),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ArtistBooking = typeof artistBookings.$inferSelect;
