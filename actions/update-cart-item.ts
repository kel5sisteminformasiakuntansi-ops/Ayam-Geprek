import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Change a cart item's quantity.",
  schema: z.object({ id: z.string().describe("Cart item identifier"), cartId: z.string().describe("Private cart identifier"), quantity: z.number().int().min(1).max(99).describe("Quantity") }),
  run: async ({ id, cartId, quantity }) => {
    const [row] = await getDb().update(schema.cartItems).set({ quantity }).where(and(eq(schema.cartItems.id, id), eq(schema.cartItems.cartId, cartId))).returning();
    return row;
  },
});
