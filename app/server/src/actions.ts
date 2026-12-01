import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { asc, desc, eq } from "drizzle-orm";
import * as schema from "./schema";

const profileSchema = z.object({
  id: z.number(),
  name: z.string(),
  species: z.string(),
  breed: z.string().nullable(),
  birth_date: z.string().nullable(),
  sex: z.string().nullable(),
  weight_kg: z.number().nullable(),
  photo_url: z.string().nullable(),
  owner_name: z.string().nullable(),
  contact_phone: z.string().nullable(),
  lost_message: z.string().nullable(),
  about: z.string().nullable(),
  vet_name: z.string().nullable(),
  vet_phone: z.string().nullable(),
  allergies: z.string().nullable(),
  conditions: z.string().nullable(),
  food_name: z.string().nullable(),
  food_amount: z.string().nullable(),
  feedings_per_day: z.number().nullable(),
  feeding_notes: z.string().nullable(),
  tracker_network: z.string(),
});

const stateResponse = z.object({
  profile: profileSchema.nullable(),
  walks: z.array(
    z.object({
      id: z.number(),
      started_at: z.string(),
      ended_at: z.string().nullable(),
      distance_m: z.number(),
      duration_sec: z.number(),
      source: z.string(),
      note: z.string().nullable(),
    }),
  ),
  health_events: z.array(
    z.object({
      id: z.number(),
      kind: z.string(),
      title: z.string(),
      date: z.string(),
      next_date: z.string().nullable(),
      note: z.string().nullable(),
    }),
  ),
  feeding_logs: z.array(
    z.object({
      id: z.number(),
      fed_at: z.string(),
      food: z.string().nullable(),
      amount: z.string().nullable(),
      note: z.string().nullable(),
    }),
  ),
  vitality_logs: z.array(
    z.object({
      id: z.number(),
      logged_at: z.string(),
      energy: z.number(),
      appetite: z.number(),
      mood: z.string().nullable(),
      weight_kg: z.number().nullable(),
      note: z.string().nullable(),
    }),
  ),
  photos: z.array(
    z.object({
      id: z.number(),
      url: z.string(),
      caption: z.string().nullable(),
      created_at: z.string(),
    }),
  ),
});

type StateResponse = z.infer<typeof stateResponse>;

async function loadState(ctx: Ctx): Promise<StateResponse> {
  const db = ctx.db<typeof schema>();
  const profileRows = await db
    .select()
    .from(schema.petProfile)
    .orderBy(asc(schema.petProfile.id))
    .limit(1);
  const p = profileRows[0];

  const walkRows = await db
    .select()
    .from(schema.walks)
    .orderBy(desc(schema.walks.startedAt))
    .limit(200);
  const healthRows = await db
    .select()
    .from(schema.healthEvents)
    .orderBy(desc(schema.healthEvents.date))
    .limit(200);
  const feedingRows = await db
    .select()
    .from(schema.feedingLogs)
    .orderBy(desc(schema.feedingLogs.fedAt))
    .limit(200);
  const vitalityRows = await db
    .select()
    .from(schema.vitalityLogs)
    .orderBy(desc(schema.vitalityLogs.loggedAt))
    .limit(200);
  const photoRows = await db
    .select()
    .from(schema.photos)
    .orderBy(desc(schema.photos.id))
    .limit(200);

  const photoList: StateResponse["photos"] = [];
  for (const row of photoRows) {
    photoList.push({
      id: row.id,
      url: await ctx.blobs.getUrl(row.blobKey),
      caption: row.caption,
      created_at: row.createdAt.toISOString(),
    });
  }

  return {
    profile: p
      ? {
          id: p.id,
          name: p.name,
          species: p.species,
          breed: p.breed,
          birth_date: p.birthDate,
          sex: p.sex,
          weight_kg: p.weightKg,
          photo_url: p.photoBlobKey
            ? await ctx.blobs.getUrl(p.photoBlobKey)
            : null,
          owner_name: p.ownerName,
          contact_phone: p.contactPhone,
          lost_message: p.lostMessage,
          about: p.about,
          vet_name: p.vetName,
          vet_phone: p.vetPhone,
          allergies: p.allergies,
          conditions: p.conditions,
          food_name: p.foodName,
          food_amount: p.foodAmount,
          feedings_per_day: p.feedingsPerDay,
          feeding_notes: p.feedingNotes,
          tracker_network: p.trackerNetwork,
        }
      : null,
    walks: walkRows.map((w) => ({
      id: w.id,
      started_at: w.startedAt.toISOString(),
      ended_at: w.endedAt ? w.endedAt.toISOString() : null,
      distance_m: w.distanceM,
      duration_sec: w.durationSec,
      source: w.source,
      note: w.note,
    })),
    health_events: healthRows.map((h) => ({
      id: h.id,
      kind: h.kind,
      title: h.title,
      date: h.date,
      next_date: h.nextDate,
      note: h.note,
    })),
    feeding_logs: feedingRows.map((f) => ({
      id: f.id,
      fed_at: f.fedAt.toISOString(),
      food: f.food,
      amount: f.amount,
      note: f.note,
    })),
    vitality_logs: vitalityRows.map((v) => ({
      id: v.id,
      logged_at: v.loggedAt.toISOString(),
      energy: v.energy,
      appetite: v.appetite,
      mood: v.mood,
      weight_kg: v.weightKg,
      note: v.note,
    })),
    photos: photoList,
  };
}

