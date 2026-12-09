import { defineAction } from "@agent-native/core/action";
import { z } from "zod";
import { and, eq } from "drizzle-orm";
import { getDb, schema } from "../server/db.js";

export default defineAction({
  description: "Remove an item from a cart.",
  schema: z.object({ id: z.string().describe("Cart item identifier"), cartId: z.string().describe("Private cart identifier") }),
  run: async ({ id, cartId }) => {
    const [row] = await getDb().delete(schema.cartItems).where(and(eq(schema.cartItems.id, id), eq(schema.cartItems.cartId, cartId))).returning();
    return row;
  },
});
