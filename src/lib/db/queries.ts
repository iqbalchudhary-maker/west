import { and, eq, ilike } from "drizzle-orm";
import { getDb } from "@/lib/db/client";
import { artistBookings } from "@/lib/db/schema";

export interface BookingLookupInput {
  artistName?: string;
  eventType?: string;
  city?: string;
}

export async function lookupBookingOptions(input: BookingLookupInput) {
  const db = getDb();
  const filters = [];

  if (input.artistName) {
    filters.push(ilike(artistBookings.artistName, `%${input.artistName}%`));
  }

  if (input.eventType) {
    filters.push(eq(artistBookings.eventType, input.eventType));
  }

  if (input.city) {
    filters.push(ilike(artistBookings.city, `%${input.city}%`));
  }

  const whereClause = filters.length > 0 ? and(...filters) : undefined;

  return db.query.artistBookings.findMany({
    where: whereClause,
    limit: 10,
    orderBy: (table, { asc }) => [asc(table.artistName)],
  });
}
