import { defineAction, z, type ActionsModule } from "@hatch/space-sdk";
import * as schema from "./schema";

// Precio final fijado por Abel: 59 € por dije. El envío va aparte,
// según el país de destino, y se confirma con el cliente antes del envío.
export const UNIT_PRICE_CENTS = 5900;

const createOrderResponse = z.object({
  orderId: z.number(),
  quantity: z.number(),
  unitPriceCents: z.number(),
  totalCents: z.number(),
});

export const Actions = {
  createOrder: defineAction({
    description:
      "Registra un pedido del dije localizador con los datos obligatorios del cliente, los datos de su mascota y la foto que llevará el dije.",
    request: z.object({
      customerName: z.string().trim().min(2).max(120),
      email: z.string().trim().email().max(160),
      phone: z.string().trim().min(6).max(30),
      address: z.string().trim().min(5).max(200),
      city: z.string().trim().min(2).max(80),
      postalCode: z.string().trim().min(3).max(12),
      country: z.string().trim().min(2).max(80),
      petName: z.string().trim().min(1).max(60),
      petType: z.enum(["perro", "gato"]),
      network: z.enum(["apple", "google"]),
      quantity: z.number().int().min(1).max(10),
      photo: z
        .object({
          dataBase64: z.string().min(1).max(14_000_000),
          mimeType: z.string().max(60),
        })
        .optional(),
      notes: z.string().trim().max(500).default(""),
    }),
    response: createOrderResponse,
    async handler(ctx, args): Promise<z.infer<typeof createOrderResponse>> {
      let photoBlobKey: string | null = null;
      let photoMime: string | null = null;

      if (args.photo) {
        if (
          args.photo.mimeType !== "image/jpeg" &&
          args.photo.mimeType !== "image/png" &&
          args.photo.mimeType !== "image/webp"
        ) {
          throw new Error(
            "La foto debe ser JPG, PNG o WebP. Elige otra imagen, por favor.",
          );
        }
        const binary = atob(args.photo.dataBase64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) {
          bytes[i] = binary.charCodeAt(i);
        }
        photoBlobKey = `orders/photo-${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 10)}`;
        await ctx.blobs.put(photoBlobKey, bytes, {
          contentType: args.photo.mimeType,
        });
        photoMime = args.photo.mimeType;
      }

      const totalCents = UNIT_PRICE_CENTS * args.quantity;
      const db = ctx.db<typeof schema>();
      const result = await db
        .insert(schema.orders)
        .values({
          customerName: args.customerName,
          email: args.email,
          phone: args.phone,
          address: args.address,
          city: args.city,
          postalCode: args.postalCode,
          country: args.country,
          petName: args.petName,
          petType: args.petType,
          network: args.network,
          quantity: args.quantity,
          unitPriceCents: UNIT_PRICE_CENTS,
          totalCents,
          photoBlobKey,
          photoMime,
          notes: args.notes,
        })
        .returning({ id: schema.orders.id });
      const inserted = result[0];
      if (!inserted) {
        throw new Error("No se pudo registrar el pedido. Inténtalo de nuevo.");
      }
      ctx.invalidateQueries();
      return {
        orderId: inserted.id,
        quantity: args.quantity,
        unitPriceCents: UNIT_PRICE_CENTS,
        totalCents,
      };
    },
  }),
} satisfies ActionsModule;
