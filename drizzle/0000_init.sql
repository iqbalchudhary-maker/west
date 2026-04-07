CREATE TABLE IF NOT EXISTS "artist_bookings" (
  "id" serial PRIMARY KEY,
  "artist_name" text NOT NULL,
  "event_type" text NOT NULL,
  "city" text NOT NULL,
  "currency" text NOT NULL DEFAULT 'USD',
  "min_price" integer NOT NULL,
  "max_price" integer NOT NULL,
  "is_available" boolean NOT NULL DEFAULT true,
  "response_sla_hours" integer NOT NULL DEFAULT 24,
  "created_at" timestamptz NOT NULL DEFAULT now()
);

INSERT INTO "artist_bookings" ("artist_name", "event_type", "city", "currency", "min_price", "max_price", "is_available")
VALUES
  ('Ariana Sol', 'corporate', 'Dallas', 'USD', 12000, 22000, true),
  ('DJ Kinetic', 'festival', 'Austin', 'USD', 8000, 14000, true),
  ('The Velvet Notes', 'wedding', 'Houston', 'USD', 6000, 10000, false)
ON CONFLICT DO NOTHING;