function decodeBase64(dataBase64: string): Uint8Array {
  return Uint8Array.from(atob(dataBase64), (c) => c.charCodeAt(0));
}

const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

async function requireProfileId(ctx: Ctx): Promise<number> {
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select({ id: schema.petProfile.id })
    .from(schema.petProfile)
    .orderBy(asc(schema.petProfile.id))
    .limit(1);
  const row = rows[0];
  if (!row) {
    throw new Error("Primero crea el perfil de tu mascota.");
  }
  return row.id;
}

export const Actions = {
  getState: defineAction({
    description:
      "Devuelve el perfil de la mascota y todos sus registros (paseos, salud, comidas, vitalidad y fotos).",
    request: z.object({}),
    response: stateResponse,
    async handler(ctx): Promise<StateResponse> {
      return loadState(ctx);
    },
  }),

  saveProfile: defineAction({
    description:
      "Crea o actualiza el perfil de la mascota: datos públicos del QR, veterinario, plan de alimentación y red del localizador.",
    request: z.object({
      name: z.string().trim().min(1, "Ponle un nombre a tu mascota").max(80),
      species: z.enum(["perro", "gato", "otro"]).default("perro"),
      breed: z.string().trim().max(80).optional(),
      birth_date: z.string().max(10).optional(),
      sex: z.string().trim().max(20).optional(),
      weight_kg: z.number().positive().max(200).optional(),
      owner_name: z.string().trim().max(80).optional(),
      contact_phone: z.string().trim().max(30).optional(),
      lost_message: z.string().trim().max(300).optional(),
      about: z.string().trim().max(500).optional(),
      vet_name: z.string().trim().max(120).optional(),
      vet_phone: z.string().trim().max(30).optional(),
      allergies: z.string().trim().max(300).optional(),
      conditions: z.string().trim().max(300).optional(),
      food_name: z.string().trim().max(120).optional(),
      food_amount: z.string().trim().max(60).optional(),
      feedings_per_day: z.number().int().min(1).max(10).optional(),
      feeding_notes: z.string().trim().max(300).optional(),
      tracker_network: z.enum(["find_my", "find_hub", "none"]).default("none"),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const values = {
        name: args.name,
        species: args.species,
        breed: args.breed || null,
        birthDate: args.birth_date || null,
        sex: args.sex || null,
        weightKg: args.weight_kg ?? null,
        ownerName: args.owner_name || null,
        contactPhone: args.contact_phone || null,
        lostMessage: args.lost_message || null,
        about: args.about || null,
        vetName: args.vet_name || null,
        vetPhone: args.vet_phone || null,
        allergies: args.allergies || null,
        conditions: args.conditions || null,
        foodName: args.food_name || null,
        foodAmount: args.food_amount || null,
        feedingsPerDay: args.feedings_per_day ?? null,
        feedingNotes: args.feeding_notes || null,
        trackerNetwork: args.tracker_network,
        updatedAt: new Date(),
      };
      const existing = await db
        .select({ id: schema.petProfile.id })
        .from(schema.petProfile)
        .orderBy(asc(schema.petProfile.id))
        .limit(1);
      const first = existing[0];
      if (first) {
        await db
          .update(schema.petProfile)
          .set(values)
          .where(eq(schema.petProfile.id, first.id));
        ctx.invalidateQueries();
        return { id: first.id };
      }
      const inserted = await db
        .insert(schema.petProfile)
        .values(values)
        .returning({ id: schema.petProfile.id });
      const row = inserted[0];
      if (!row) throw new Error("No se pudo guardar el perfil.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  setPetPhoto: defineAction({
    description: "Sube o cambia la foto principal de la mascota.",
    request: z.object({
      dataBase64: z.string().min(1).max(14_000_000),
      mimeType: z.string().max(40),
    }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      if (
        !IMAGE_MIME_TYPES.includes(
          args.mimeType as (typeof IMAGE_MIME_TYPES)[number],
        )
      ) {
        throw new Error("Esa imagen no vale: usa JPG, PNG o WebP.");
      }
      const profileId = await requireProfileId(ctx);
      const db = ctx.db<typeof schema>();
      const key = `pet-photo/${profileId}/${Date.now()}`;
      await ctx.blobs.put(key, decodeBase64(args.dataBase64), {
        contentType: args.mimeType,
      });
      await db
        .update(schema.petProfile)
        .set({ photoBlobKey: key, updatedAt: new Date() })
        .where(eq(schema.petProfile.id, profileId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  recordWalk: defineAction({
    description:
      "Guarda un paseo con su distancia en metros, duración y si se midió con el GPS del móvil o a mano.",
    request: z.object({
      started_at_ms: z.number().int().positive(),
      ended_at_ms: z.number().int().positive().optional(),
      distance_m: z.number().min(0).max(500_000),
      duration_sec: z.number().int().min(0).max(86_400),
      source: z.enum(["gps", "manual"]).default("gps"),
      note: z.string().trim().max(200).optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const inserted = await db
        .insert(schema.walks)
        .values({
          startedAt: new Date(args.started_at_ms),
          endedAt: args.ended_at_ms ? new Date(args.ended_at_ms) : null,
          distanceM: args.distance_m,
          durationSec: args.duration_sec,
          source: args.source,
          note: args.note || null,
        })
        .returning({ id: schema.walks.id });
      const row = inserted[0];
      if (!row) throw new Error("No se pudo guardar el paseo.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteWalk: defineAction({
    description: "Borra un paseo del historial.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db.delete(schema.walks).where(eq(schema.walks.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addHealthEvent: defineAction({
    description:
      "Añade un evento de salud: vacuna, visita al veterinario, peso, desparasitación u otro, con fecha de próximo aviso.",
    request: z.object({
      kind: z
        .enum(["vacuna", "visita", "peso", "desparasitacion", "otro"])
        .default("otro"),
      title: z.string().trim().min(1, "Escribe qué pasó").max(120),
      date: z.string().min(10).max(10),
      next_date: z.string().max(10).optional(),
      note: z.string().trim().max(300).optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const inserted = await db
        .insert(schema.healthEvents)
        .values({
          kind: args.kind,
          title: args.title,
          date: args.date,
          nextDate: args.next_date || null,
          note: args.note || null,
        })
        .returning({ id: schema.healthEvents.id });
      const row = inserted[0];
      if (!row) throw new Error("No se pudo guardar el evento de salud.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteHealthEvent: defineAction({
    description: "Borra un evento de salud.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.healthEvents)
        .where(eq(schema.healthEvents.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addFeeding: defineAction({
    description: "Registra una comida de la mascota: qué comió y cuánto.",
    request: z.object({
      fed_at_ms: z.number().int().positive(),
      food: z.string().trim().max(120).optional(),
      amount: z.string().trim().max(60).optional(),
      note: z.string().trim().max(200).optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const inserted = await db
        .insert(schema.feedingLogs)
        .values({
          fedAt: new Date(args.fed_at_ms),
          food: args.food || null,
          amount: args.amount || null,
          note: args.note || null,
        })
        .returning({ id: schema.feedingLogs.id });
      const row = inserted[0];
      if (!row) throw new Error("No se pudo registrar la comida.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteFeeding: defineAction({
    description: "Borra un registro de comida.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.feedingLogs)
        .where(eq(schema.feedingLogs.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addVitality: defineAction({
    description:
      "Registra cómo está la mascota hoy: energía y apetito de 1 a 5, ánimo y peso opcional.",
    request: z.object({
      energy: z.number().int().min(1).max(5),
      appetite: z.number().int().min(1).max(5),
      mood: z.string().trim().max(60).optional(),
      weight_kg: z.number().positive().max(200).optional(),
      note: z.string().trim().max(300).optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const inserted = await db
        .insert(schema.vitalityLogs)
        .values({
          loggedAt: new Date(),
          energy: args.energy,
          appetite: args.appetite,
          mood: args.mood || null,
          weightKg: args.weight_kg ?? null,
          note: args.note || null,
        })
        .returning({ id: schema.vitalityLogs.id });
      const row = inserted[0];
      if (!row) throw new Error("No se pudo guardar el registro de vitalidad.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deleteVitality: defineAction({
    description: "Borra un registro de vitalidad.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.vitalityLogs)
        .where(eq(schema.vitalityLogs.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  addPhoto: defineAction({
    description: "Añade una foto al álbum de la mascota, con pie opcional.",
    request: z.object({
      dataBase64: z.string().min(1).max(14_000_000),
      mimeType: z.string().max(40),
      caption: z.string().trim().max(120).optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      if (
        !IMAGE_MIME_TYPES.includes(
          args.mimeType as (typeof IMAGE_MIME_TYPES)[number],
        )
      ) {
        throw new Error("Esa imagen no vale: usa JPG, PNG o WebP.");
      }
      const db = ctx.db<typeof schema>();
      const key = `album/${Date.now()}-${Math.floor(Math.random() * 1e9)}`;
      await ctx.blobs.put(key, decodeBase64(args.dataBase64), {
        contentType: args.mimeType,
      });
      const inserted = await db
        .insert(schema.photos)
        .values({ blobKey: key, caption: args.caption || null })
        .returning({ id: schema.photos.id });
      const row = inserted[0];
      if (!row) throw new Error("No se pudo guardar la foto.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  deletePhoto: defineAction({
    description: "Borra una foto del álbum de la mascota.",
    request: z.object({ id: z.number().int().positive() }),
    response: z.object({ ok: z.boolean() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.photos)
        .where(eq(schema.photos.id, args.id))
        .limit(1);
      const row = rows[0];
      if (row) {
        await ctx.blobs.delete(row.blobKey);
        await db.delete(schema.photos).where(eq(schema.photos.id, args.id));
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),
} satisfies ActionsModule;
