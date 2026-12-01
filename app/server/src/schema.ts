import { integer, real, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const petProfile = sqliteTable("pet_profile", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  species: text("species", { enum: ["perro", "gato", "otro"] })
    .notNull()
    .default("perro"),
  breed: text("breed"),
  birthDate: text("birth_date"),
  sex: text("sex"),
  weightKg: real("weight_kg"),
  photoBlobKey: text("photo_blob_key"),
  ownerName: text("owner_name"),
  contactPhone: text("contact_phone"),
  lostMessage: text("lost_message"),
  about: text("about"),
  vetName: text("vet_name"),
  vetPhone: text("vet_phone"),
  allergies: text("allergies"),
  conditions: text("conditions"),
  foodName: text("food_name"),
  foodAmount: text("food_amount"),
  feedingsPerDay: integer("feedings_per_day"),
  feedingNotes: text("feeding_notes"),
  trackerNetwork: text("tracker_network", {
    enum: ["find_my", "find_hub", "none"],
  })
    .notNull()
    .default("none"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const walks = sqliteTable("walks", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  startedAt: integer("started_at", { mode: "timestamp_ms" }).notNull(),
  endedAt: integer("ended_at", { mode: "timestamp_ms" }),
  distanceM: real("distance_m").notNull().default(0),
  durationSec: integer("duration_sec").notNull().default(0),
  source: text("source", { enum: ["gps", "manual"] })
    .notNull()
    .default("gps"),
  note: text("note"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const healthEvents = sqliteTable("health_events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind", {
    enum: ["vacuna", "visita", "peso", "desparasitacion", "otro"],
  })
    .notNull()
    .default("otro"),
  title: text("title").notNull(),
  date: text("date").notNull(),
  nextDate: text("next_date"),
  note: text("note"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const feedingLogs = sqliteTable("feeding_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fedAt: integer("fed_at", { mode: "timestamp_ms" }).notNull(),
  food: text("food"),
  amount: text("amount"),
  note: text("note"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const vitalityLogs = sqliteTable("vitality_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  loggedAt: integer("logged_at", { mode: "timestamp_ms" }).notNull(),
  energy: integer("energy").notNull(),
  appetite: integer("appetite").notNull(),
  mood: text("mood"),
  weightKg: real("weight_kg"),
  note: text("note"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const photos = sqliteTable("photos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  blobKey: text("blob_key").notNull(),
  caption: text("caption"),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
